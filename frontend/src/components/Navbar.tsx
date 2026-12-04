import type { Theme } from "../hooks/useTheme";
import type { CatalogStatsResponse } from "../types/api";

interface NavbarProps {
  catalogStats: CatalogStatsResponse | null;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({ catalogStats, theme, onToggleTheme }: NavbarProps) {
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-30 border-b border-[#E8DCD3]/80 bg-[#FAF5F0]/90 backdrop-blur-md transition-colors duration-200 dark:border-[#30282D] dark:bg-[#121012]/90">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-5 py-3.5 sm:px-8 lg:px-12">
        <a
          href="#top"
          className="group flex items-center gap-2.5 focus:outline-none sm:gap-3"
          aria-label="OccasionAI home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6B1D3B] font-serif text-lg font-semibold italic text-white shadow-sm transition-all duration-200 group-hover:scale-105 group-hover:bg-[#54152E] dark:bg-[#9B3258] dark:group-hover:bg-[#B23E68]">
            O
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-[#1F1A1C] transition-colors dark:text-[#F6EFEA] sm:text-2xl">
            occasionai<span className="text-[#6B1D3B] dark:text-[#E07A9B]">.</span>
          </span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[#E8DCD3] bg-white/85 px-3.5 py-1.5 text-xs font-medium text-[#6E6267] shadow-2xs transition-colors dark:border-[#362D33] dark:bg-[#231E22] dark:text-[#C5B8BE] sm:flex">
            <span
              className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400"
              aria-hidden="true"
            />
            <span>Curated for your moments</span>
            {catalogStats !== null && (
              <>
                <span className="text-[#D6C3B8] dark:text-[#4A3E45]" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold text-[#1F1A1C] dark:text-[#F6EFEA]">
                  {catalogStats.eligible_products} curated picks
                </span>
              </>
            )}
          </div>

          {catalogStats !== null && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DCD3] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1F1A1C] dark:border-[#362D33] dark:bg-[#231E22] dark:text-[#F6EFEA] sm:hidden">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                aria-hidden="true"
              />
              {catalogStats.eligible_products} picks
            </span>
          )}

          {/* Accessible Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E8DCD3] bg-white text-[#1F1A1C] shadow-2xs transition-all duration-200 hover:border-[#6B1D3B]/45 hover:bg-[#F4EAE3] focus:ring-2 focus:ring-[#6B1D3B]/35 focus:outline-none dark:border-[#362D33] dark:bg-[#231E22] dark:text-[#F6EFEA] dark:hover:border-[#E07A9B]/50 dark:hover:bg-[#2E272C] dark:focus:ring-[#E07A9B]/40"
          >
            {isDark ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-amber-300 transition-transform duration-300"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-[#6B1D3B] transition-transform duration-300"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
