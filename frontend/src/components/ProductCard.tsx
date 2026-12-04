import { useEffect, useState } from "react";
import type { RecommendationItem } from "../types/api";
import { formatCustomerEvidence, formatPriceInr } from "../utils/format";
import { getLocalFallbackImage } from "../utils/productImages";
import { GiftIllustration } from "./GiftIllustration";

interface ProductCardProps {
  item: RecommendationItem;
  index: number;
  occasion?: string;
}

type ImageStatus = "loading" | "loaded" | "error";

// Session-level cache so known 404/broken URLs are not repeatedly retried.
const failedImageUrls = new Set<string>();

export function ProductCard({ item, index, occasion }: ProductCardProps) {
  const getInitialStatus = (url: string | null): ImageStatus => {
    if (!url || failedImageUrls.has(url)) {
      return "error";
    }
    return "loading";
  };

  const [imageStatus, setImageStatus] = useState<ImageStatus>(() =>
    getInitialStatus(item.image_url)
  );
  const [localFallbackError, setLocalFallbackError] = useState(false);

  const localFallbackUrl = getLocalFallbackImage(item, index, occasion);

  useEffect(() => {
    setImageStatus(getInitialStatus(item.image_url));
    setLocalFallbackError(false);
  }, [item.image_url, localFallbackUrl]);

  const customerEvidence = formatCustomerEvidence(item.matching_evidence);

  const handleImageError = () => {
    if (item.image_url) {
      failedImageUrls.add(item.image_url);
    }
    setImageStatus("error");
  };

  return (
    <article
      className="animate-fade-up group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EAE0D8] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6C3B8] hover:shadow-xl dark:border-[#362D33] dark:bg-[#231E22] dark:shadow-black/30 dark:hover:border-[#594752] dark:hover:shadow-black/50"
      style={{ animationDelay: `${Math.min(index * 45, 320)}ms` }}
    >
      {/* 4:3 Editorial Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#EAE0D8]/70 bg-[#F6F1EC] transition-colors dark:border-[#362D33] dark:bg-[#1B171A]">
        {imageStatus === "loading" && (
          <div className="skeleton-shimmer absolute inset-0" aria-hidden="true" />
        )}

        {item.image_url && imageStatus !== "error" ? (
          <img
            src={item.image_url}
            alt={item.title}
            loading="lazy"
            onLoad={() => setImageStatus("loaded")}
            onError={handleImageError}
            className={`h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-105 ${
              imageStatus === "loaded" ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : localFallbackUrl && !localFallbackError ? (
          <img
            src={localFallbackUrl}
            alt={item.title}
            loading="lazy"
            onError={() => setLocalFallbackError(true)}
            className="h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#F6F1EC] px-4 text-center transition-colors dark:bg-[#1B171A]">
            <GiftIllustration
              className="h-20 w-20 transition-transform duration-300 group-hover:scale-105"
              category={item.category}
              title={item.title}
              label={`${item.title} editorial illustration`}
            />
            <span className="inline-flex items-center rounded-full border border-[#E8DCD3] bg-white/85 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-[#6E6267] dark:border-[#3A3036] dark:bg-[#231E22] dark:text-[#B8AAB0]">
              Product image unavailable
            </span>
          </div>
        )}

        {/* Category Pill Overlay (bottom-left) */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <span className="inline-flex max-w-[82%] truncate rounded-full border border-[#EAE0D8]/90 bg-white/95 px-3 py-1 text-[11px] font-medium text-[#1F1A1C] shadow-xs backdrop-blur-xs dark:border-[#3A3036] dark:bg-[#231E22]/95 dark:text-[#F6EFEA]">
            {item.category}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#6B1D3B] uppercase dark:text-[#E07A9B]">
          Joy of Giving
        </p>

        <h3 className="mt-1.5 font-serif text-lg leading-snug font-semibold text-[#1F1A1C] line-clamp-2 dark:text-[#F6EFEA]">
          {item.title}
        </h3>

        {item.description_snippet && (
          <p className="mt-2 text-sm leading-relaxed text-[#6E6267] line-clamp-3 dark:text-[#B8AAB0]">
            {item.description_snippet}
          </p>
        )}

        {customerEvidence.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {customerEvidence.map((ev, evIdx) => (
              <span
                key={`${item.product_id}-ev-${evIdx}`}
                className="inline-flex items-center rounded-full border border-[#EAE0D8]/90 bg-[#FAF5F0] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6267] dark:border-[#3A3036] dark:bg-[#1B171A] dark:text-[#C5B8BE]"
              >
                {ev}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto border-t border-[#EAE0D8]/70 pt-4 mt-4 dark:border-[#362D33]">
          <span className="font-serif text-xl font-semibold text-[#1F1A1C] dark:text-[#F6EFEA]">
            {formatPriceInr(item.price)}
          </span>
        </div>
      </div>
    </article>
  );
}
