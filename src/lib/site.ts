// Client-safe site constants and helpers (no secrets here).
export const SITE_URL = "https://formation-ia.optimatt.fr";
export const SITE_NAME = "Le Guide Formation IA";
export const SITE_PROMISE = "Se former à l'IA, sans se tromper de voie";
export const SITE_DESCRIPTION =
  "Métiers, outils, financement CPF : les guides d'un commercial et product builder certifié, ingénieur BTP de formation, pour choisir sa formation à l'IA et au no-code.";
/**
 * Guides linked from the home page in the « Les guides essentiels » section, in this order:
 * the pillar guide of each rubrique, plus the author's review of the École Cube bootcamp
 * (plan of 07/12/2026). Unpublished slugs are skipped.
 */
export const KEY_GUIDE_SLUGS = [
  "devenir-product-builder",
  "bootcamp-product-builder-retour-experience",
  "claude-code-sans-savoir-coder",
  "agents-ia-definition-exemples",
  "prospection-commerciale-ia",
  "formation-ia-cpf-2026",
] as const;

/** Article opened by the "Lire le guide de départ" button on the home page. */
export const START_GUIDE_SLUG = "devenir-product-builder";

export const CONTACT_EMAIL = "contact@optimatt.fr";

/** Choices of the contact form (« Besoin »). `label` must match the Airtable single-select option. */
export const CONTACT_NEEDS = [
  { id: "accompagnement", label: "Savoir par où commencer avec l'IA" },
  { id: "audit", label: "Audit SEO de mon site" },
  { id: "redaction", label: "Rédaction d'articles" },
  { id: "automatisation", label: "Automatisation" },
  { id: "site", label: "Création de site web" },
  { id: "autre", label: "Autre" },
] as const;
export type ContactNeedId = (typeof CONTACT_NEEDS)[number]["id"];

/** Public name of the SEO / AEO / GEO skill, worded for non-specialists: it mainly writes blog articles. */
export const SKILL_NAME = "Rédiger des articles pour être référencé sur Google et ChatGPT";

export const LINKEDIN_URL = "https://www.linkedin.com/in/matthieuaudineau/";
/**
 * IndexNow key (public by design): served as /<key>.txt so Bing and the other engines can check it.
 */
export const INDEXNOW_KEY = "8419d695fed04a5b559c6e45d1de56d0";

/**
 * Last real content change of the pages that are not articles, for the sitemap <lastmod>.
 * Update the date when a page's content changes (not for style or code-only edits).
 */
export const STATIC_PAGES_UPDATED: Record<string, string> = {
  // Service pages (audit SEO, automatisation, site web, simulateur, skill, tuto shorts) are noindex
  // since 07/12/2026 and left out of the sitemap, until they move to their own site.
  "/a-propos": "2026-11-28",
  "/contact": "2026-11-09",
  "/realisations": "2026-11-28",
};

export const YOUTUBE_URL = "https://www.youtube.com/@LeGuideFormationIA";

/**
 * The five rubriques, each the entry point to an École Cube programme (plan of 07/12/2026).
 * `legacyName` is the option still used by the « Catégorie » field in Airtable: articles are matched
 * on it until the Airtable options are renamed, so renaming here never orphans an article.
 */
export const CATEGORIES = [
  {
    name: "Devenir product builder",
    legacyName: "Métier & reconversion",
    short: "Product builder",
    slug: "metier-reconversion",
    color: "#E2583E",
    cube: "Formation Product Builder No-Code & IA · titre RNCP niveau 6",
    description: "Le métier, la formation certifiante, la reconversion et le freelance.",
    metaDescription:
      "Product builder : ce que fait le métier, ce qu'il rapporte, les formations RNCP pour y accéder et le parcours d'un certifié de l'École Cube.",
  },
  {
    name: "Outils no-code et IA",
    legacyName: "Outils & vibe coding",
    short: "Outils",
    slug: "outils-vibe-coding",
    color: "#1E3A5F",
    cube: "Formations outils et Développement d'applications IA",
    description:
      "Airtable, Make, n8n, Lovable, Claude Code : lesquels apprendre, et dans quel ordre.",
    metaDescription:
      "Airtable, Make, n8n, Bubble, Lovable, Claude Code : à quoi sert chaque outil no-code et IA, lequel apprendre en premier et comment s'y former.",
  },
  {
    name: "IA et automatisation en entreprise",
    legacyName: "IA en entreprise",
    short: "IA en entreprise",
    slug: "ia-en-entreprise",
    color: "#2E7D5B",
    cube: "IA générative, Automatisations & agents IA, Gestion de projet IA",
    description: "Agents IA, audit, AI Act, formation des équipes.",
    metaDescription:
      "Agents IA, automatisations, audit, AI Act, formation des équipes : comment une entreprise tire vraiment profit de l'IA en 2026, chiffres sourcés.",
  },
  {
    name: "Growth marketing avec l'IA",
    legacyName: "Growth & marketing",
    short: "Growth",
    slug: "growth-marketing",
    color: "#D99A1C",
    cube: "Formation Growth Marketer IA · titre RNCP niveau 6",
    description: "Positionnement, LinkedIn, prospection, visibilité dans Google et les IA.",
    metaDescription:
      "Positionnement, LinkedIn, prospection, visibilité dans Google et les IA : le growth marketing avec l'IA, par un commercial devenu product builder.",
  },
  {
    name: "Financer sa formation IA",
    legacyName: "Financement",
    short: "Financement",
    slug: "financement",
    color: "#8A5A9E",
    cube: "CPF, France Travail, employeur, alternance",
    description: "CPF, France Travail, alternance : ce qui a changé en 2026.",
    metaDescription:
      "CPF, France Travail, employeur, alternance : comment financer une formation IA en 2026, les règles qui ont changé et combien il reste à payer.",
  },
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Categories shown in the top navigation: all five, by their short name. */
export const NAV_CATEGORIES = CATEGORIES;

/** Matches the current name or the Airtable option still in use (`legacyName`). */
export function categoryByName(name: string | undefined | null): Category | undefined {
  return CATEGORIES.find((c) => c.name === name || c.legacyName === name);
}
export function categoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function absUrl(path: string) {
  return `${SITE_URL}${path === "/" ? "/" : path}`;
}

export function ogImageFor(categorySlug?: string | null) {
  return `${SITE_URL}/og/${categorySlug ?? "default"}.png`;
}

export function formatDateFr(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(d);
}

/** Month and year for handwritten notes, e.g. "nov. 2025". */
export function formatDateShort(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(d);
}

/** Small, deterministic tilt so cards look hand-placed without changing between renders. */
export function tiltFor(index: number) {
  const tilts = ["-0.8deg", "0.7deg", "-0.4deg", "0.9deg", "-0.6deg", "0.5deg"];
  return tilts[index % tilts.length] ?? "0deg";
}

/** Brand name of the domain (optimatt.fr), kept as an alternate name of the site. */
export const BRAND_NAME = "Optimatt";
export const AUTHOR_NAME = "Matthieu Audineau";
/** Square author photo served from /public, used by the byline, /a-propos and structured data. */
export const AUTHOR_PHOTO_PATH = "/photo-auteur.jpg";
/** Small WebP copies for display (the 800 px JPEG stays for structured data). */
export const AUTHOR_PHOTO_80 = "/photo-auteur-80.webp";
export const AUTHOR_PHOTO_224 = "/photo-auteur-224.webp";
export const AUTHOR_PHOTO_224_AVIF = "/photo-auteur-224.avif";
/** Full-size (800 px) modern copies of the JPEG, served through <picture>. */
export const AUTHOR_PHOTO_WEBP = "/photo-auteur.webp";
export const AUTHOR_PHOTO_AVIF = "/photo-auteur.avif";
/**
 * Silent 6 s loop of the same photo (breathing, blink, glance, smile), 600 px square, shown in the
 * home hero once the page is hydrated, unless the visitor prefers reduced motion. WebM first (92 KB),
 * MP4 fallback for Safari.
 */
export const AUTHOR_LOOP_WEBM = "/video/hero-boucle.webm";
export const AUTHOR_LOOP_MP4 = "/video/hero-boucle.mp4";

/** Stable identifiers that tie the structured-data entities together across every page. */
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/a-propos#auteur`;

/** Profiles that identify the author elsewhere. */
export const AUTHOR_SAME_AS = [LINKEDIN_URL];

export const ORGANIZATION_LD = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: BRAND_NAME,
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/apple-touch-icon.png`,
    width: 180,
    height: 180,
  },
  founder: { "@id": PERSON_ID },
  sameAs: [YOUTUBE_URL],
};

export const WEBSITE_LD = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  alternateName: BRAND_NAME,
  url: SITE_URL,
  inLanguage: "fr-FR",
  description: SITE_DESCRIPTION,
  publisher: { "@id": ORGANIZATION_ID },
};

/** Author as structured data, with a stable @id so every page points to the same person. */
export function authorLd() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: AUTHOR_NAME,
    givenName: "Matthieu",
    familyName: "Audineau",
    url: `${SITE_URL}/a-propos`,
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}${AUTHOR_PHOTO_PATH}`,
      width: 800,
      height: 800,
    },
    sameAs: AUTHOR_SAME_AS,
    jobTitle: "Product Builder No-Code & IA",
    homeLocation: { "@type": "Place", name: "Nantes" },
    knowsAbout: [
      "No-code",
      "Automatisation",
      "Make",
      "n8n",
      "Airtable",
      "IA générative",
      "Product management",
      "BIM",
      "BTP",
    ],
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      name: "Titre RNCP niveau 6 — Product Builder No-Code",
      recognizedBy: { "@type": "Organization", name: "École Cube" },
    },
  };
}

/** Short author reference for Article/FAQ nodes: keeps the name inline, points to the full node by @id. */
export const AUTHOR_REF = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: AUTHOR_NAME,
  url: `${SITE_URL}/a-propos`,
};

/** The shared entities (site, organization, author) to append to a page's @graph. */
export function siteEntitiesLd() {
  return [WEBSITE_LD, ORGANIZATION_LD, authorLd()];
}

export function pageHead(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  /** Keeps the page reachable but out of search engines (service pages, plan of 07/12/2026). */
  noindex?: boolean;
}) {
  const url = absUrl(opts.path);
  const image = opts.image ?? ogImageFor();
  return {
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "fr_FR" },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      { property: "og:type", content: opts.type ?? "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: opts.title },
      { name: "twitter:description", content: opts.description },
      { name: "twitter:image", content: image },
      ...(opts.noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function jsonLdScript(data: unknown) {
  return {
    type: "application/ld+json",
    // Escape "<" so article text can never close the script tag.
    children: JSON.stringify(data).replace(/</g, "\\u003c"),
  };
}
