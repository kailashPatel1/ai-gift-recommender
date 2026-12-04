"""Application configuration and constants for OccasionAI."""

from __future__ import annotations

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

RAW_PRODUCTS_PATH = DATA_DIR / "products.json"
FALLBACK_RAW_PRODUCTS_PATH = BASE_DIR / "products.json"
ENRICHED_PRODUCTS_PATH = DATA_DIR / "enriched_products.json"

DEFAULT_TOP_K = 10
MAX_TOP_K = 50
MIN_RELEVANCE_SCORE = 0.15

# Shared boilerplate snippets discovered during dataset audit.
# These must not be used as item-specific occasion evidence.
SHARED_BOILERPLATE_SNIPPETS: tuple[str, ...] = (
    "Personal Celebrations honor life",
    "Bold designs crafted to elevate your outfit instantly. Ideal for festive occasions, parties, and celebrations.",
    "Our Gift Accessories are designed to elevate every gift with thoughtful detail and refined style.",
    "Our Gift Cards are the perfect expression of thoughtful giving",
    "Our Aromatic Candles are crafted to transform spaces into moments of calm and romance.",
)

# Deterministic category taxonomy derived from `categoryId` in products.json.
# `vendor_category_desc` is absent in the raw catalog, so this mapping provides
# clean, factual category names without fabricating unsupported claims.
CATEGORY_ID_MAP: dict[str, str] = {
    "cml0g6qev0007sc01d1wj96mo": "Apparel & Ethnic Wear",
    "cml0uasxm003eo201thwvbg5l": "Fragrances & Aromatic Candles",
    "cml0g5j3g0002sc01qobq1n72": "Corporate Gifts & Accessories",
    "cml0olc910039pw01177zda8g": "Jewelry & Fashion Accessories",
    "cmkz57wza0012ns0162oh4obo": "Chocolates & Confectionery",
    "cmkz54pbm000vns019mokm8dp": "Fresh Flowers & Bouquets",
    "cml256swj00elma01jdp2zgfb": "Festive & Luxury Gift Hampers",
    "cml0ug1d6003to201xuwjkmcn": "Gift Wrapping & Stationery",
    "cml1xsl8p000ald01fjlwo2lo": "Romantic Gifts & Hampers",
    "cml0r659g008tpw018zqjkdkb": "Eco-Friendly Home & Decor",
    "cml0tctfc002xo201hpycr57n": "Kids Musical Toys",
    "cml0ue769003no201f7vi986z": "Gift Cards",
    "cmkz592k20018ns012ju457bg": "Wrist Watches",
    "cml0qw58i008jpw01p5a85pr7": "Recycled & Upcycled Gifts",
    "cml0r4bxr008opw01aktfdvmx": "Organic Wellness & Bath",
    "cml0u88h80038o201hhcw0q2k": "Kids Arts & Crafts",
    "cml0u5vji0032o201xpg166lu": "Soft Toys & Plushies",
    "cml1y3ir8000hma01zboy5gts": "Couple & Long-Distance Gifts",
    "cml258vol00eqma01a56hvc3y": "Personal Celebration Gifts",
    "cml1xxy3k000gld01lmldeic1": "Personalized Romantic Keepsakes",
}

SUPPORTED_OCCASIONS: tuple[str, ...] = (
    "Diwali",
    "Holi",
    "Christmas",
    "Wedding",
    "Birthday",
    "Anniversary",
    "Valentine's Day",
    "Housewarming",
    "Baby Shower",
    "Engagement",
    "Corporate Gifting",
)

# Canonical occasion aliases -> canonical occasion name
OCCASION_ALIASES: dict[str, str] = {
    "diwali": "Diwali",
    "deepavali": "Diwali",
    "diwali festival": "Diwali",
    "holi": "Holi",
    "holi festival": "Holi",
    "festival of colors": "Holi",
    "christmas": "Christmas",
    "xmas": "Christmas",
    "christmas day": "Christmas",
    "wedding": "Wedding",
    "weddings": "Wedding",
    "marriage": "Wedding",
    "bridal": "Wedding",
    "birthday": "Birthday",
    "birthdays": "Birthday",
    "bday": "Birthday",
    "anniversary": "Anniversary",
    "anniversaries": "Anniversary",
    "wedding anniversary": "Anniversary",
    "valentine": "Valentine's Day",
    "valentines": "Valentine's Day",
    "valentine day": "Valentine's Day",
    "valentines day": "Valentine's Day",
    "valentine's day": "Valentine's Day",
    "housewarming": "Housewarming",
    "house warming": "Housewarming",
    "new home": "Housewarming",
    "griha pravesh": "Housewarming",
    "baby shower": "Baby Shower",
    "newborn": "Baby Shower",
    "babyshower": "Baby Shower",
    "engagement": "Engagement",
    "corporate": "Corporate Gifting",
    "corporate gift": "Corporate Gifting",
    "corporate gifts": "Corporate Gifting",
    "corporate gifting": "Corporate Gifting",
    "office gifting": "Corporate Gifting",
}
