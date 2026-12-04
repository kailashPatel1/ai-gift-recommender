import type { OccasionInfo, RecommendationResponse, SortOption } from "../types/api";
import { sortRecommendations } from "../utils/format";
import { GiftIllustration } from "../components/GiftIllustration";
import { ProductCard } from "../components/ProductCard";
import { ProductCardSkeleton } from "../components/ProductCardSkeleton";

interface ResultsSectionProps {
  activeQuery: string;
  recommendationData: RecommendationResponse | null;
  searchLoading: boolean;
  searchError: string | null;
  metaError: string | null;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  occasions: OccasionInfo[];
  onSelectOccasion: (occasion: string) => void;
  onRetrySearch: () => void;
  onRetryMeta: () => void;
}

function getResponsiveGridClass(count: number): string {
  if (count === 1) {
    return "mx-auto grid max-w-md grid-cols-1 gap-6";
  }
  if (count === 2) {
    return "mx-auto grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2";
  }
  return "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";
}

export function ResultsSection({
  activeQuery,
  recommendationData,
  searchLoading,
  searchError,
  metaError,
  sortBy,
  onSortChange,
  occasions,
  onSelectOccasion,
  onRetrySearch,
  onRetryMeta,
}: ResultsSectionProps) {
  if (metaError && !recommendationData && !searchLoading && !searchError) {
    return (
      <section className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="rounded-2xl border border-[#EAE0D8] bg-white p-8 text-center shadow-sm dark:border-[#362D33] dark:bg-[#231E22]">
          <p className="font-serif text-xl font-semibold text-[#1F1A1C] dark:text-[#F6EFEA]">
            Catalog temporarily unavailable
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6E6267] dark:text-[#B8AAB0]">
            {metaError}
          </p>
          <button
            type="button"
            onClick={onRetryMeta}
            className="mt-5 inline-flex cursor-pointer items-center rounded-xl bg-[#6B1D3B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#54152E] dark:bg-[#9B3258] dark:hover:bg-[#B23E68]"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  // Initial state before any search has been triggered
  if (!activeQuery && !searchLoading && !recommendationData && !searchError) {
    return null;
  }

  const displayOccasion =
    recommendationData?.normalized_occasion || activeQuery || "your occasion";

  const sortedItems = recommendationData
    ? sortRecommendations(recommendationData.results, sortBy)
    : [];

  const isEmpty =
    !searchLoading &&
    !searchError &&
    recommendationData !== null &&
    (recommendationData.total_results === 0 || !recommendationData.supported);

  return (
    <section
      id="results-section"
      className="mx-auto max-w-[1360px] scroll-mt-20 px-5 py-10 sm:px-8 sm:py-14 lg:px-12"
      aria-live="polite"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-5 border-b border-[#E8DCD3] pb-6 dark:border-[#30282D] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#6B1D3B] uppercase dark:text-[#E07A9B]">
            AI Recommendations
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#1F1A1C] dark:text-[#F6EFEA] sm:text-3xl">
            Recommended gifts for{" "}
            <span className="italic text-[#6B1D3B] dark:text-[#E07A9B]">
              {displayOccasion}
            </span>
          </h2>
          <p className="mt-1.5 text-sm text-[#6E6267] dark:text-[#B8AAB0]">
            Curated product recommendations matched to your occasion
          </p>
        </div>

        {/* Result Count & Sort Controls */}
        {!searchLoading &&
          !searchError &&
          recommendationData &&
          recommendationData.total_results > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full border border-[#EAE0D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F1A1C] shadow-2xs dark:border-[#362D33] dark:bg-[#231E22] dark:text-[#F6EFEA]">
                {recommendationData.total_results}{" "}
                {recommendationData.total_results === 1 ? "result" : "results"}
              </span>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-select"
                  className="text-xs font-medium text-[#6E6267] dark:text-[#B8AAB0]"
                >
                  Sort:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  className="cursor-pointer rounded-xl border border-[#EAE0D8] bg-white px-3 py-1.5 text-xs font-medium text-[#1F1A1C] shadow-2xs transition-colors focus:border-[#6B1D3B] focus:outline-none dark:border-[#362D33] dark:bg-[#231E22] dark:text-[#F6EFEA] dark:focus:border-[#E07A9B] sm:text-sm"
                >
                  <option value="best_match">Best match</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          )}
      </div>

      {/* Loading Skeletons */}
      {searchLoading && (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      )}

      {/* Error State */}
      {!searchLoading && searchError && (
        <div className="mt-8 rounded-2xl border border-[#EAE0D8] bg-white p-8 text-center shadow-sm dark:border-[#362D33] dark:bg-[#231E22] sm:p-10">
          <GiftIllustration className="mx-auto h-14 w-14 opacity-85" />
          <h3 className="mt-4 font-serif text-xl font-semibold text-[#1F1A1C] dark:text-[#F6EFEA]">
            We couldn&apos;t load recommendations
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6E6267] dark:text-[#B8AAB0]">
            {searchError}
          </p>
          <button
            type="button"
            onClick={onRetrySearch}
            className="mt-5 inline-flex cursor-pointer items-center rounded-xl bg-[#6B1D3B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#54152E] dark:bg-[#9B3258] dark:hover:bg-[#B23E68]"
          >
            Retry search
          </button>
        </div>
      )}

      {/* Empty / Unsupported State */}
      {isEmpty && (
        <div className="animate-fade-up mt-8 rounded-2xl border border-[#EAE0D8] bg-white p-8 text-center shadow-sm dark:border-[#362D33] dark:bg-[#231E22] sm:p-12">
          <GiftIllustration
            className="mx-auto h-16 w-16"
            label="No matching gifts illustration"
          />
          <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1F1A1C] dark:text-[#F6EFEA]">
            No curated matches found
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#6E6267] dark:text-[#B8AAB0]">
            {recommendationData?.message ||
              "We only recommend gifts with verified occasion evidence. Try one of our supported occasions below."}
          </p>

          {occasions.length > 0 && (
            <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
              {occasions.map((item) => (
                <button
                  key={item.occasion}
                  type="button"
                  onClick={() => onSelectOccasion(item.occasion)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE0D8] bg-[#FAF5F0] px-3.5 py-1.5 text-xs font-medium text-[#1F1A1C] transition-colors hover:border-[#6B1D3B]/50 hover:bg-[#F4EAE3] dark:border-[#3A3036] dark:bg-[#1B171A] dark:text-[#EDE4E8] dark:hover:border-[#E07A9B]/55 dark:hover:bg-[#2D252A]"
                >
                  <span>{item.occasion}</span>
                  <span className="text-[#6E6267] dark:text-[#B8AAB0]">
                    ({item.eligible_product_count})
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Adaptive Ranked Product Grid (centered for 1 or 2 items, 3-col for 3+) */}
      {!searchLoading && !searchError && sortedItems.length > 0 && (
        <div className={`mt-8 ${getResponsiveGridClass(sortedItems.length)}`}>
          {sortedItems.map((item, idx) => (
            <ProductCard
              key={item.product_id}
              item={item}
              index={idx}
              occasion={displayOccasion}
            />
          ))}
        </div>
      )}
    </section>
  );
}
