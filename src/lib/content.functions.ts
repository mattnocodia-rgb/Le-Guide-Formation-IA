import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { CubeLink, Realisation } from "./airtable.server";
import { isValidPhone, messageRequired } from "./contact-validation";
import { goPath } from "./track";

/** A case study as shown on /realisations, with the Cube course behind it resolved. */
export type RealisationCard = Omit<Realisation, "formationIds"> & {
  /** Course buttons, then an upcoming masterclass if one is linked and not past. */
  cube: { url: string; label: string; cta: string }[];
};

export type ArticleSummary = {
  title: string;
  slug: string;
  category: string;
  categorySlug: string | null;
  excerpt: string;
  publishedAt: string | null;
  updatedAt: string | null;
  readingMinutes: number;
};

export type PartnerLink = { url: string; label: string; type: string };

export type ProgrammeCard = { url: string; title: string; description: string; theme: string };

/** Display order and one-line description of each programme theme (the "marque" link is left out on purpose). */
const PROGRAMME_THEMES: { theme: string; description: string }[] = [
  {
    theme: "ia",
    description: "IA générative, gestion de projet IA : intégrer l'IA dans son métier.",
  },
  {
    theme: "automatisation",
    description: "Make, n8n, agents IA : automatiser des tâches et des processus.",
  },
  {
    theme: "dev-ia",
    description: "Créer des applications web avec l'IA, du prototype à la mise en ligne.",
  },
  { theme: "seo-geo", description: "Être trouvé sur Google et cité par les IA." },
  { theme: "growth", description: "Piloter l'acquisition et le marketing avec l'IA." },
  { theme: "acquisition", description: "La publicité en ligne, assistée par l'IA." },
  {
    theme: "general",
    description: "Le catalogue complet, dont le parcours métier Product Builder (RNCP niveau 6).",
  },
];

export type RecoCard = PartnerLink & {
  tag: string;
  title: string;
  description: string;
  cta: string;
  /** Event date, shown as a calendar tile (day + short month). */
  date?: { day: string; month: string } | undefined;
};

function calendarTile(iso: string | null) {
  if (!iso) return undefined;
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return undefined;
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("fr-FR", { ...o, timeZone: "Europe/Paris" }).format(d);
  return { day: fmt({ day: "numeric" }), month: fmt({ month: "short" }) };
}

function toSummary(a: ArticleSummary): ArticleSummary {
  return {
    title: a.title,
    slug: a.slug,
    category: a.category,
    categorySlug: a.categorySlug,
    excerpt: a.excerpt,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
    readingMinutes: a.readingMinutes,
  };
}

function eventTitle(label: string) {
  return label.replace(/^(é|e)v(è|e)nement\s*:\s*/i, "").trim() || "Le prochain évènement";
}

function replayTitle(label: string) {
  return label.replace(/^replay\s*:\s*/i, "").trim() || "La dernière masterclass";
}

/** Button wording for a partner link, depending on what it points to. */
function ctaFor(link: CubeLink) {
  // A label ending with « ↗ » is a ready-made button text written in Airtable: use it as is.
  const label = link.label.trim();
  if (/↗$/.test(label)) return label.replace(/\s*↗$/, "");
  switch (link.type) {
    case "ressources":
      return "Voir les masterclass gratuites";
    case "rdv":
      return "Parler à un conseiller";
    case "communaute":
      return "Rejoindre la communauté";
    case "evenement":
      return `S'inscrire : ${eventTitle(link.label)}`;
    case "replay":
      return `Voir le replay : ${replayTitle(link.label)}`;
    case "programme":
      return `Voir le programme : ${link.label}`;
    default:
      return link.label || "En savoir plus";
  }
}

function toPartner(link: CubeLink | null): PartnerLink | null {
  return link ? { url: goPath(link.id), label: ctaFor(link), type: link.type } : null;
}

/** Shared partner links used by the header, footer and side boxes. */
async function sharedLinks() {
  const { getCubeLinks, linkOfType } = await import("./airtable.server");
  const links = await getCubeLinks();
  return {
    links,
    ressources: toPartner(linkOfType(links, "ressources")),
    rdv: toPartner(linkOfType(links, "rdv")),
    communaute: toPartner(linkOfType(links, "communaute")),
  };
}

export const getLayoutData = createServerFn({ method: "GET" }).handler(async () => {
  const { ressources, rdv, communaute } = await sharedLinks();
  return { ressources, rdv, communaute };
});

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublishedArticles, getCarnet, getParcours, linkOfType } =
    await import("./airtable.server");
  const { formatDateFr, START_GUIDE_SLUG, CATEGORIES } = await import("./site");
  const { orderedParcours } = await import("./category-guides");
  const [{ links }, articles, carnet, parcours] = await Promise.all([
    sharedLinks(),
    // The home page still makes sense without its article cards.
    getPublishedArticles().catch(() => []),
    getCarnet(3),
    getParcours(),
  ]);

  const reco: RecoCard[] = [];
  const replay = linkOfType(links, "replay");
  const ressources = linkOfType(links, "ressources");
  if (replay)
    reco.push({
      ...toPartner(replay)!,
      tag: "déjà disponible · gratuit",
      title: replayTitle(replay.label),
      description:
        replay.accroche || "La dernière masterclass de l'école, en accès libre en replay.",
      cta: "Voir le replay",
    });
  else if (ressources)
    reco.push({
      ...toPartner(ressources)!,
      tag: "gratuit · en replay",
      title: "Les masterclass Cube",
      description: "Vibe coding, audit IA, AI Act, Claude Code… en replay.",
      cta: "Voir les masterclass",
    });
  const evenement = linkOfType(links, "evenement");
  if (evenement)
    reco.push({
      ...toPartner(evenement)!,
      tag: evenement.expires ? `à venir · ${formatDateFr(evenement.expires)}` : "à venir",
      title: eventTitle(evenement.label),
      date: calendarTile(evenement.expires),
      description: evenement.accroche || "Le prochain évènement en ligne de l'école.",
      cta: "S'inscrire",
    });
  const rdv = linkOfType(links, "rdv");
  if (rdv)
    reco.push({
      ...toPartner(rdv)!,
      tag: "gratuit · 30 min",
      title: "Parler à un conseiller",
      description: "Pour savoir quelle formation correspond à votre projet et comment la financer.",
      cta: "Prendre rendez-vous",
    });
  const communaute = linkOfType(links, "communaute");
  if (communaute)
    reco.push({
      ...toPartner(communaute)!,
      tag: "ouverte à tous",
      title: "Rejoindre la communauté",
      description:
        "Pas besoin d'avoir suivi une formation : échangez avec des apprenants et des alumni.",
      cta: "Rejoindre",
    });

  const { isLinkValid } = await import("./airtable.server");
  const programmes: ProgrammeCard[] = PROGRAMME_THEMES.flatMap(({ theme, description }) => {
    const l = links.find((x) => x.type === "programme" && x.theme === theme && isLinkValid(x));
    return l ? [{ url: goPath(l.id), title: l.label, description, theme }] : [];
  });

  const startGuide =
    articles.find((a) => a.slug === START_GUIDE_SLUG)?.slug ?? articles[0]?.slug ?? null;

  // Signpost and « Quelle voie est la vôtre ? »: size of each rubrique and its first guides, in order.
  const voies = CATEGORIES.map((c) => {
    const inRubrique = articles.filter((a) => a.categorySlug === c.slug);
    return {
      slug: c.slug,
      count: inRubrique.length,
      minutes: inRubrique.reduce((sum, a) => sum + a.readingMinutes, 0),
      stops: orderedParcours(c.slug, inRubrique)
        .slice(0, 4)
        .map(({ why, article }) => ({
          slug: article.slug,
          title: article.title,
          readingMinutes: article.readingMinutes,
          why,
        })),
    };
  });

  return {
    programmes,
    startGuide,
    voies,
    articles: articles.slice(0, 8).map(toSummary),
    totalArticles: articles.length,
    carnet,
    reco,
    photoUrl: parcours["photo_url"] ?? null,
  };
});

export const getRealisationsData = createServerFn({ method: "GET" }).handler(async () => {
  const { getRealisations, isLinkValid } = await import("./airtable.server");
  const [{ links, rdv }, realisations] = await Promise.all([sharedLinks(), getRealisations()]);
  const general = links.find(
    (x) => x.type === "programme" && x.theme === "general" && isLinkValid(x),
  );
  const byId = new Map(links.map((l) => [l.id, l]));
  const { formatDateFr } = await import("./site");
  const items: RealisationCard[] = realisations.map(({ formationIds, ...r }) => {
    const valid = formationIds.map((id) => byId.get(id)).filter((l) => isLinkValid(l));
    const cube = [
      ...valid.filter((l) => l.type !== "evenement").slice(0, 1),
      ...valid.filter((l) => l.type === "evenement").slice(0, 1),
    ].map((l) => ({
      url: goPath(l.id),
      label: l.label,
      cta:
        l.type === "evenement"
          ? `La masterclass du ${formatDateFr(l.expires).replace(/\s\d{4}$/, "")}`
          : "La formation qui correspond",
    }));
    return { ...r, cube };
  });
  return {
    items,
    rdv,
    formations: general ? { url: goPath(general.id), label: general.label } : null,
  };
});

export const getCategoryData = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ slug: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data }) => {
    const { getPublishedArticles } = await import("./airtable.server");
    const { renderMarkdown, parseFaq } = await import("./markdown.server");
    const { categoryGuide, orderedParcours } = await import("./category-guides");
    const [{ ressources }, all] = await Promise.all([sharedLinks(), getPublishedArticles()]);
    const inRubrique = all.filter((a) => a.categorySlug === data.slug);
    const g = categoryGuide(data.slug);
    if (!g) return { articles: inRubrique.map(toSummary), ressources, guide: null };

    const noCube = { principal: null, secondaire: null };
    // Reading order first (published articles only), then what exceeds its maximum length.
    const parcours = orderedParcours(data.slug, inRubrique).map(({ why, article }) => ({
      why,
      article: toSummary(article),
    }));
    const listed = new Set(parcours.map((p) => p.article.slug));
    return {
      articles: inRubrique.filter((a) => !listed.has(a.slug)).map(toSummary),
      ressources,
      guide: {
        h1: g.h1,
        metaTitle: g.metaTitle,
        metaDescription: g.metaDescription,
        introHtml: renderMarkdown(g.intro, noCube).html,
        bodyHtml: renderMarkdown(g.body, noCube).html,
        sourcesHtml: renderMarkdown(g.sources, noCube).html,
        faq: parseFaq(g.faq, noCube),
        cube: {
          title: g.cube.title,
          facts: g.cube.facts,
          links: g.cube.links.map((l) => ({ label: l.label, url: goPath(l.linkId) })),
        },
        parcours,
        updated: g.updated,
      },
    };
  });

export const getArticle = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { getPublishedArticles, getParcours, resolveArticleLinks, getArticleVideos } =
      await import("./airtable.server");
    const { renderMarkdown, parseFaq, applyParcours } = await import("./markdown.server");
    const { parcoursPosition } = await import("./category-guides");
    const [{ links, ressources, rdv }, all, parcours, allVideos] = await Promise.all([
      sharedLinks(),
      getPublishedArticles(),
      getParcours(),
      getArticleVideos(),
    ]);
    const article = all.find((a) => a.slug === data.slug);
    if (!article) return null;

    const resolved = resolveArticleLinks(article, links);
    const cube = {
      principal: resolved.principal ? `${goPath(resolved.principal.id)}?e=article` : null,
      secondaire: resolved.secondaire ? `${goPath(resolved.secondaire.id)}?e=article` : null,
    };
    const body = renderMarkdown(applyParcours(article.content, parcours), cube);
    const dansMonCas = applyParcours(article.dansMonCas, parcours);
    // Hand-picked « À lire aussi » first (only published ones are in `all`), then the most recent
    // of the same category, then the rest, so the box always shows 3 articles.
    const byId = new Map(all.map((a) => [a.id, a]));
    const chosen = article.relatedIds
      .map((id) => byId.get(id))
      .filter((a): a is NonNullable<typeof a> => !!a && a.slug !== article.slug);
    const taken = new Set([article.slug, ...chosen.map((a) => a.slug)]);
    const sameCategory = all.filter((a) => !taken.has(a.slug) && a.category === article.category);
    const others = all.filter((a) => !taken.has(a.slug) && a.category !== article.category);

    const place = parcoursPosition(
      article.categorySlug,
      article.slug,
      all.filter((a) => a.categorySlug === article.categorySlug),
    );

    return {
      ...toSummary(article),
      place: place ? { ...place, next: place.next ? toSummary(place.next) : null } : null,
      metaTitle: article.metaTitle,
      metaDescription: article.metaDescription,
      masterclass: article.masterclass,
      cubeBox: article.cubeBox,
      html: body.html,
      toc: body.toc,
      faq: parseFaq(applyParcours(article.faq, parcours), cube),
      sourcesHtml: article.sources ? renderMarkdown(article.sources, cube).html : "",
      dansMonCasHtml: dansMonCas ? renderMarkdown(dansMonCas, cube).html : "",
      principal: toPartner(resolved.principal),
      secondaire:
        resolved.secondaire && resolved.secondaire.id !== resolved.principal?.id
          ? toPartner(resolved.secondaire)
          : null,
      ressources,
      rdv,
      authorName: parcours["auteur_nom"] ?? null,
      videos: allVideos
        .filter((v) => v.articleIds.includes(article.id))
        .map(({ youtubeId, title, description, publishedAt }) => ({
          youtubeId,
          title,
          description,
          publishedAt,
        })),
      related: [...chosen, ...sameCategory, ...others].slice(0, 3).map(toSummary),
    };
  });

/** Price and Stripe link of a product, read from « Mon parcours » (<prefix>_prix, <prefix>_lien_stripe). */
function offerFrom(parcours: Record<string, string>, prefix: "skill" | "audit" | "shorts") {
  const link = parcours[`${prefix}_lien_stripe`] ?? "";
  return {
    price: parcours[`${prefix}_prix`] ?? null,
    // Only Stripe-hosted checkout links are accepted, so a typo can never send buyers elsewhere.
    buyUrl: /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_-]+$/.test(link) ? link : null,
  };
}

/** Sale settings of the SEO/AEO/GEO skill, edited in Airtable ("Mon parcours": skill_prix, skill_lien_stripe). */
export const getSkillOffer = createServerFn({ method: "GET" }).handler(async () => {
  const { getParcours } = await import("./airtable.server");
  return offerFrom(await getParcours(), "skill");
});

/** Sale settings of the done-for-you site audit ("Mon parcours": audit_prix, audit_lien_stripe). */
export const getAuditOffer = createServerFn({ method: "GET" }).handler(async () => {
  const { getParcours } = await import("./airtable.server");
  return offerFrom(await getParcours(), "audit");
});

/** Sale settings of the shorts skill + tutorial ("Mon parcours": shorts_prix, shorts_lien_stripe). */
export const getShortsOffer = createServerFn({ method: "GET" }).handler(async () => {
  const { getParcours } = await import("./airtable.server");
  return offerFrom(await getParcours(), "shorts");
});

/** Prices shown on the shop cards, from « Mon parcours ». */
export const getShopOffers = createServerFn({ method: "GET" }).handler(async () => {
  const { getParcours } = await import("./airtable.server");
  const parcours = await getParcours();
  return {
    skill: offerFrom(parcours, "skill"),
    audit: offerFrom(parcours, "audit"),
    shorts: offerFrom(parcours, "shorts"),
  };
});

/** Verifies a skill purchase for the thank-you page (the file itself is served by a server route). */
export const checkSkillPurchase = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ sessionId: z.string().max(300) }).parse(d))
  .handler(async ({ data }) => {
    const { getParcours } = await import("./airtable.server");
    const { checkPurchase } = await import("./stripe.server");
    const parcours = await getParcours();
    const result = await checkPurchase(data.sessionId, parcours["skill_lien_stripe"] ?? null);
    return result.ok ? { ok: true as const } : { ok: false as const, reason: result.reason };
  });

/** Verifies a shorts skill + tutorial purchase for its thank-you page. */
export const checkShortsPurchase = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ sessionId: z.string().max(300) }).parse(d))
  .handler(async ({ data }) => {
    const { getParcours } = await import("./airtable.server");
    const { checkPurchase } = await import("./stripe.server");
    const parcours = await getParcours();
    const result = await checkPurchase(data.sessionId, parcours["shorts_lien_stripe"] ?? null);
    return result.ok ? { ok: true as const } : { ok: false as const, reason: result.reason };
  });

/** Seller details for the terms of sale, edited in Airtable ("Mon parcours"). */
export const getSaleTerms = createServerFn({ method: "GET" }).handler(async () => {
  const { getParcours } = await import("./airtable.server");
  const parcours = await getParcours();
  const url = parcours["mediateur_url"] ?? "";
  return {
    address: parcours["adresse_vendeur"] ?? "Nantes, France",
    mediator: parcours["mediateur_conso"] ?? null,
    mediatorUrl: /^https:\/\//.test(url) ? url : null,
    updated: "9 novembre 2026",
  };
});

/** Contact form: validates the request, drops bots (honeypot), saves it in Airtable. */
export const sendContact = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        nom: z.string().trim().min(1).max(80),
        prenom: z.string().trim().min(1).max(80),
        email: z.string().trim().email().max(200),
        telephone: z
          .string()
          .trim()
          .max(25)
          .refine((v) => isValidPhone(v)),
        besoin: z.enum(["accompagnement", "audit", "redaction", "automatisation", "site", "autre"]),
        message: z.string().trim().max(3000),
        rgpd: z.literal(true),
        page: z.string().max(200),
        // Hidden field: humans leave it empty.
        website: z.string().max(200),
      })
      .refine((v) => !messageRequired(v.besoin) || v.message.length > 0, {
        path: ["message"],
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const };
    const { recordContact } = await import("./airtable.server");
    const { CONTACT_NEEDS } = await import("./site");
    const besoin = CONTACT_NEEDS.find((n) => n.id === data.besoin)?.label ?? "Autre";
    const ok = await recordContact({ ...data, besoin });
    return ok ? { ok: true as const } : { ok: false as const };
  });
