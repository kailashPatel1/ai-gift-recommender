"""Recommendation accuracy, ground-truth, and cross-occasion negative tests."""

from __future__ import annotations

import pytest

from app.data_loader import load_enriched_products
from app.recommender import OccasionRecommender


@pytest.fixture(scope="module")
def recommender() -> OccasionRecommender:
    return OccasionRecommender(load_enriched_products())


# Ground-truth expected product IDs grounded in products.json
GROUND_TRUTH: dict[str, set[str]] = {
    "Diwali": {"cml25lds400fgma0155hp1at1", "cml265ss000gcma01l3qqapo5"},
    "Holi": {"cml25qcml00foma016eap5ggb", "cml263uqb00g4ma01vaxh1tt2"},
    "Christmas": {"cml25ud8z00fwma01io80v02y", "cml267wyv00gkma01cxgwlxi6"},
    "Wedding": {
        "cmlavyh2a0005v8ool6hzt8s4",
        "cmkz9pq4v003ons015tcyfqxk",
        "cmkz9xndy004ans01uvo9v1at",
    },
    "Birthday": {"cmlavyh2a0005v8ool6hzt8s4"},
    "Housewarming": {"cml26hwjr00h8ma01ppapz91y"},
    "Baby Shower": {"cml26fw1x00h0ma01wk59t9q7"},
    "Engagement": {"cml26bih100gsma01a8f9m500"},
    "Corporate Gifting": {
        "cml0jypzv0001mw01ceaou3bv",
        "cml0k49no0009mw01wvphqyiu",
        "cml0k89cs000hmw011761nqxa",
        "cml0kbgjj000pmw01hzp8vlsy",
        "cml0keatk000xmw01qsjlva5z",
        "cml0kmucz001bmw01sl0zdfsg",
        "cml0kpr9r001jmw016jm8pai6",
    },
}


@pytest.mark.parametrize("occasion,expected_ids", list(GROUND_TRUTH.items()))
def test_ground_truth_precision(
    recommender: OccasionRecommender,
    occasion: str,
    expected_ids: set[str],
) -> None:
    response = recommender.recommend(occasion, limit=20)
    returned_ids = {item.product_id for item in response.results}
    assert response.supported is True
    assert returned_ids == expected_ids


def test_anniversary_and_valentines_precision(recommender: OccasionRecommender) -> None:
    anniv = recommender.recommend("Anniversary", limit=20)
    assert anniv.total_results == 8
    anniv_ids = {item.product_id for item in anniv.results}
    # DRAFT perfume must be excluded despite mentioning anniversaries
    assert "cmm39yjan0001v83cei2iir99" not in anniv_ids

    val = recommender.recommend("Valentine's Day", limit=20)
    assert val.total_results == 12
    val_ids = {item.product_id for item in val.results}
    assert "cmm39yjan0001v83cei2iir99" not in val_ids
    assert "cml24c2ud00cwma0159lobyxs" not in val_ids  # Open-Value Gift Cards


def test_negative_cross_occasion_isolation(recommender: OccasionRecommender) -> None:
    diwali_ids = {r.product_id for r in recommender.recommend("Diwali", limit=50).results}
    holi_ids = {r.product_id for r in recommender.recommend("Holi", limit=50).results}
    christmas_ids = {r.product_id for r in recommender.recommend("Christmas", limit=50).results}
    wedding_ids = {r.product_id for r in recommender.recommend("Wedding", limit=50).results}
    valentine_ids = {r.product_id for r in recommender.recommend("Valentine's Day", limit=50).results}

    # Diwali must NOT return Wedding-specific products
    assert diwali_ids.isdisjoint(wedding_ids)
    # Diwali must NOT return Holi or Christmas-specific products
    assert diwali_ids.isdisjoint(holi_ids)
    assert diwali_ids.isdisjoint(christmas_ids)
    # Wedding must NOT return festival-specific hampers
    festival_hampers = diwali_ids | holi_ids | christmas_ids
    assert wedding_ids.isdisjoint(festival_hampers)
    # Valentine's Day must NOT return unrelated festival products
    assert valentine_ids.isdisjoint(festival_hampers)


@pytest.mark.parametrize(
    "query",
    [
        "Graduation",
        "Thanksgiving",
        "Halloween",
        "Car Repair",
        "laptop charger",
        "running shoes",
        "coffee maker",
        "xyz123",
        "   ",
    ],
)
def test_unsupported_or_blank_queries_return_empty(
    recommender: OccasionRecommender,
    query: str,
) -> None:
    response = recommender.recommend(query)
    assert response.supported is False
    assert response.total_results == 0
    assert response.results == []


def test_query_normalization_aliases(recommender: OccasionRecommender) -> None:
    r1 = recommender.recommend("  diwali!! ")
    r2 = recommender.recommend("Deepavali")
    assert r1.normalized_occasion == "Diwali"
    assert r2.normalized_occasion == "Diwali"
    assert [x.product_id for x in r1.results] == [x.product_id for x in r2.results]

    v1 = recommender.recommend("valentines day")
    assert v1.normalized_occasion == "Valentine's Day"
    assert v1.total_results == 12


def test_ineligible_products_never_recommended(recommender: OccasionRecommender) -> None:
    ineligible_ids = {p.product_id for p in recommender.products if not p.is_eligible}
    assert len(ineligible_ids) == 6
    for occasion in GROUND_TRUTH:
        returned_ids = {r.product_id for r in recommender.recommend(occasion, limit=50).results}
        assert returned_ids.isdisjoint(ineligible_ids)


def test_deleted_and_out_of_stock_products_excluded() -> None:
    from app.preprocessing import normalize_and_enrich_record

    deleted_item = normalize_and_enrich_record(
        {
            "id": "syn-deleted",
            "shopId": "shop-1",
            "categoryId": "cml256swj00elma01jdp2zgfb",
            "name": "Diwali Gift Box",
            "description": "Special Diwali gift box.",
            "status": "ACTIVE",
            "isApproved": True,
            "deletedAt": "2026-01-01T00:00:00Z",
            "stock": 10,
        }
    )
    oos_item = normalize_and_enrich_record(
        {
            "id": "syn-oos",
            "shopId": "shop-1",
            "categoryId": "cml256swj00elma01jdp2zgfb",
            "name": "Diwali Sweet Box",
            "description": "Special Diwali sweet box.",
            "status": "ACTIVE",
            "isApproved": True,
            "deletedAt": None,
            "stock": 0,
        }
    )
    rec = OccasionRecommender([deleted_item, oos_item])
    res = rec.recommend("Diwali", limit=10)
    assert res.total_results == 0
    assert res.results == []
