export interface OccasionInfo {
  occasion: string;
  eligible_product_count: number;
}

export interface OccasionsResponse {
  supported_occasions: OccasionInfo[];
}

export interface CatalogStatsResponse {
  total_products: number;
  eligible_products: number;
  ineligible_products: number;
  manual_review_products: number;
  noisy_description_products: number;
  categories_count: number;
  occasion_counts: Record<string, number>;
}

export interface RecommendationItem {
  product_id: string;
  title: string;
  category: string;
  description_snippet: string;
  image_url: string | null;
  price: number | null;
  relevance_score: number;
  matching_evidence: string[];
}

export interface RecommendationResponse {
  occasion: string;
  normalized_occasion: string | null;
  supported: boolean;
  total_results: number;
  results: RecommendationItem[];
  message: string | null;
}

export type SortOption = "best_match" | "price_asc" | "price_desc";
