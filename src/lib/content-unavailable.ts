import { renderUnavailablePage } from "./error-page";

/**
 * Requests whose articles could not be read (Airtable down or rate-limited, no copy in memory).
 * airtable.server.ts marks them; server.ts then answers 503 (« come back later ») instead of the
 * router's plain 500. Never a 404: search engines would drop a page that still exists.
 */
const requests = new WeakSet<Request>();

export function markContentUnavailable(request: Request) {
  requests.add(request);
}

export const CONTENT_RETRY_AFTER_S = 30;

/** Turns a failed response into a 503 when its request was marked; anything else is untouched. */
export function asUnavailable(request: Request, response: Response): Response {
  if (response.status < 500 || !requests.has(request)) return response;
  const headers = new Headers(response.headers);
  headers.set("retry-after", String(CONTENT_RETRY_AFTER_S));
  headers.set("cache-control", "no-store");
  const init = { status: 503, statusText: "Service Unavailable", headers };
  // Server-function answers (navigation inside the site) keep their body: the router reads it.
  if (!(headers.get("content-type") ?? "").includes("text/html")) {
    return new Response(response.body, init);
  }
  // The router's error page is titled « Page introuvable »: replace it.
  void response.body?.cancel().catch(() => {});
  headers.delete("content-length");
  return new Response(renderUnavailablePage(), init);
}
