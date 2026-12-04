"""Deterministic, evidence-backed occasion classifier with strict cross-occasion isolation."""

from __future__ import annotations

import re
from dataclasses import dataclass

from app.data_loader import strip_shared_boilerplate
from app.schemas import OccasionTag

FESTIVAL_OCCASIONS = frozenset({"Diwali", "Holi", "Christmas"})


@dataclass(frozen=True)
class OccasionRule:
    """Rule definition for an occasion with positive and negative boundary patterns."""

    occasion: str
    explicit_patterns: tuple[re.Pattern[str], ...]
    negative_patterns: tuple[re.Pattern[str], ...] = ()
    domain_patterns: tuple[re.Pattern[str], ...] = ()


OCCASION_RULES: tuple[OccasionRule, ...] = (
    OccasionRule(
        occasion="Diwali",
        explicit_patterns=(re.compile(r"\bdiwali\b|\bdeepavali\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Holi",
        # Word-boundary ensures "holiday" never matches "holi".
        explicit_patterns=(re.compile(r"\bholi\b|\bfestival of colors\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Christmas",
        explicit_patterns=(re.compile(r"\bchristmas\b|\bxmas\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Wedding",
        explicit_patterns=(re.compile(r"\bwedding(?:s)?\b|\bbridal\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Birthday",
        explicit_patterns=(re.compile(r"\bbirthday(?:s)?\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Anniversary",
        explicit_patterns=(re.compile(r"\banniversar(?:y|ies)\b", re.IGNORECASE),),
        domain_patterns=(
            re.compile(
                r"\bforever rose\b|\bcustom star map\b|\bpersonalized story book\b|"
                r"\bcouple perfumes\b|\bcouple mugs\b|\bopen when letters\b|\btouch bracelets\b|"
                r"\bbegan your forever\b|\bdate and place that changed everything\b",
                re.IGNORECASE,
            ),
        ),
    ),
    OccasionRule(
        occasion="Valentine's Day",
        explicit_patterns=(re.compile(r"\bvalentine(?:'s)?(?:\s+day)?\b", re.IGNORECASE),),
        negative_patterns=(
            re.compile(r"\blove for music\b|\bwhat they love\b|\beveryone loves\b", re.IGNORECASE),
        ),
        domain_patterns=(
            re.compile(
                r"\bromantic\b|\bromance\b|\bfor couples\b|\bcouple perfumes\b|"
                r"\bcouple mugs\b|\bforever rose\b|\blong-distance relationship\b|"
                r"\bopen when letters\b|\btouch bracelets\b",
                re.IGNORECASE,
            ),
        ),
    ),
    OccasionRule(
        occasion="Housewarming",
        explicit_patterns=(re.compile(r"\bhousewarming\b|\bnew home\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Baby Shower",
        explicit_patterns=(re.compile(r"\bbaby shower\b|\bnewborn\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Engagement",
        explicit_patterns=(re.compile(r"\bengagement\b", re.IGNORECASE),),
        negative_patterns=(re.compile(r"\bemployee engagement\b", re.IGNORECASE),),
    ),
    OccasionRule(
        occasion="Corporate Gifting",
        explicit_patterns=(
            re.compile(
                r"\bcorporate gift(?:s|ing)?\b|\bemployee engagement\b|\bemployee well-being\b|"
                r"\bhelping employees\b|\bin the office\b|\bworkplace\b",
                re.IGNORECASE,
            ),
        ),
    ),
)

_AMBIGUOUS_GENERIC_RE = re.compile(
    r"\bspecial occasions?\b|\bfestive occasions?\b|\bfestive looks?\b|\bseasonal\b|\bcelebrations?\b",
    re.IGNORECASE,
)


def _remove_negative_phrases(text: str, negative_patterns: tuple[re.Pattern[str], ...]) -> str:
    cleaned = text
    for neg_re in negative_patterns:
        cleaned = neg_re.sub(" ", cleaned)
    return cleaned


def classify_product_occasions(
    title: str,
    slug: str,
    description: str,
    short_description: str,
    category: str,
    has_noisy_description: bool,
) -> tuple[list[OccasionTag], bool, list[str]]:
    """Assign explainable occasion tags and flag uncertain/ambiguous products for manual review."""
    if has_noisy_description:
        return [], True, ["gibberish_or_placeholder_description"]

    # Strip shared multi-product boilerplate so category preambles do not leak occasions.
    # Match explicit title patterns against `title` only (not `slug`, which appends shop/vendor names
    # like `-Gifftery Corporate Gifts` and can leak category/shop names onto unrelated items).
    item_short_desc = strip_shared_boilerplate(short_description)
    title_text = title.strip()
    desc_text = f"{item_short_desc} {description}".strip()
    full_item_text = f"{title_text} {desc_text}".strip()

    tags: list[OccasionTag] = []
    festival_hits: list[str] = []

    for rule in OCCASION_RULES:
        filtered_title = _remove_negative_phrases(title_text, rule.negative_patterns)
        filtered_desc = _remove_negative_phrases(desc_text, rule.negative_patterns)
        filtered_full = _remove_negative_phrases(full_item_text, rule.negative_patterns)

        evidence: list[str] = []
        confidence = 0.0
        match_type = ""

        # 1. Explicit occasion mention in product title
        title_matches = [m.group(0) for pat in rule.explicit_patterns for m in pat.finditer(filtered_title)]
        if title_matches:
            confidence = 0.98
            match_type = "explicit_title"
            evidence.append(f"Explicit '{title_matches[0]}' in title")

        # 2. Explicit occasion mention in item-specific description
        desc_matches = [m.group(0) for pat in rule.explicit_patterns for m in pat.finditer(filtered_desc)]
        if desc_matches:
            if confidence < 0.90:
                confidence = 0.90
                match_type = "explicit_description"
            evidence.append(f"Explicit '{desc_matches[0]}' in product description")

        # 3. Strong domain/attribute evidence (when explicit occasion word isn't present)
        if not evidence and rule.domain_patterns:
            domain_matches = [m.group(0) for pat in rule.domain_patterns for m in pat.finditer(filtered_full)]
            if domain_matches:
                # Special guard: Petal & Oak romantic/couple categories or explicit romantic flowers/candles
                unique_terms = list(dict.fromkeys(m.lower() for m in domain_matches))
                confidence = 0.82 if len(unique_terms) >= 2 else 0.76
                match_type = "domain_attribute"
                evidence.append(
                    f"Strong domain evidence ({', '.join(unique_terms[:3])}) in {category}"
                )

        if evidence:
            if rule.occasion in FESTIVAL_OCCASIONS:
                festival_hits.append(rule.occasion)
            tags.append(
                OccasionTag(
                    occasion=rule.occasion,
                    confidence=round(confidence, 3),
                    evidence=evidence,
                    match_type=match_type,
                )
            )

    # Strict cross-festival isolation: if a product is festival-specific, drop any other festival tags.
    if len(festival_hits) > 1:
        tags = [t for t in tags if t.occasion not in FESTIVAL_OCCASIONS]
        return [], True, ["conflicting_festival_signals"]

    manual_review_reasons: list[str] = []
    if not tags:
        if _AMBIGUOUS_GENERIC_RE.search(full_item_text):
            manual_review_reasons.append("ambiguous_generic_occasion_language")
        else:
            manual_review_reasons.append("no_clear_occasion_evidence")

    manual_review = len(manual_review_reasons) > 0
    return tags, manual_review, manual_review_reasons
