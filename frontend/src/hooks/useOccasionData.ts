import { useCallback, useEffect, useRef, useState } from "react";
import {
  ApiError,
  fetchCatalogStats,
  fetchRecommendations,
  fetchSupportedOccasions,
} from "../services/api";
import type {
  CatalogStatsResponse,
  OccasionInfo,
  RecommendationResponse,
} from "../types/api";

interface UseOccasionDataResult {
  occasions: OccasionInfo[];
  catalogStats: CatalogStatsResponse | null;
  metaLoading: boolean;
  metaError: string | null;
  retryMeta: () => void;
  recommendationData: RecommendationResponse | null;
  searchLoading: boolean;
  searchError: string | null;
  activeQuery: string;
  searchOccasion: (query: string) => Promise<void>;
  retrySearch: () => void;
}

export function useOccasionData(): UseOccasionDataResult {
  const [occasions, setOccasions] = useState<OccasionInfo[]>([]);
  const [catalogStats, setCatalogStats] = useState<CatalogStatsResponse | null>(null);
  const [metaLoading, setMetaLoading] = useState<boolean>(true);
  const [metaError, setMetaError] = useState<string | null>(null);

  const [recommendationData, setRecommendationData] =
    useState<RecommendationResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeQuery, setActiveQuery] = useState<string>("");

  const searchAbortRef = useRef<AbortController | null>(null);
  const lastSearchedQueryRef = useRef<string>("");
  const initialPreloadDoneRef = useRef<boolean>(false);

  const loadMetadata = useCallback(async () => {
    setMetaLoading(true);
    setMetaError(null);
    const controller = new AbortController();
    try {
      const [occRes, statsRes] = await Promise.all([
        fetchSupportedOccasions(controller.signal),
        fetchCatalogStats(controller.signal),
      ]);
      setOccasions(occRes.supported_occasions);
      setCatalogStats(statsRes);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to load occasion catalog metadata.";
      setMetaError(message);
    } finally {
      setMetaLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMetadata();
  }, [loadMetadata]);

  const searchOccasion = useCallback(async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      return;
    }

    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }

    const controller = new AbortController();
    searchAbortRef.current = controller;
    lastSearchedQueryRef.current = trimmed;

    setActiveQuery(trimmed);
    setSearchLoading(true);
    setSearchError(null);

    try {
      const data = await fetchRecommendations(trimmed, 12, controller.signal);
      setRecommendationData(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      const message =
        err instanceof ApiError
          ? err.message
          : "Something went wrong while fetching recommendations.";
      setSearchError(message);
      setRecommendationData(null);
    } finally {
      if (searchAbortRef.current === controller) {
        setSearchLoading(false);
      }
    }
  }, []);

  const retrySearch = useCallback(() => {
    if (lastSearchedQueryRef.current) {
      void searchOccasion(lastSearchedQueryRef.current);
    }
  }, [searchOccasion]);

  // Preload a featured occasion on initial mount without auto-scrolling.
  useEffect(() => {
    if (initialPreloadDoneRef.current) {
      return;
    }
    initialPreloadDoneRef.current = true;
    void searchOccasion("Valentine's Day");
  }, [searchOccasion]);

  return {
    occasions,
    catalogStats,
    metaLoading,
    metaError,
    retryMeta: () => void loadMetadata(),
    recommendationData,
    searchLoading,
    searchError,
    activeQuery,
    searchOccasion,
    retrySearch,
  };
}
