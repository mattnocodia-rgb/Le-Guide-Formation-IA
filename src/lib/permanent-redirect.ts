/**
 * Articles merged into another one (plan of 07/12/2026): the old address answers with a 301 to the
 * article that took over its content. Unpublish the old article in Airtable at the same time.
 */
const MERGED: Record<string, string> = {
  "/contrat-freelance-product-builder": "/product-builder-freelance",
  "/metiers-que-ia-ne-remplacera-pas": "/metiers-ia-sans-coder",
  "/acquisition-closing-startup": "/prospection-commerciale-ia",
};

/** Resolve retired public URLs and trailing slashes before SSR, preserving the query string. */
export function permanentRedirectLocation(url: URL): string | null {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/boutique") return `/realisations${url.search}`;
  if (MERGED[path]) return `${MERGED[path]}${url.search}`;
  return path !== url.pathname ? path + url.search : null;
}
