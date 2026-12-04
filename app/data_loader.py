"""Catalog loading and raw-to-normalized field mapping utilities."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from app.config import (
    CATEGORY_ID_MAP,
    ENRICHED_PRODUCTS_PATH,
    FALLBACK_RAW_PRODUCTS_PATH,
    RAW_PRODUCTS_PATH,
    SHARED_BOILERPLATE_SNIPPETS,
)
from app.schemas import EnrichedProduct

_WHITESPACE_RE = re.compile(r"\s+")
_ALPHA_WORD_RE = re.compile(r"[A-Za-z]{2,}")
_VOWEL_RE = re.compile(r"[aeiouAEIOU]")


def clean_text(text: str | None) -> str:
    """Normalize whitespace and strip leading/trailing spaces."""
    if not text:
        return ""
    return _WHITESPACE_RE.sub(" ", str(text)).strip()


def strip_shared_boilerplate(text: str) -> str:
    """Remove known multi-product category boilerplate from short descriptions."""
    cleaned = clean_text(text)
    if not cleaned:
        return ""
    for snippet in SHARED_BOILERPLATE_SNIPPETS:
        if snippet.lower() in cleaned.lower():
            return ""
    return cleaned


def is_noisy_or_near_empty_text(title: str, description: str, short_description: str) -> bool:
    """Detect gibberish, placeholder, or near-empty descriptions."""
    combined = combine_descriptions(description, short_description)
    if not combined:
        return True

    lowered = combined.lower()
    placeholder_phrases = (
        "deepesh created",
        "created by deepesh",
        "wrist watch description",
        "good quality",
        "good quailty",
        "new chocolate",
        "buy your favorite",
    )
    if any(phrase in lowered for phrase in placeholder_phrases):
        return True

    words = _ALPHA_WORD_RE.findall(combined)
    if len(words) <= 3:
        return True

    # Detect keyboard-mash / gibberish tokens with very low vowel ratio or long consonant runs
    for word in words:
        if len(word) >= 8 and not _VOWEL_RE.search(word):
            return True
        if len(word) >= 10 and len(_VOWEL_RE.findall(word)) / len(word) < 0.18:
            return True

    return False


def derive_category(payload: dict[str, Any]) -> str:
    """Derive a clean, factual category without fabricating unsupported claims."""
    explicit_desc = clean_text(payload.get("vendor_category_desc"))
    if explicit_desc:
        return explicit_desc

    vendor_category = clean_text(payload.get("categoryId") or payload.get("vendor_category"))
    if vendor_category and vendor_category in CATEGORY_ID_MAP:
        return CATEGORY_ID_MAP[vendor_category]

    title_slug = f"{payload.get('name') or payload.get('title') or ''} {payload.get('slug') or ''}".lower()
    if "hamper" in title_slug:
        return "Gift Hampers"
    if "chocolate" in title_slug:
        return "Chocolates & Confectionery"
    if "flower" in title_slug or "rose" in title_slug or "tulip" in title_slug:
        return "Fresh Flowers & Bouquets"
    if "watch" in title_slug:
        return "Wrist Watches"
    if "perfume" in title_slug or "candle" in title_slug:
        return "Fragrances & Aromatic Candles"
    return "General Catalog"


def extract_files_and_image(payload: dict[str, Any]) -> tuple[list[str], str | None]:
    """Extract media files and primary image URL from `mainImage` or `files`."""
    raw_files = payload.get("files")
    files: list[str] = []
    if isinstance(raw_files, list):
        files = [clean_text(item) for item in raw_files if clean_text(item)]

    main_image = clean_text(payload.get("mainImage"))
    if main_image and main_image not in files:
        files.insert(0, main_image)

    image_url = files[0] if files else None
    return files, image_url


def parse_price(raw_price: Any) -> float | None:
    """Safely parse price values to float when valid."""
    if raw_price is None or raw_price == "":
        return None
    try:
        value = float(raw_price)
        return round(value, 2)
    except (TypeError, ValueError):
        return None


def make_description_snippet(
    title: str,
    description: str,
    short_description: str,
    has_noisy_description: bool,
    max_len: int = 180,
) -> str:
    """Create a clean, non-fabricated snippet for API responses."""
    if has_noisy_description:
        return f"{title} (limited catalog description available)."

    text = clean_text(description) or clean_text(short_description)
    if not text:
        return f"{title}."
    if len(text) <= max_len:
        return text
    truncated = text[: max_len - 3].rsplit(" ", 1)[0]
    return f"{truncated}..."


def combine_descriptions(description: str, short_description: str) -> str:
    """Combine `description` and `shortDescription` without duplicating identical text."""
    desc_clean = clean_text(description)
    short_clean = clean_text(short_description)
    if not desc_clean:
        return short_clean
    if not short_clean:
        return desc_clean
    if short_clean.lower() in desc_clean.lower():
        return desc_clean
    if desc_clean.lower() in short_clean.lower():
        return short_clean
    return f"{short_clean} {desc_clean}"


def load_raw_products(path: Path | None = None) -> list[dict[str, Any]]:
    """Load raw product records from disk without modifying the source file."""
    target = path
    if target is None:
        target = RAW_PRODUCTS_PATH if RAW_PRODUCTS_PATH.exists() else FALLBACK_RAW_PRODUCTS_PATH

    if not target.exists():
        raise FileNotFoundError(f"Raw catalog file not found at {target}")

    data = json.loads(target.read_text(encoding="utf-8"))
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for key in ("products", "items", "data"):
            if isinstance(data.get(key), list):
                return data[key]
    raise ValueError(f"Unsupported JSON structure in {target}")


def load_enriched_products(path: Path = ENRICHED_PRODUCTS_PATH) -> list[EnrichedProduct]:
    """Load preprocessed enriched products from JSON."""
    if not path.exists():
        raise FileNotFoundError(f"Enriched catalog file not found at {path}")
    raw_items = json.loads(path.read_text(encoding="utf-8"))
    return [EnrichedProduct.model_validate(item) for item in raw_items]


def save_enriched_products(products: list[EnrichedProduct], path: Path = ENRICHED_PRODUCTS_PATH) -> None:
    """Persist enriched products deterministically to JSON."""
    path.parent.mkdir(parents=True, exist_ok=True)
    serialized = [p.model_dump() for p in products]
    path.write_text(json.dumps(serialized, indent=2, ensure_ascii=False), encoding="utf-8")
