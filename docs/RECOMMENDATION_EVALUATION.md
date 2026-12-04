# Recommendation Evaluation & Error Analysis

## 1. Architecture Summary

OccasionAI uses a **6-stage deterministic, explainable hybrid pipeline** with strict eligibility gating **before** relevance ranking:

1. **Query Normalization & Occasion Detection:** Normalizes case, whitespace, and punctuation, resolves aliases (e.g., `Deepavali -> Diwali`, `valentines day -> Valentine's Day`), and detects unsupported/unknown occasions.
2. **Explicit Occasion Eligibility Filtering:** Only products with a matching `OccasionTag` (`confidence >= 0.70`) pass. Similarity scores can never override occasion eligibility.
3. **Catalog Eligibility & Stock Verification:** Excludes inactive (`status != "ACTIVE"`), unapproved (`isApproved != True`), deleted (`deletedAt != None`), or zero-stock (`stock <= 0`) items (`6` of `110` records excluded).
4. **Relevance Ranking (Precomputed TF-IDF):** Combines word (`ngram_range=(1, 2)`) and character (`char_wb`, `ngram_range=(3, 5)`) TF-IDF cosine similarity with classifier tag confidence (`0.65 * tag_conf + 0.25 * word_tfidf + 0.10 * char_tfidf`).
5. **Confidence Threshold Filtering:** Drops candidates below `MIN_RELEVANCE_SCORE` (`0.15`) rather than forcing weak matches.
6. **Explainable Response Formatting:** Returns `matching_evidence` detailing exact rule matches and TF-IDF similarity.

## 2. Measured Evaluation Metrics (Catalog-Verified Ground-Truth Suite)

Evaluated against our manually audited ground-truth test suite (`tests/test_recommender.py`, grounded in `products.json`) across all 11 supported occasions:

| Occasion Query | Eligible Results Returned | Ground-Truth Expected | Precision@5 (Measured) | Precision@K (Measured) | Cross-Occasion False Positives |
|---|---:|---:|---:|---:|---:|
| `Diwali` | 2 | 2 | `1.00` (`2/2`) | `1.00` (`2/2`) | `0` |
| `Holi` | 2 | 2 | `1.00` (`2/2`) | `1.00` (`2/2`) | `0` |
| `Christmas` | 2 | 2 | `1.00` (`2/2`) | `1.00` (`2/2`) | `0` |
| `Wedding` | 3 | 3 | `1.00` (`3/3`) | `1.00` (`3/3`) | `0` |
| `Birthday` | 1 | 1 | `1.00` (`1/1`) | `1.00` (`1/1`) | `0` |
| `Housewarming` | 1 | 1 | `1.00` (`1/1`) | `1.00` (`1/1`) | `0` |
| `Baby Shower` | 1 | 1 | `1.00` (`1/1`) | `1.00` (`1/1`) | `0` |
| `Engagement` | 1 | 1 | `1.00` (`1/1`) | `1.00` (`1/1`) | `0` |
| `Corporate Gifting` | 7 | 7 | `1.00` (`5/5`) | `1.00` (`7/7`) | `0` |
| `Anniversary` | 8 | 8 | `1.00` (`5/5`) | `1.00` (`8/8`) | `0` |
| `Valentine's Day` | 12 | 12 | `1.00` (`5/5`) | `1.00` (`12/12`) | `0` |

### Corporate Gifting Audit & Fix Impact
- **Before fix:** `Corporate Gifting` returned `10` items (`Precision@5 = 0.80`, `4/5`) because `Rosegold watch` (`cml0kxb0e0020mw017ux99ryo`, description `"Watch(wrist)"`) ranked `#5`, alongside `Vintage Watch` and `Metallic Gold Watch` (`"Watch(wall & wrist)"`), due to shop-name leakage (`-Gifftery Corporate Gifts`) in `slug`.
- **After fix:** Matching `title` without `slug` shop suffixes, deduplicating `description`/`shortDescription` in `is_noisy_or_near_empty_text`, and expanding `Corporate Gifting` description patterns (`employee well-being`, `helping employees`, `in the office`) removed all 3 placeholder watches while retaining all 7 genuine corporate items (`Precision@5 = 1.00`, `5/5`; `Precision@7 = 1.00`, `7/7`).

### Negative, Isolation & Eligibility Checks (Measured)
- **Cross-occasion isolation:** `0` overlaps between `Diwali` vs `Wedding`, `Diwali` vs `Holi`, `Diwali` vs `Christmas`, `Valentine's Day` vs `Diwali`, and `Wedding` vs festival hampers (`Diwali`, `Holi`, `Christmas`).
- **Unsupported & unrelated queries:** `Graduation`, `Thanksgiving`, `Halloween`, `Car Repair`, `laptop charger`, `running shoes`, `coffee maker`, `xyz123`, and blank (`"   "`) all return `supported=False`, `total_results=0`, `results=[]` (`100%` rejection).
- **Ineligible product gating:** `0` inactive/unapproved products (`DRAFT` / `REVIEW_REQUIRED`) appeared in any recommendation response (including `Premium Fresh Flower Bouquet – Rose & Peony 50ml Eau de Parfum`, which is `DRAFT` despite mentioning `anniversaries` and `romantic evenings`). Synthetic tests also confirm `deletedAt != None` and `stock <= 0` items are excluded.

*Measurement Limitation: These metrics are measured on the `110`-product snapshot in `products.json` using our manually audited ground-truth set. They do not represent an independent external human-annotated benchmark and should not be extrapolated as universal recall across unseen catalogs.*

## 3. Manual Inspection Notes & Trade-Offs

- **Precision over Result Count:** `Birthday` returns `1` item (`Flower`) and `Housewarming` / `Baby Shower` / `Engagement` return `1` item each because no other active catalog records contain explicit or unambiguous evidence for those occasions.
- **Manual Review Queue (`78` items):** Items with gibberish or near-empty descriptions (`"gcdyuvdcbdjhbc"`, `"deepesh created"`, `"Watch(wall & wrist)"`, `"Watch(wrist)"`), generic gifting accessories (`Gift Wrapping`, `Digital Gift Cards`), or ambiguous `"festive occasions"` / `"special occasions"` phrasing (`Tulips`, `Gold Choker Necklave`, `Kashmiri Suits`, `Ready to wear Sarees`) are flagged `manual_review: true` rather than guessed into specific occasions.
- **Residual Weak-Signal Observation:** Within `Valentine's Day` (`12` items), `Luxury Chocolates` (`cml1ylzk2001rma01028g7yiz`) is in `Romantic Gifts & Hampers` and shares the Petal & Oak `shortDescription` (`"wrapped in romance"`), and `Cherry Blossom Candle` (`cml2022uc005vma01uzrw7xwh`) mentions `"serenely romantic"` in its description; both are retained as plausible romantic items rather than hard-excluded.
- **Boilerplate & Substring Traps Mitigated:**
  - Stripped shared category `shortDescription` preambles so `Housewarming Gifts` and `Baby Shower & Newborn Gifts` do not inherit `Birthday`, `Anniversary`, or `Wedding`.
  - Excluded `slug` shop-name suffixes from `explicit_title` matching so `Gifftery Corporate Gifts` watches without product evidence do not inherit `Corporate Gifting`.
  - Enforced `\bholi\b` word boundaries so `"holiday season"` on Christmas hampers never matches `Holi`.
  - Excluded `"employee engagement"` from `Engagement` and generic `"what they love"` / `"love for music"` from `Valentine's Day`.

## 4. Comparison: Gated TF-IDF vs. Dense Semantic Embeddings

| Dimension | Gated Rules + TF-IDF (Implemented) | Pure Dense Semantic Embeddings (e.g., `sentence-transformers`) |
|---|---|---|
| **Cross-festival isolation** | Strict (`0` cross-festival leakage) | Prone to leakage (`Diwali`, `Holi`, `Christmas` share `"festive"`, `"hamper"`, `"celebration"` embedding neighborhoods) |
| **Explainability** | Deterministic `matching_evidence` per result | Opaque cosine similarity scalar |
| **Noisy/gibberish text** | Explicitly gated to `manual_review` | Produces arbitrary non-zero similarity scores |
| **Startup & latency** | Fast, zero external model download, deterministic | Requires model weights + heavier inference |

For a precision-first occasion catalog, **explicit occasion gating before TF-IDF ranking** is the safer, more auditable architecture. Semantic embeddings can be layered later *inside* the post-gating ranking step (Stage 4) for larger catalogs without sacrificing cross-occasion isolation.
