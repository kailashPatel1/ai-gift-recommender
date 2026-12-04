"""Pydantic v2 schemas for preprocessing, recommendation, and FastAPI responses."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class OccasionTag(BaseModel):
    """Explainable occasion assignment for a product."""

    occasion: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    evidence: list[str] = Field(default_factory=list)
    match_type: str = Field(..., description="explicit_title | explicit_description | domain_attribute")


class EnrichedProduct(BaseModel):
    """Normalized and occasion-enriched product record."""

    product_id: str
    vendor_id: str
    vendor_category: Optional[str] = None
    category: str
    title: str
    slug: str = ""
    brand: str = ""
    description: str = ""
    short_description: str = ""
    description_snippet: str = ""
    image_url: Optional[str] = None
    files: list[str] = Field(default_factory=list)
    price: Optional[float] = None
    stock: int = 0
    status: str = ""
    is_approved: bool = False
    is_deleted: bool = False
    is_eligible: bool = False
    ineligible_reasons: list[str] = Field(default_factory=list)
    has_noisy_description: bool = False
    manual_review: bool = False
    manual_review_reasons: list[str] = Field(default_factory=list)
    occasion_tags: list[OccasionTag] = Field(default_factory=list)
    occasions: list[str] = Field(default_factory=list)


class RecommendationItem(BaseModel):
    """Single recommended product returned by the API."""

    product_id: str
    title: str
    category: str
    description_snippet: str
    image_url: Optional[str] = None
    price: Optional[float] = None
    relevance_score: float = Field(..., ge=0.0, le=1.0)
    matching_evidence: list[str] = Field(default_factory=list)


class RecommendationResponse(BaseModel):
    """Structured recommendation response."""

    occasion: str
    normalized_occasion: Optional[str] = None
    supported: bool = True
    total_results: int = 0
    results: list[RecommendationItem] = Field(default_factory=list)
    message: Optional[str] = None


class HealthResponse(BaseModel):
    """Service health status."""

    status: str
    catalog_loaded: bool
    total_products: int
    eligible_products: int


class CatalogStatsResponse(BaseModel):
    """Catalog health and occasion coverage statistics."""

    total_products: int
    eligible_products: int
    ineligible_products: int
    manual_review_products: int
    noisy_description_products: int
    categories_count: int
    occasion_counts: dict[str, int]


class OccasionInfo(BaseModel):
    """Supported occasion metadata."""

    occasion: str
    eligible_product_count: int


class OccasionsResponse(BaseModel):
    """List of supported occasions."""

    supported_occasions: list[OccasionInfo]
