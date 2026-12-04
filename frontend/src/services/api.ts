import type {
  CatalogStatsResponse,
  OccasionsResponse,
  RecommendationResponse,
} from "../types/api";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      "Unable to reach the OccasionAI recommendation service. Please verify the backend is running.",
      0
    );
  }

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string | Array<{ msg?: string }> };
      if (typeof body.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        detail = body.detail[0].msg;
      }
    } catch {
      // Keep default status error message
    }
    throw new ApiError(detail, response.status);
  }

  return (await response.json()) as T;
}

export function fetchSupportedOccasions(signal?: AbortSignal): Promise<OccasionsResponse> {
  return fetchJson<OccasionsResponse>("/api/occasions", signal);
}

export function fetchCatalogStats(signal?: AbortSignal): Promise<CatalogStatsResponse> {
  return fetchJson<CatalogStatsResponse>("/api/catalog/stats", signal);
}

export function fetchRecommendations(
  occasion: string,
  limit = 12,
  signal?: AbortSignal
): Promise<RecommendationResponse> {
  const params = new URLSearchParams({
    occasion: occasion.trim(),
    limit: String(limit),
  });
  return fetchJson<RecommendationResponse>(`/api/recommendations?${params.toString()}`, signal);
}
