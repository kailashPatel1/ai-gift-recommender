import type { CatalogStatsResponse } from "../types/api";

interface TrustAndFooterProps {
  catalogStats: CatalogStatsResponse | null;
}

const VALUE_PILLARS = [
  {
    key: "quick",
    title: "Quick & Simple",
    description: "Enter an occasion and get ideas instantly",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" />
      </svg>
    ),
  },
  {
    key: "curated",
    title: "Curated Collection",
    description: "Thoughtfully selected gifts",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect x="3" y="8" width="18" height="12" rx="2" />
        <path d="M12 8v12M3 12h18" />
        <path d="M12 8c-2 0-3.5-1-3.5-2.5S10 3.5 12 6c2-2.5 3.5-2 3.5-.5S14 8 12 8Z" />
      </svg>
    ),
  },
  {
    key: "relevant",
    title: "Relevant Results",
    description: "Suggestions that match your occasion",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12.5 2.5 2.5 4.5-5" />
      </svg>
    ),
  },
];

export function TrustAndFooter({ catalogStats }: TrustAndFooterProps) {
  return (
    <>
      {/* Three-Column Feature Strip */}
      <section className="border-t border-[#E8DCD3] bg-[#F4EAE3]/55 transition-colors duration-200 dark:border-[#30282D] dark:bg-[#1B171A]/75">
        <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {VALUE_PILLARS.map((pillar) => (
              <div key={pillar.key} className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#EAE0D8] bg-white text-[#6B1D3B] shadow-2xs dark:border-[#362D33] dark:bg-[#231E22] dark:text-[#E07A9B]">
                  {pillar.icon}
                </span>
                <div className="space-y-1">
                  <h3 className="font-serif text-lg font-semibold text-[#1F1A1C] dark:text-[#F6EFEA]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6E6267] dark:text-[#B8AAB0]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Minimal Editorial Footer */}
      <footer className="border-t border-[#E8DCD3] bg-[#FAF5F0] transition-colors duration-200 dark:border-[#30282D] dark:bg-[#121012]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3 px-5 py-8 text-center sm:flex-row sm:px-8 sm:text-left lg:px-12">
          <p className="text-xs font-medium text-[#6E6267] dark:text-[#B8AAB0]">
            © 2026 OccasionAI · Curated Gifting Catalog
            {catalogStats !== null && (
              <span className="text-[#6E6267]/80 dark:text-[#9C8D94]">
                {" "}
                · {catalogStats.eligible_products} active items across{" "}
                {catalogStats.categories_count} categories
              </span>
            )}
          </p>
          <p className="font-serif text-sm italic text-[#6B1D3B] dark:text-[#E07A9B]">
            Thoughtful gifts, effortlessly matched.
          </p>
        </div>
      </footer>
    </>
  );
}
