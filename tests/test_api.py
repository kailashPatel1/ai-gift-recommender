"""Integration tests for the FastAPI endpoints and request validation."""

from __future__ import annotations

import pytest
from fastapi import HTTPException
from fastapi.routing import APIRoute

from app.main import (
    app,
    build_recommender,
    catalog_stats,
    get_recommendations,
    health_check,
    list_occasions,
)


@pytest.fixture(scope="module", autouse=True)
def init_app_state() -> None:
    app.state.recommender = build_recommender()


def test_health_endpoint() -> None:
    data = health_check()
    assert data.status == "ok"
    assert data.catalog_loaded is True
    assert data.total_products == 110
    assert data.eligible_products == 104


def test_catalog_stats_endpoint() -> None:
    data = catalog_stats()
    assert data.total_products == 110
    assert data.eligible_products == 104
    assert data.ineligible_products == 6
    assert data.occasion_counts["Diwali"] == 2
    assert data.occasion_counts["Holi"] == 2
    assert data.occasion_counts["Christmas"] == 2


def test_occasions_endpoint() -> None:
    data = list_occasions()
    occasions = {item.occasion: item.eligible_product_count for item in data.supported_occasions}
    assert occasions["Diwali"] == 2
    assert occasions["Wedding"] == 3
    assert occasions["Valentine's Day"] == 12


def test_recommendations_diwali_success() -> None:
    data = get_recommendations(occasion="Diwali", limit=10)
    assert data.occasion == "Diwali"
    assert data.normalized_occasion == "Diwali"
    assert data.supported is True
    assert data.total_results == 2
    assert len(data.results) == 2
    first = data.results[0].model_dump()
    for field in (
        "product_id",
        "title",
        "category",
        "description_snippet",
        "image_url",
        "price",
        "relevance_score",
        "matching_evidence",
    ):
        assert field in first
    assert len(first["matching_evidence"]) >= 1


def test_recommendations_unsupported_occasion_returns_empty() -> None:
    data = get_recommendations(occasion="Graduation", limit=10)
    assert data.supported is False
    assert data.total_results == 0
    assert data.results == []


def test_recommendations_blank_occasion_raises_422() -> None:
    with pytest.raises(HTTPException) as exc_info:
        get_recommendations(occasion="   ", limit=10)
    assert exc_info.value.status_code == 422


def test_fastapi_routes_and_parameter_constraints_registered() -> None:
    routes = {route.path: route for route in app.routes if isinstance(route, APIRoute)}
    assert "/api/health" in routes
    assert "/api/catalog/stats" in routes
    assert "/api/occasions" in routes
    assert "/api/recommendations" in routes

    schema = app.openapi()
    rec_params = {
        p["name"]: p for p in schema["paths"]["/api/recommendations"]["get"]["parameters"]
    }
    assert rec_params["occasion"]["required"] is True
    assert rec_params["occasion"]["schema"]["minLength"] == 1
    assert rec_params["limit"]["schema"]["minimum"] == 1
    assert rec_params["limit"]["schema"]["maximum"] == 50
