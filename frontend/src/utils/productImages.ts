import type { RecommendationItem } from "../types/api";

const CORPORATE_IMAGES = [
  "/image/corporate.jpg",
  "/image/corporate1.jpg",
  "/image/corporate2.jpg",
] as const;

const DIWALI_IMAGES = [
  "/image/diwali1.jpg",
  "/image/diwali2.jpg",
] as const;

const ANNIVERSARY_IMAGES = [
  "/image/happy_anniversary1.jpg",
  "/image/happy_anniversary2.jpg",
  "/image/happy_anniversary3.jpg",
] as const;

const VALENTINE_IMAGES = [
  "/image/velentine_day1.jpg",
  "/image/velentine_day2.jpg",
  "/image/velentine_day3.jpg",
  "/image/velentine_day4.jpg",
] as const;

function pickVariant(variants: readonly string[], index: number): string {
  const safeIndex = Math.abs(index) % variants.length;
  return variants[safeIndex];
}

/**
 * Selects a matching local photograph from `frontend/public/image/` when
 * `item.image_url` is missing or fails to load, returning `null` if no
 * genuinely relevant local asset exists for the item.
 */
export function getLocalFallbackImage(
  item: RecommendationItem,
  index: number,
  activeOccasion?: string
): string | null {
  const title = item.title.toLowerCase();
  const category = item.category.toLowerCase();
  const occ = (activeOccasion || "").toLowerCase();
  const evidence = item.matching_evidence.join(" ").toLowerCase();
  const occasionContext = `${occ} ${evidence}`;

  // 1. Specific occasion-tagged products & direct occasion matches
  if (
    title.includes("baby shower") ||
    title.includes("newborn") ||
    occasionContext.includes("baby shower")
  ) {
    return "/image/baby_shower.jpg";
  }

  if (
    title.includes("christmas") ||
    title.includes("xmas") ||
    occasionContext.includes("christmas")
  ) {
    return "/image/christmas.png";
  }

  if (
    title.includes("diwali") ||
    title.includes("deepavali") ||
    occasionContext.includes("diwali")
  ) {
    return pickVariant(DIWALI_IMAGES, index);
  }

  if (title.includes("holi") || occasionContext.includes("holi")) {
    return "/image/holi1.jpg";
  }

  if (
    title.includes("housewarming") ||
    occasionContext.includes("housewarming")
  ) {
    return "/image/housewarming.jpg";
  }

  if (
    category.includes("corporate") ||
    title.includes("corporate") ||
    title.includes("executive pen") ||
    title.includes("fountain pen") ||
    title.includes("rollerball pen") ||
    title.includes("metal pen") ||
    title.includes("office wear") ||
    occasionContext.includes("corporate")
  ) {
    return pickVariant(CORPORATE_IMAGES, index);
  }

  // 2. Floral & Rose items (checked before generic wedding/valentine so flowers get floral/wedding mix)
  const isFloral =
    category.includes("flower") ||
    category.includes("bouquet") ||
    title.includes("flower") ||
    title.includes("rose") ||
    title.includes("bouquet") ||
    title.includes("tulip") ||
    title.includes("lilies") ||
    title.includes("marigold");

  if (isFloral && !title.includes("rosegold") && !title.includes("rose gold")) {
    if (occasionContext.includes("birthday") || title.includes("birthday")) {
      return "/image/rose_birthday_bloom.jpg";
    }
    if (occasionContext.includes("wedding")) {
      return index % 2 === 0 ? "/image/engagement.jpg" : "/image/rose_bouquet.png";
    }
    if (occasionContext.includes("anniversary")) {
      return pickVariant(ANNIVERSARY_IMAGES, index);
    }
    return "/image/rose_bouquet.png";
  }

  // 3. Engagement & Wedding
  if (
    title.includes("engagement") ||
    title.includes("wedding") ||
    occasionContext.includes("engagement") ||
    occasionContext.includes("wedding")
  ) {
    return "/image/engagement.jpg";
  }

  // 4. Birthday
  if (occasionContext.includes("birthday") || title.includes("birthday")) {
    return "/image/rose_birthday_bloom.jpg";
  }

  // 5. Anniversary
  if (
    title.includes("anniversary") ||
    occasionContext.includes("anniversary")
  ) {
    return pickVariant(ANNIVERSARY_IMAGES, index);
  }

  // 6. Valentine's Day & Romantic / Couple items
  if (
    title.includes("valentine") ||
    occasionContext.includes("valentine") ||
    category.includes("romantic") ||
    category.includes("couple")
  ) {
    return pickVariant(VALENTINE_IMAGES, index);
  }

  // No genuinely matching local asset — keep SVG fallback + unavailable pill
  return null;
}
