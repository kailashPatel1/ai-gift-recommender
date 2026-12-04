"""Deterministic, explainable hybrid occasion recommender with strict eligibility gating."""

from __future__ import annotations

import re
from typing import Optional

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.config import DEFAULT_TOP_K, MAX_TOP_K, MIN_RELEVANCE_SCORE, OCCASION_ALIASES, SUPPORTED_OCCASIONS
from app.schemas import (
    CatalogStatsResponse,
    EnrichedProduct,
    OccasionInfo,
    OccasionTag,
    RecommendationItem,
    RecommendationResponse,
)

_PUNCT_RE = re.compile(r"[^\w\s']")
_SPACE_RE = re.compile(r"\s+")


def normalize_query_occasion(raw_query: str | None) -> Optional[str]:
    """Normalize a user occasion query and map it to a supported canonical occasion."""
    if not raw_query:
        return None
    cleaned = _SPACE_RE.sub(" ", _PUNCT_RE.sub(" ", raw_query.strip().lower())).strip()
    if not cleaned:
        return None

    if cleaned in OCCASION_ALIASES:
        return OCCASION_ALIASES[cleaned]

    # Also support stripped-apostrophe lookup (e.g., "valentines day")
    no_apos = cleaned.replace("'", "")
    if no_apos in OCCASION_ALIASES:
        return OCCASION_ALIASES[no_apos]

    for occasion in SUPPORTED_OCCASIONS:
        if cleaned == occasion.lower() or no_apos == occasion.lower().replace("'", ""):
            return occasion

    return None


class OccasionRecommender:
    """Precomputed TF-IDF + strict occasion-gated recommendation engine."""

    def __init__(self, products: list[EnrichedProduct]) -> None:
        self.products: list[EnrichedProduct] = products
        self.eligible_products: list[EnrichedProduct] = [p for p in products if p.is_eligible]
        self._id_to_index: dict[str, int] = {
            p.product_id: idx for idx, p in enumerate(self.products)
        }

        corpus = [
            f"{p.title} {p.category} {p.brand} {p.description}".strip()
            for p in self.products
        ]

        self._word_vectorizer = TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
        )
        self._char_vectorizer = TfidfVectorizer(
            lowercase=True,
            analyzer="char_wb",
            ngram_range=(3, 5),
        )

        if corpus:
            self._word_matrix = self._word_vectorizer.fit_transform(corpus)
            self._char_matrix = self._char_vectorizer.fit_transform(corpus)
        else:
            self._word_matrix = None
            self._char_matrix = None

    def recommend(
        self,
        occasion_query: str,
        limit: int = DEFAULT_TOP_K,
        min_confidence: float = 0.70,
        min_relevance: float = MIN_RELEVANCE_SCORE,
    ) -> RecommendationResponse:
        """Run the 6-stage gated recommendation pipeline for a given occasion query."""
        clamped_limit = max(1, min(limit, MAX_TOP_K))
        normalized = normalize_query_occasion(occasion_query)

        if not normalized:
            return RecommendationResponse(
                occasion=occasion_query.strip(),
                normalized_occasion=None,
                supported=False,
                total_results=0,
                results=[],
                message=(
                    f"Unsupported or unknown occasion: '{occasion_query.strip()}'. "
                    "No products were matched."
                ),
            )

        # Stage 2 & 3: Explicit occasion eligibility + active/approved/in-stock gating
        candidates: list[tuple[EnrichedProduct, OccasionTag]] = []
        for product in self.eligible_products:
            matching_tag = next(
                (t for t in product.occasion_tags if t.occasion == normalized),
                None,
            )
            if matching_tag and matching_tag.confidence >= min_confidence:
                candidates.append((product, matching_tag))

        if not candidates:
            return RecommendationResponse(
                occasion=occasion_query.strip(),
                normalized_occasion=normalized,
                supported=True,
                total_results=0,
                results=[],
                message=f"No eligible products found for '{normalized}'.",
            )

        # Stage 4: Precomputed TF-IDF relevance ranking among eligible candidates
        word_sims = np.zeros(len(self.products), dtype=float)
        char_sims = np.zeros(len(self.products), dtype=float)
        if self._word_matrix is not None and self._char_matrix is not None:
            q_word = self._word_vectorizer.transform([normalized])
            q_char = self._char_vectorizer.transform([normalized])
            word_sims = cosine_similarity(q_word, self._word_matrix).ravel()
            char_sims = cosine_similarity(q_char, self._char_matrix).ravel()

        scored_items: list[RecommendationItem] = []
        for product, tag in candidates:
            idx = self._id_to_index[product.product_id]
            w_sim = float(word_sims[idx])
            c_sim = float(char_sims[idx])
            relevance = min(1.0, round(0.65 * tag.confidence + 0.25 * w_sim + 0.10 * c_sim, 4))

            # Stage 5: Confidence & relevance threshold filtering
            if relevance < min_relevance:
                continue

            evidence = list(tag.evidence)
            if w_sim > 0.0:
                evidence.append(f"TF-IDF word similarity: {w_sim:.3f}")

            scored_items.append(
                RecommendationItem(
                    product_id=product.product_id,
                    title=product.title,
                    category=product.category,
                    description_snippet=product.description_snippet,
                    image_url=product.image_url,
                    price=product.price,
                    relevance_score=relevance,
                    matching_evidence=evidence,
                )
            )

        scored_items.sort(key=lambda item: (-item.relevance_score, item.title.lower()))
        total_results = len(scored_items)

        return RecommendationResponse(
            occasion=occasion_query.strip(),
            normalized_occasion=normalized,
            supported=True,
            total_results=total_results,
            results=scored_items[:clamped_limit],
        )

    def get_catalog_stats(self) -> CatalogStatsResponse:
        """Return catalog health, review flags, and per-occasion eligible counts."""
        occasion_counts: dict[str, int] = {occ: 0 for occ in SUPPORTED_OCCASIONS}
        for product in self.eligible_products:
            for occ in product.occasions:
                if occ in occasion_counts:
                    occasion_counts[occ] += 1

        categories = {p.category for p in self.products}
        return CatalogStatsResponse(
            total_products=len(self.products),
            eligible_products=len(self.eligible_products),
            ineligible_products=len(self.products) - len(self.eligible_products),
            manual_review_products=sum(1 for p in self.products if p.manual_review),
            noisy_description_products=sum(1 for p in self.products if p.has_noisy_description),
            categories_count=len(categories),
            occasion_counts=occasion_counts,
        )

    def get_supported_occasions(self) -> list[OccasionInfo]:
        """Return supported occasions with eligible product counts."""
        counts: dict[str, int] = {occ: 0 for occ in SUPPORTED_OCCASIONS}
        for product in self.eligible_products:
            for occ in product.occasions:
                if occ in counts:
                    counts[occ] += 1
        return [
            OccasionInfo(occasion=occ, eligible_product_count=counts[occ])
            for occ in SUPPORTED_OCCASIONS
        ]
