/**
 * API base URL for browser requests.
 * Defaults to same-origin `/api` (proxied to Django via next.config rewrites — no CORS).
 * Set NEXT_PUBLIC_API_URL=http://127.0.0.1:8000 to call Django directly instead.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL;

  if (configured !== undefined && configured !== "") {
    return configured.replace(/\/$/, "");
  }

  if (typeof window !== "undefined") {
    return "";
  }

  return "http://127.0.0.1:8000";
}
