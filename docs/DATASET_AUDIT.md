# Dataset Audit: `products.json`

## 1. Overview
- **Source file:** `products.json` (copied unmodified to `data/products.json`)
- **Top-level structure:** JSON array of **110** product records.
- **Field count:** 32 keys present across all 110 records (`100%` key coverage, though several fields contain `None`, empty lists, placeholder strings, or gibberish).

## 2. Schema Mapping to Assignment Specification

The assignment PDF specifies logical fields (`product_id`, `vendor_id`, `vendor_category`, `vendor_category_desc`, `title`, `description`, `files`), whereas `products.json` uses the platform's camelCase database export schema. `vendor_category_desc` is **not present** in `products.json`.

| Target Normalized Field | Primary `products.json` Field | Fallback Aliases Supported | Notes |
|---|---|---|---|
| `product_id` | `id` | `product_id`, `productId` | CUID string (`110/110` populated) |
| `vendor_id` | `shopId` | `vendor_id`, `vendorId` | CUID string (`110/110` populated across 14 shops) |
| `vendor_category` | `categoryId` | `vendor_category` | CUID string (`110/110` populated across 20 category IDs) |
| `category` | Derived from `categoryId`, `name`, `slug`, `brand`, `description` | `vendor_category_desc` | `vendor_category_desc` is absent; mapped deterministically via `categoryId` taxonomy |
| `title` | `name` | `title` | Product title (`110/110` populated) |
| `description` | `description` + `shortDescription` | — | Combined cleanly with boilerplate & gibberish detection |
| `image_url` / `files` | `mainImage` | `files` | S3 URL string (`110/110` populated); wrapped into `files: [mainImage]` |
| `price` | `price` | — | String decimal in source (e.g., `"1999"`, `"2499.01"`); parsed to `float` |
| `stock` | `stock` | — | Integer (`15` to `1979`, all `> 0` in current snapshot) |
| `status` / `isApproved` / `deletedAt` | `status`, `isApproved`, `deletedAt` | — | Used for strict eligibility gating |

## 3. Eligibility & Catalog Health Breakdown

Out of **110** total records:
- **Eligible for active recommendation (`104` records):**
  - `status == "ACTIVE"` (`104`)
  - `isApproved == True` (`104`)
  - `deletedAt is None` (`110`)
  - `stock > 0` (`110`)
- **Excluded / Ineligible (`6` records):**
  - `status == "REVIEW_REQUIRED"` and `isApproved == False` (`4` records):
    - `cmmertyb80001v8m8kl9qc977` (`Dark Chocolate`, brand `KA`)
    - `cmmkj7nx9001gqk016c1f6zza` (`Chocolate`, brand `DRchoco`)
    - `cmmkk9q1k0007s201pyd2xwfb` (`Chocolate`, brand `chocolate `)
    - `cmkza61ob0051ns01g5cmzox3` (`Milk chocolate`, brand `KA`)
  - `status == "DRAFT"` and `isApproved == False` (`2` records):
    - `cmm1welo2001ns0012jpknfwr` (`Black T Shirt`, brand `BlissCloth`)
    - `cmm39yjan0001v83cei2iir99` (`Premium Fresh Flower Bouquet – Rose & Peony 50ml Eau de Parfum`, brand `Bloom Essence`)

## 4. Data Quality Issues & False-Positive Traps Discovered

1. **Gibberish / Placeholder / Near-Empty Descriptions (`12` `manual_review` items):**
   - `cmkz8m2lc002ens01sagxf4aa` (`rose`): `shortDescription` and `description` are both `"gcdyuvdcbdjhbc"`.
   - `cmlhz2lfz000tpe01f78qs0zb` (`PRINT`) and `cmljfnh1i002zr101o4cw1laz` (`BIKE AND CAR PRINTED`): both have `"this group is created by Deepesh for clothes"`.
   - `cmlm19lbt000aoi01a7ek3tnr` (`for jewellery`): `"deepesh created"`.
   - `cmkza1g82004jns01pdnf1irc` (`Dark chocolate`) & `cmkza3zx5004sns0124g7gwss` (`White chocolates`): `"Chocolates"`.
   - `cmkzas2z0006hns01wrdkdhmr` (`Black Watch`): `"wrist watch"` / `"wrist watch description"`.
   - `cmmkj7nx9001gqk016c1f6zza` (`Chocolate`, `REVIEW_REQUIRED`): `"good quality"` / `"good quailty"`.
   - `cmmkk9q1k0007s201pyd2xwfb` (`Chocolate`, `REVIEW_REQUIRED`): `"Buy your favorite chocolate"` / `"new chocolate"`.
   - `cml0ku816001rmw015908bil4` (`Vintage Watch`), `cml0kxb0e0020mw017ux99ryo` (`Rosegold watch`), `cml0l17250028mw01p4yguaxv` (`Metallic Gold Watch`): `"Watch(wall & wrist)"` / `"Watch(wrist)"` (identical `shortDescription` and `description`, 2–3 words).
2. **Shop-Name Leakage in `slug` (Corporate Gifting Watches Trap):**
   - `products.json` appends `-{ShopName}` to product `slug`s (e.g., `vintage-watch-Gifftery Corporate Gifts`).
   - Previously, matching explicit occasion patterns against `slug` caused `Vintage Watch`, `Rosegold watch`, and `Metallic Gold Watch` to be falsely tagged `Corporate Gifting` (`0.98` confidence) despite having only `"Watch(wall & wrist)"` / `"Watch(wrist)"` descriptions and zero corporate gifting evidence.
   - **Fix applied:** `classify_product_occasions` now matches `explicit_title` patterns against `title` only (not `slug`), and `is_noisy_or_near_empty_text` deduplicates identical `description`/`shortDescription` via `combine_descriptions` and flags `<= 3` alpha-word descriptions.
3. **Shared Boilerplate `shortDescription` Trap:**
   - `Joy of Giving` Personal Celebrations items (`Engagement Gift`, `Housewarming Gifts`, `Baby Shower & Newborn Gifts`) all share the identical `shortDescription`:
     > `"Personal Celebrations honor life’s most cherished moments—birthdays, anniversaries, engagements, weddings, and milestones that deserve to be remembered..."`
   - Naive keyword matching on `shortDescription` would falsely tag `Housewarming Gifts` and `Baby Shower & Newborn Gifts` for `Birthday`, `Anniversary`, and `Wedding`. Our preprocessing strips shared category boilerplate before classification.
   - Similarly, `The Jewel Room` earrings (`Gold Drop Earrings`, `Silver Oxidized Earings`, `Rosegold Studs Earrings`) share `"Ideal for festive occasions, parties, and celebrations."` in `shortDescription`, whereas `Rosegold Studs Earrings`'s own `description` specifies `"designed for everyday comfort and timeless, minimal style"`.
4. **Substring Collision Trap (`"holi"` vs `"holiday"`):**
   - `Christmas Dry fruits hampers` and `Christmas Luxury Gift Hampers` contain `"holiday season"` and `"holiday packaging"` in their descriptions. Naive substring matching for `"holi"` would cause a severe cross-festival false positive. Word-boundary matching (`\bholi\b`) is enforced.
5. **Generic Gifting & Promo Language:**
   - Many products contain words like `"gift"`, `"gifting"`, `"celebration"`, `"party"`, `"special"`, `"elegant"`, `"love"`, or `"beautiful"` (e.g., `Gift Wrapping`, `Digital Gift Cards`, `Open-Value Gift Cards` saying `"select exactly what they love"`, `Drums & percussion sets` saying `"a love for music"`). These never trigger occasion matches on their own.
6. **Misspellings & Minor Typos in Source Data:**
   - `"Gretting cards"` (`cml24k7im00drma01dhef25nv`), `"Gold Choker Necklave"`, `"Silver Layered Nacklace"`, `"Silver Oxidized Earings"`, `"Straigh fit Kurtis"`. Character n-grams in TF-IDF and clean normalization help handle query/catalog variations without sacrificing precision.

## 5. Manual Review Audit (`78` of `110` Products)

After removing the 3 false-positive Corporate Gifting watches, **78** out of **110** records are flagged `manual_review: true` (`32` records tagged with >= 1 occasion):
- `no_clear_occasion_evidence` (**60**): Everyday apparel, kids' toys/crafts, eco-friendly home goods, organic wellness/bath, generic gift wrapping/cards, everyday jewelry, everyday fragrances, and 2 ineligible chocolates. None contain unambiguous evidence for any of the 11 supported occasions.
- `gibberish_or_placeholder_description` (**12**): The 9 original noisy/placeholder records plus the 3 `Watch(wall & wrist)` / `Watch(wrist)` records.
- `ambiguous_generic_occasion_language` (**6**): Items using generic `"special occasions"`, `"festive looks"`, `"festive occasions"`, or `"seasonal"` phrasing without naming a specific occasion.

**Conclusion:** The high `manual_review` rate is caused by **insufficient occasion-specific evidence in `products.json`**, not overly conservative classification logic. None of the 78 manual-review items can be confidently auto-classified without fabricating unsupported occasion labels.

## 5. Derived Category Taxonomy (`categoryId` -> Human-Readable Category)

| `categoryId` | Count | Derived Category | Primary Brands |
|---|---|---|---|
| `cml0g6qev0007sc01d1wj96mo` | 13 | `Apparel & Ethnic Wear` | Threads 'n' Thoughts, DIKSHA DESIGN AND PRINT |
| `cml0uasxm003eo201thwvbg5l` | 12 | `Fragrances & Aromatic Candles` | Veloria, Bloom Essence |
| `cml0g5j3g0002sc01qobq1n72` | 11 | `Corporate Gifts & Accessories` | Gifftery, BlissCloth |
| `cml0olc910039pw01177zda8g` | 11 | `Jewelry & Fashion Accessories` | The Jewel Room, deepchand jwellers. |
| `cmkz57wza0012ns0162oh4obo` | 6 | `Chocolates & Confectionery` | KA, DRchoco, chocolate |
| `cmkz54pbm000vns019mokm8dp` | 6 | `Fresh Flowers & Bouquets` | KA |
| `cml256swj00elma01jdp2zgfb` | 6 | `Festive & Luxury Gift Hampers` | Joy of Giving |
| `cml0ug1d6003to201xuwjkmcn` | 5 | `Gift Wrapping & Stationery` | The Gift Atelier |
| `cml1xsl8p000ald01fjlwo2lo` | 5 | `Romantic Gifts & Hampers` | Petal & Oak |
| `cml0r659g008tpw018zqjkdkb` | 4 | `Eco-Friendly Home & Decor` | The Calm Planet |
| `cml0tctfc002xo201hpycr57n` | 4 | `Kids Musical Toys` | Giggle and Grow |
| `cml0ue769003no201f7vi986z` | 4 | `Gift Cards` | The Gift Atelier |
| `cmkz592k20018ns012ju457bg` | 3 | `Wrist Watches` | KA |
| `cml0qw58i008jpw01p5a85pr7` | 3 | `Recycled & Upcycled Gifts` | The Calm Planet |
| `cml0r4bxr008opw01aktfdvmx` | 3 | `Organic Wellness & Bath` | The Calm Planet |
| `cml0u88h80038o201hhcw0q2k` | 3 | `Kids Arts & Crafts` | Giggle and Grow |
| `cml0u5vji0032o201xpg166lu` | 3 | `Soft Toys & Plushies` | Giggle and Grow |
| `cml1y3ir8000hma01zboy5gts` | 3 | `Couple & Long-Distance Gifts` | Petal & Oak |
| `cml258vol00eqma01a56hvc3y` | 3 | `Personal Celebration Gifts` | Joy of Giving |
| `cml1xxy3k000gld01lmldeic1` | 2 | `Personalized Romantic Keepsakes` | Petal & Oak |
