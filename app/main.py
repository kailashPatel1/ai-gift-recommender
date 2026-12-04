"""FastAPI backend for OccasionAI high-precision occasion-based product recommendations."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.config import DEFAULT_TOP_K, ENRICHED_PRODUCTS_PATH, MAX_TOP_K
from app.data_loader import load_enriched_products
from app.preprocessing import run_preprocessing_pipeline
from app.recommender import OccasionRecommender
from app.schemas import (
    CatalogStatsResponse,
    HealthResponse,
    OccasionsResponse,
    RecommendationResponse,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("occasionai.api")


def build_recommender() -> OccasionRecommender:
    """Load enriched catalog (or run preprocessing if missing) and initialize recommender."""
    if not ENRICHED_PRODUCTS_PATH.exists():
        logger.info("Enriched catalog not found; running preprocessing pipeline.")
        products = run_preprocessing_pipeline()
    else:
        products = load_enriched_products(ENRICHED_PRODUCTS_PATH)
    recommender = OccasionRecommender(products)
    logger.info(
        "Recommender initialized: %d total products (%d eligible).",
        len(recommender.products),
        len(recommender.eligible_products),
    )
    return recommender


@asynccontextmanager
async def lifespan(application: FastAPI):
    """Precompute catalog features and TF-IDF matrices once on startup."""
    application.state.recommender = build_recommender()
    yield


app = FastAPI(
    title="OccasionAI Recommendation API",
    description="High-precision, explainable occasion-based product recommendation backend.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)


def get_recommender() -> OccasionRecommender:
    """Return the startup-cached recommender instance."""
    recommender: OccasionRecommender | None = getattr(app.state, "recommender", None)
    if recommender is None:
        recommender = build_recommender()
        app.state.recommender = recommender
    return recommender


@app.get("/api/health", response_model=HealthResponse, tags=["System"])
def health_check() -> HealthResponse:
    """Health check endpoint reporting catalog load status."""
    recommender = get_recommender()
    return HealthResponse(
        status="ok",
        catalog_loaded=len(recommender.products) > 0,
        total_products=len(recommender.products),
        eligible_products=len(recommender.eligible_products),
    )


@app.get("/api/catalog/stats", response_model=CatalogStatsResponse, tags=["Catalog"])
def catalog_stats() -> CatalogStatsResponse:
    """Return catalog eligibility, manual review flags, and occasion counts."""
    recommender = get_recommender()
    return recommender.get_catalog_stats()


@app.get("/api/occasions", response_model=OccasionsResponse, tags=["Catalog"])
def list_occasions() -> OccasionsResponse:
    """Return supported occasions with their eligible product counts."""
    recommender = get_recommender()
    return OccasionsResponse(supported_occasions=recommender.get_supported_occasions())


@app.get("/api/recommendations", response_model=RecommendationResponse, tags=["Recommendations"])
def get_recommendations(
    occasion: Annotated[
        str,
        Query(
            min_length=1,
            description="Target occasion name (e.g., Diwali, Wedding, Holi, Valentine's Day).",
        ),
    ],
    limit: Annotated[
        int,
        Query(
            ge=1,
            le=MAX_TOP_K,
            description=f"Maximum number of results to return (1-{MAX_TOP_K}).",
        ),
    ] = DEFAULT_TOP_K,
) -> RecommendationResponse:
    """Recommend eligible, occasion-matched products with explainable evidence."""
    if not occasion.strip():
        raise HTTPException(status_code=422, detail="Parameter 'occasion' must not be blank.")

    recommender = get_recommender()
    response = recommender.recommend(occasion_query=occasion, limit=limit)
    logger.info(
        "Recommendation query=%r normalized=%r supported=%s total_results=%d",
        occasion,
        response.normalized_occasion,
        response.supported,
        response.total_results,
    )
    return response
