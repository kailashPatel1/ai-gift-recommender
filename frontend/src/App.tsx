import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { useOccasionData } from "./hooks/useOccasionData";
import { useTheme } from "./hooks/useTheme";
import { HeroSection } from "./sections/HeroSection";
import { ResultsSection } from "./sections/ResultsSection";
import { TrustAndFooter } from "./sections/TrustAndFooter";
import type { SortOption } from "./types/api";

export function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    occasions,
    catalogStats,
    metaLoading,
    metaError,
    retryMeta,
    recommendationData,
    searchLoading,
    searchError,
    activeQuery,
    searchOccasion,
    retrySearch,
  } = useOccasionData();

  const [inputQuery, setInputQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("best_match");

  const handleSearch = (queryToRun: string) => {
    setSortBy("best_match");
    void searchOccasion(queryToRun);
    window.setTimeout(() => {
      document
        .getElementById("results-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleSelectOccasionFromEmpty = (occasion: string) => {
    setInputQuery(occasion);
    handleSearch(occasion);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF5F0] text-[#1F1A1C] transition-colors duration-200 dark:bg-[#121012] dark:text-[#F6EFEA]">
      <Navbar
        catalogStats={catalogStats}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1">
        <HeroSection
          query={inputQuery}
          onQueryChange={setInputQuery}
          onSearch={handleSearch}
          occasions={occasions}
          selectedOccasion={
            recommendationData?.normalized_occasion || (activeQuery || null)
          }
          metaLoading={metaLoading}
          searchLoading={searchLoading}
        />

        <ResultsSection
          activeQuery={activeQuery}
          recommendationData={recommendationData}
          searchLoading={searchLoading}
          searchError={searchError}
          metaError={metaError}
          sortBy={sortBy}
          onSortChange={setSortBy}
          occasions={occasions}
          onSelectOccasion={handleSelectOccasionFromEmpty}
          onRetrySearch={retrySearch}
          onRetryMeta={retryMeta}
        />
      </main>

      <TrustAndFooter catalogStats={catalogStats} />
    </div>
  );
}

export default App;
