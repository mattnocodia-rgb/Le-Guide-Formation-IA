/**
 * Articles merged into another one (plan of 07/12/2026): the old address answers with a 301 to the
 * article that took over its content. Unpublish the old article in Airtable at the same time.
 */
const MERGED: Record<string, string> = {
  "/contrat-freelance-product-builder": "/product-builder-freelance",
  "/metiers-que-ia-ne-remplacera-pas": "/metiers-ia-sans-coder",
  "/acquisition-closing-startup": "/prospection-commerciale-ia",
};

/**
 * Service pages moved to optimatt.fr, the services site (plan of 07/12/2026, launched 08/12):
 * 301 to the same page there. The simulator, the skill and the tutorial stay on this site.
 */
export const OPTIMATT_URL = "https://optimatt.fr";
const MOVED_TO_OPTIMATT: Record<string, string> = {
  "/automatisation": `${OPTIMATT_URL}/automatisation`,
  "/creation-site-web": `${OPTIMATT_URL}/creation-site-web`,
  "/audit-seo": `${OPTIMATT_URL}/audit-seo`,
};

/** Resolve retired public URLs and trailing slashes before SSR, preserving the query string. */
export function permanentRedirectLocation(url: URL): string | null {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/boutique") return `/realisations${url.search}`;
  if (MERGED[path]) return `${MERGED[path]}${url.search}`;
  if (MOVED_TO_OPTIMATT[path]) return `${MOVED_TO_OPTIMATT[path]}${url.search}`;
  return path !== url.pathname ? path + url.search : null;
}
