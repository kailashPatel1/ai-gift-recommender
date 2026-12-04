import type { RecommendationItem, SortOption } from "../types/api";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPriceInr(price: number | null): string {
  if (price === null || Number.isNaN(price)) {
    return "Price on request";
  }
  return inrFormatter.format(Math.round(price));
}

export function sortRecommendations(
  items: RecommendationItem[],
  sortBy: SortOption
): RecommendationItem[] {
  if (sortBy === "best_match") {
    return items;
  }

  return [...items].sort((a, b) => {
    const aPrice = a.price;
    const bPrice = b.price;
    if (aPrice === null && bPrice === null) return 0;
    if (aPrice === null) return 1;
    if (bPrice === null) return -1;
    return sortBy === "price_asc" ? aPrice - bPrice : bPrice - aPrice;
  });
}

export function formatCustomerEvidence(rawEvidence: string[]): string[] {
  const friendly: string[] = [];

  for (const entry of rawEvidence) {
    // Hide internal TF-IDF similarity metrics from customer UI
    if (/^TF-IDF\b/i.test(entry)) {
      continue;
    }

    const titleMatch = entry.match(/^Explicit '([^']+)' in title(?:\/slug)?$/i);
    if (titleMatch) {
      friendly.push(`${titleMatch[1]} mentioned in product title`);
      continue;
    }

    const descMatch = entry.match(/^Explicit '([^']+)' in product description$/i);
    if (descMatch) {
      friendly.push(`${descMatch[1]} mentioned in description`);
      continue;
    }

    const domainMatch = entry.match(/^Strong domain evidence \(([^)]+)\) in (.+)$/i);
    if (domainMatch) {
      friendly.push(`Matches ${domainMatch[2].toLowerCase()}`);
      continue;
    }

    friendly.push(entry);
  }

  return Array.from(new Set(friendly)).slice(0, 2);
}
