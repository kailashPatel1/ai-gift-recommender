"""Unit tests for occasion classification, boilerplate guards, and schema normalization."""

from __future__ import annotations

from app.data_loader import load_enriched_products
from app.preprocessing import normalize_and_enrich_record


def test_enriched_catalog_counts_and_eligibility() -> None:
    products = load_enriched_products()
    assert len(products) == 110
    eligible = [p for p in products if p.is_eligible]
    ineligible = [p for p in products if not p.is_eligible]
    assert len(eligible) == 104
    assert len(ineligible) == 6


def test_gibberish_and_placeholder_items_flagged_for_manual_review() -> None:
    products = {p.product_id: p for p in load_enriched_products()}

    rose = products["cmkz8m2lc002ens01sagxf4aa"]
    assert rose.has_noisy_description is True
    assert rose.manual_review is True
    assert "gibberish_or_placeholder_description" in rose.manual_review_reasons
    assert rose.occasions == []

    print_item = products["cmlhz2lfz000tpe01f78qs0zb"]
    assert print_item.has_noisy_description is True
    assert print_item.manual_review is True
    assert print_item.occasions == []


def test_holiday_substring_does_not_trigger_holi() -> None:
    products = {p.product_id: p for p in load_enriched_products()}
    xmas_dry_fruits = products["cml25ud8z00fwma01io80v02y"]
    xmas_luxury = products["cml267wyv00gkma01cxgwlxi6"]

    assert "Christmas" in xmas_dry_fruits.occasions
    assert "Holi" not in xmas_dry_fruits.occasions
    assert "Christmas" in xmas_luxury.occasions
    assert "Holi" not in xmas_luxury.occasions


def test_shared_boilerplate_does_not_leak_occasions() -> None:
    products = {p.product_id: p for p in load_enriched_products()}
    housewarming = products["cml26hwjr00h8ma01ppapz91y"]
    baby_shower = products["cml26fw1x00h0ma01wk59t9q7"]

    assert housewarming.occasions == ["Housewarming"]
    assert baby_shower.occasions == ["Baby Shower"]
    for leaked in ("Birthday", "Anniversary", "Wedding"):
        assert leaked not in housewarming.occasions
        assert leaked not in baby_shower.occasions


def test_employee_engagement_does_not_trigger_engagement_occasion() -> None:
    products = {p.product_id: p for p in load_enriched_products()}
    fitness = products["cml0k49no0009mw01wvphqyiu"]
    assert "Engagement" not in fitness.occasions
    assert "Corporate Gifting" in fitness.occasions


def test_generic_love_phrases_do_not_trigger_valentines() -> None:
    products = {p.product_id: p for p in load_enriched_products()}
    open_value_gc = products["cml24c2ud00cwma0159lobyxs"]
    drums = products["cml0xwgt6001xs5012pkb4v91"]

    assert "Valentine's Day" not in open_value_gc.occasions
    assert "Valentine's Day" not in drums.occasions
    assert open_value_gc.manual_review is True


def test_corporate_watches_without_evidence_are_manual_review() -> None:
    products = {p.product_id: p for p in load_enriched_products()}
    for watch_id in (
        "cml0ku816001rmw015908bil4",  # Vintage Watch ("Watch(wall & wrist)")
        "cml0kxb0e0020mw017ux99ryo",  # Rosegold watch ("Watch(wrist)")
        "cml0l17250028mw01p4yguaxv",  # Metallic Gold Watch ("Watch(wall & wrist)")
    ):
        watch = products[watch_id]
        assert watch.has_noisy_description is True
        assert watch.manual_review is True
        assert "Corporate Gifting" not in watch.occasions
        assert watch.occasions == []

    # Genuine corporate items with explicit workplace/employee/corporate evidence remain tagged
    for corp_id in (
        "cml0jypzv0001mw01ceaou3bv",  # Self-Care Kits
        "cml0k49no0009mw01wvphqyiu",  # Health & Fitness Gifts
        "cml0k89cs000hmw011761nqxa",  # Mental Wellness Gifts
        "cml0kbgjj000pmw01hzp8vlsy",  # Rollerball pens
    ):
        assert "Corporate Gifting" in products[corp_id].occasions


def test_assignment_pdf_schema_aliases_supported() -> None:
    payload = {
        "product_id": "test-123",
        "vendor_id": "vendor-9",
        "vendor_category": "cat-diwali",
        "vendor_category_desc": "Festive Hampers",
        "title": "Diwali Artisanal Sweet Box",
        "description": "Curated festive sweets box for Diwali celebrations.",
        "files": ["https://example.com/diwali.png"],
        "status": "ACTIVE",
        "isApproved": True,
        "stock": 10,
    }
    enriched = normalize_and_enrich_record(payload)
    assert enriched.product_id == "test-123"
    assert enriched.vendor_id == "vendor-9"
    assert enriched.category == "Festive Hampers"
    assert enriched.image_url == "https://example.com/diwali.png"
    assert enriched.is_eligible is True
    assert "Diwali" in enriched.occasions
    assert enriched.occasion_tags[0].confidence >= 0.90
    assert enriched.occasion_tags[0].evidence
