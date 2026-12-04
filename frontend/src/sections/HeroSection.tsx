import type { FormEvent, ReactNode } from "react";
import type { OccasionInfo } from "../types/api";

interface HeroSectionProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: (query: string) => void;
  occasions: OccasionInfo[];
  selectedOccasion: string | null;
  metaLoading: boolean;
  searchLoading: boolean;
}

function getOccasionIcon(occasion: string): ReactNode {
  const key = occasion.toLowerCase();
  const baseProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-3.5 w-3.5 shrink-0",
    "aria-hidden": true as const,
  };

  if (key.includes("valentine") || key.includes("anniversary")) {
    return (
      <svg {...baseProps}>
        <path d="M12 20.5s-7-4.5-9-8.5C1.5 9 3.5 5.5 7 5.5c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.5 0 5.5 3.5 4 6.5-2 4-9 8.5-9 8.5Z" />
      </svg>
    );
  }
  if (key.includes("birthday")) {
    return (
      <svg {...baseProps}>
        <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
        <path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" />
        <path d="M2 21h20" />
        <path d="M12 7v4" />
        <path d="M12 3.5c.8 1 1.2 1.8.8 2.6-.4.7-1.2.7-1.6 0-.4-.8 0-1.6.8-2.6Z" />
      </svg>
    );
  }
  if (key.includes("wedding") || key.includes("engagement")) {
    return (
      <svg {...baseProps}>
        <circle cx="9.5" cy="14" r="5" />
        <circle cx="15" cy="14" r="5" />
        <path d="M12 4l1.5 2.2L12 8.4l-1.5-2.2L12 4Z" />
      </svg>
    );
  }
  if (key.includes("diwali")) {
    return (
      <svg {...baseProps}>
        <path d="M12 3c1.5 2 2 3.5 1 5-.6.9-1.4.9-2 0-1-1.5-.5-3 1-5Z" />
        <path d="M4 13c0 4.4 3.6 7 8 7s8-2.6 8-7H4Z" />
      </svg>
    );
  }
  if (key.includes("holi")) {
    return (
      <svg {...baseProps}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      </svg>
    );
  }
  if (key.includes("christmas")) {
    return (
      <svg {...baseProps}>
        <path d="M12 3l5 7h-3l4 6H6l4-6H7l5-7Z" />
        <path d="M12 16v5" />
      </svg>
    );
  }
  if (key.includes("housewarming")) {
    return (
      <svg {...baseProps}>
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
        <path d="M10 20v-5h4v5" />
      </svg>
    );
  }
  if (key.includes("baby")) {
    return (
      <svg {...baseProps}>
        <path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.3l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L12 3Z" />
      </svg>
    );
  }
  if (key.includes("corporate")) {
    return (
      <svg {...baseProps}>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    );
  }

  return (
    <svg {...baseProps}>
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M12 8v12M3 12h18" />
      <path d="M12 8c-2 0-3.5-1-3.5-2.5S10 3.5 12 6c2-2.5 3.5-2 3.5-.5S14 8 12 8Z" />
    </svg>
  );
}

export function HeroSection({
  query,
  onQueryChange,
  onSearch,
  occasions,
  selectedOccasion,
  metaLoading,
  searchLoading,
}: HeroSectionProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim() || searchLoading) {
      return;
    }
    onSearch(query);
  };

  return (
    <section id="top" className="relative px-5 pt-6 pb-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1360px] rounded-[28px] border border-[#E8DCD3] bg-[#F4EAE3] px-6 py-10 transition-colors duration-200 dark:border-[#362D33] dark:bg-[#1B171A] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          {/* Left Column: Editorial Headline, Pill Search, Popular Occasions */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6B1D3B] uppercase dark:text-[#E07A9B]">
              — The Art of Thoughtful Gifting
            </p>

            <h1 className="mt-4 font-serif text-3xl leading-[1.12] font-semibold tracking-tight text-[#1F1A1C] dark:text-[#F6EFEA] sm:text-5xl lg:text-[3.25rem]">
              The Right Gift for Every{" "}
              <span className="font-medium italic text-[#6B1D3B] dark:text-[#E07A9B]">
                Occasion
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6E6267] dark:text-[#C5B8BE] sm:text-lg">
              Discover thoughtful and relevant gift suggestions from our curated
              collection.
            </p>

            {/* Pill-Shaped Search Bar with Integrated Action Button */}
            <form
              onSubmit={handleSubmit}
              role="search"
              aria-label="Search occasions"
              className="mt-7 max-w-2xl"
            >
              <label htmlFor="occasion-search-input" className="sr-only">
                Enter an occasion
              </label>

              <div className="flex flex-col gap-2.5 rounded-3xl border border-[#EAE0D8] bg-white p-2 shadow-[0_14px_36px_rgba(31,26,28,0.07)] transition-colors duration-200 focus-within:border-[#6B1D3B] focus-within:ring-2 focus-within:ring-[#6B1D3B]/15 dark:border-[#3A3036] dark:bg-[#231E22] dark:shadow-[0_18px_40px_rgba(0,0,0,0.5)] dark:focus-within:border-[#E07A9B] dark:focus-within:ring-[#E07A9B]/20 sm:flex-row sm:items-center sm:rounded-full">
                <div className="flex flex-1 items-center gap-3 pl-3.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4.5 w-4.5 shrink-0 text-[#6E6267] dark:text-[#B8AAB0]"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    id="occasion-search-input"
                    type="text"
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    placeholder="Enter an occasion (e.g., Birthday, Wedding, Diwali)"
                    autoComplete="off"
                    className="h-11 w-full bg-transparent pr-2 text-sm text-[#1F1A1C] placeholder-[#6E6267]/80 focus:outline-none dark:text-[#F6EFEA] dark:placeholder-[#9C8D94] sm:text-base"
                  />
                </div>

                <button
                  type="submit"
                  disabled={searchLoading || !query.trim()}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#6B1D3B] px-6 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#54152E] focus:ring-2 focus:ring-[#6B1D3B]/40 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-55 dark:bg-[#9B3258] dark:hover:bg-[#B23E68] dark:focus:ring-[#E07A9B]/45 dark:focus:ring-offset-[#231E22] sm:px-7"
                >
                  <span>{searchLoading ? "Searching..." : "Find Gifts"}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>

            {/* Popular Occasions Chips */}
            <div className="mt-6">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6E6267] uppercase dark:text-[#B8AAB0]">
                Popular Occasions:
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {metaLoading ? (
                  <div className="flex flex-wrap gap-2" aria-label="Loading occasions">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <span
                        key={idx}
                        className="skeleton-shimmer inline-block h-8 w-24 rounded-full"
                      />
                    ))}
                  </div>
                ) : (
                  occasions.map((item) => {
                    const isSelected =
                      selectedOccasion?.toLowerCase() === item.occasion.toLowerCase();
                    return (
                      <button
                        key={item.occasion}
                        type="button"
                        disabled={searchLoading}
                        onClick={() => {
                          onQueryChange(item.occasion);
                          onSearch(item.occasion);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 focus:ring-2 focus:ring-[#6B1D3B]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-[#E07A9B]/35 ${
                          isSelected
                            ? "border-[#6B1D3B] bg-[#6B1D3B] text-white shadow-xs dark:border-[#B23E68] dark:bg-[#9B3258]"
                            : "border-[#EAE0D8] bg-white/90 text-[#1F1A1C] hover:border-[#6B1D3B]/45 hover:bg-[#FAF5F0] dark:border-[#3A3036] dark:bg-[#231E22] dark:text-[#EDE4E8] dark:hover:border-[#E07A9B]/55 dark:hover:bg-[#2D252A]"
                        }`}
                      >
                        {getOccasionIcon(item.occasion)}
                        <span>{item.occasion}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-[#FAF5F0] text-[#6E6267] dark:bg-[#1B171A] dark:text-[#C5B8BE]"
                          }`}
                        >
                          {item.eligible_product_count}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Gift-Box & Botanical Visual */}
          <div className="hidden justify-center lg:flex" aria-hidden="true">
            <div className="relative flex w-full max-w-[420px] items-center justify-center rounded-[24px] border border-[#EAE0D8] bg-[#FAF5F0] p-8 shadow-[0_18px_45px_rgba(31,26,28,0.06)] transition-colors duration-200 dark:border-[#362D33] dark:bg-[#231E22] dark:shadow-[0_20px_48px_rgba(0,0,0,0.45)]">
              <svg
                viewBox="0 0 360 300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-auto w-full max-w-[330px]"
              >
                {/* Soft Champagne & Blush Backdrop Halo */}
                <circle
                  cx="180"
                  cy="154"
                  r="112"
                  className="fill-[#F4EAE3] dark:fill-[#1B171A]"
                />
                <circle
                  cx="180"
                  cy="154"
                  r="98"
                  stroke="#B08D57"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                  strokeDasharray="4 5"
                />

                {/* Left Botanical Sprig */}
                <path
                  d="M95 215C75 186 74 148 92 114"
                  stroke="#B08D57"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M84 185C67 179 58 166 60 152C74 156 83 169 84 185Z"
                  fill="#B08D57"
                  fillOpacity="0.22"
                  stroke="#B08D57"
                  strokeWidth="1.4"
                />
                <path
                  d="M84 150C98 140 105 126 101 112C88 117 81 132 84 150Z"
                  fill="#B08D57"
                  fillOpacity="0.18"
                  stroke="#B08D57"
                  strokeWidth="1.4"
                />

                {/* Right Botanical Sprig */}
                <path
                  d="M266 215C285 184 284 146 265 112"
                  className="stroke-[#6B1D3B] dark:stroke-[#E07A9B]"
                  strokeOpacity="0.72"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M276 184C293 177 301 164 298 150C284 155 276 168 276 184Z"
                  className="fill-[#6B1D3B]/15 stroke-[#6B1D3B] dark:fill-[#E07A9B]/20 dark:stroke-[#E07A9B]"
                  strokeWidth="1.4"
                />
                <path
                  d="M274 148C260 138 253 124 257 110C270 115 277 130 274 148Z"
                  className="fill-[#6B1D3B]/12 stroke-[#6B1D3B] dark:fill-[#E07A9B]/16 dark:stroke-[#E07A9B]"
                  strokeWidth="1.4"
                />

                {/* Editorial Gift Box Base */}
                <rect
                  x="114"
                  y="142"
                  width="132"
                  height="92"
                  rx="12"
                  className="fill-white stroke-[#6B1D3B] dark:fill-[#1B171A] dark:stroke-[#E07A9B]"
                  strokeWidth="2"
                />

                {/* Gift Box Lid */}
                <rect
                  x="104"
                  y="116"
                  width="152"
                  height="30"
                  rx="8"
                  className="fill-[#F4EAE3] stroke-[#6B1D3B] dark:fill-[#2D252A] dark:stroke-[#E07A9B]"
                  strokeWidth="2"
                />

                {/* Vertical Ribbon */}
                <rect
                  x="170"
                  y="116"
                  width="20"
                  height="118"
                  className="fill-[#6B1D3B] dark:fill-[#9B3258]"
                />

                {/* Horizontal Ribbon Accent */}
                <rect
                  x="114"
                  y="180"
                  width="132"
                  height="14"
                  fill="#B08D57"
                  fillOpacity="0.28"
                />

                {/* Bow Loops */}
                <path
                  d="M180 116C160 116 142 103 145 89C148 76 166 82 180 105C194 82 212 76 215 89C218 103 200 116 180 116Z"
                  className="fill-[#6B1D3B]/15 stroke-[#6B1D3B] dark:fill-[#E07A9B]/20 dark:stroke-[#E07A9B]"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle
                  cx="180"
                  cy="112"
                  r="6"
                  fill="#B08D57"
                />

                {/* Sparkle Accents */}
                <path
                  d="M276 62L279 71L288 74L279 77L276 86L273 77L264 74L273 71L276 62Z"
                  fill="#B08D57"
                  fillOpacity="0.75"
                />
                <path
                  d="M84 74L86.2 80.8L93 83L86.2 85.2L84 92L81.8 85.2L75 83L81.8 80.8L84 74Z"
                  className="fill-[#6B1D3B] dark:fill-[#E07A9B]"
                  fillOpacity="0.65"
                />
                <circle cx="122" cy="68" r="3" fill="#B08D57" fillOpacity="0.65" />
                <circle
                  cx="238"
                  cy="248"
                  r="2.5"
                  className="fill-[#6B1D3B] dark:fill-[#E07A9B]"
                  fillOpacity="0.45"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
