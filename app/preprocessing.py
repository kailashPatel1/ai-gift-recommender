"""Reproducible preprocessing pipeline that generates `data/enriched_products.json`."""

from __future__ import annotations

import logging
from typing import Any

from app.config import ENRICHED_PRODUCTS_PATH
from app.data_loader import (
    clean_text,
    combine_descriptions,
    derive_category,
    extract_files_and_image,
    is_noisy_or_near_empty_text,
    load_raw_products,
    make_description_snippet,
    parse_price,
    save_enriched_products,
)
from app.occasion_classifier import classify_product_occasions
from app.schemas import EnrichedProduct

logger = logging.getLogger(__name__)


def check_eligibility(payload: dict[str, Any]) -> tuple[bool, list[str]]:
    """Verify product status, approval, deletion state, and stock."""
    reasons: list[str] = []
    status = clean_text(payload.get("status"))
    is_approved = payload.get("isApproved") is True
    is_deleted = payload.get("deletedAt") is not None
    stock = int(payload.get("stock") or 0)

    if status != "ACTIVE":
        reasons.append(f"status_not_active:{status or 'MISSING'}")
    if not is_approved:
        reasons.append("not_approved")
    if is_deleted:
        reasons.append("deleted")
    if stock <= 0:
        reasons.append("out_of_stock")

    return len(reasons) == 0, reasons


def normalize_and_enrich_record(payload: dict[str, Any]) -> EnrichedProduct:
    """Transform a raw catalog payload into a normalized, occasion-enriched product."""
    product_id = clean_text(payload.get("id") or payload.get("product_id") or payload.get("productId"))
    vendor_id = clean_text(payload.get("shopId") or payload.get("vendor_id") or payload.get("vendorId"))
    vendor_category = clean_text(payload.get("categoryId") or payload.get("vendor_category")) or None
    title = clean_text(payload.get("name") or payload.get("title"))
    slug = clean_text(payload.get("slug"))
    brand = clean_text(payload.get("brand"))
    raw_description = clean_text(payload.get("description"))
    raw_short_description = clean_text(payload.get("shortDescription"))
    combined_description = combine_descriptions(raw_description, raw_short_description)

    category = derive_category(payload)
    files, image_url = extract_files_and_image(payload)
    price = parse_price(payload.get("price"))
    stock = int(payload.get("stock") or 0)
    status = clean_text(payload.get("status"))
    is_approved = payload.get("isApproved") is True
    is_deleted = payload.get("deletedAt") is not None
    is_eligible, ineligible_reasons = check_eligibility(payload)

    has_noisy = is_noisy_or_near_empty_text(title, raw_description, raw_short_description)
    snippet = make_description_snippet(title, raw_description, raw_short_description, has_noisy)

    occasion_tags, manual_review, manual_review_reasons = classify_product_occasions(
        title=title,
        slug=slug,
        description=raw_description,
        short_description=raw_short_description,
        category=category,
        has_noisy_description=has_noisy,
    )

    if not is_eligible and "ineligible_catalog_status" not in manual_review_reasons:
        # Keep non-active items clearly marked if they had no occasion or for audit visibility
        pass

    return EnrichedProduct(
        product_id=product_id,
        vendor_id=vendor_id,
        vendor_category=vendor_category,
        category=category,
        title=title,
        slug=slug,
        brand=brand,
        description=combined_description,
        short_description=raw_short_description,
        description_snippet=snippet,
        image_url=image_url,
        files=files,
        price=price,
        stock=stock,
        status=status,
        is_approved=is_approved,
        is_deleted=is_deleted,
        is_eligible=is_eligible,
        ineligible_reasons=ineligible_reasons,
        has_noisy_description=has_noisy,
        manual_review=manual_review,
        manual_review_reasons=manual_review_reasons,
        occasion_tags=occasion_tags,
        occasions=[tag.occasion for tag in occasion_tags],
    )


def run_preprocessing_pipeline() -> list[EnrichedProduct]:
    """Run the full preprocessing and enrichment pipeline and write `data/enriched_products.json`."""
    raw_records = load_raw_products()
    enriched = [normalize_and_enrich_record(record) for record in raw_records]
    save_enriched_products(enriched, ENRICHED_PRODUCTS_PATH)
    logger.info("Preprocessed %d products -> %s", len(enriched), ENRICHED_PRODUCTS_PATH)
    return enriched


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
    products = run_preprocessing_pipeline()
    eligible_count = sum(1 for p in products if p.is_eligible)
    manual_count = sum(1 for p in products if p.manual_review)
    tagged_count = sum(1 for p in products if p.occasions)
    print(
        f"Processed {len(products)} products | "
        f"Eligible: {eligible_count} | Tagged: {tagged_count} | Manual Review: {manual_count}"
    )
