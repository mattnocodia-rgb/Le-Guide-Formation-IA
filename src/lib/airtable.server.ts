// Server-only Airtable access. Never import from client code.
// Airtable is the single source of truth: articles, partner links, the logbook
// ("Carnet de bord") and the author's personal facts ("Mon parcours").
import { markContentUnavailable } from "./content-unavailable";
import { isLive } from "./schedule";
import { categoryByName, categoryBySlug } from "./site";
import { rubriqueOfArticle } from "./category-guides";
import { youtubeId } from "./video";

const BASE_ID = "app6gtf0nc4rI82yH";
const TABLES = {
  articles: "tblG61pdKCFtR0eJY",
  links: "tblmEC5w2FEWaOwLV",
  carnet: "tbl9Y59XRWlIN5c1l",
  parcours: "tblVFyBP0XotwEUWZ",
  clics: "tbliZYx7zZoIm5kvR",
  fichiers: "tblZa7YMlY3bQyvOY",
  videos: "tblii9w14d3eb570c",
  realisations: "tblesdxsbM12lUTdK",
  contacts: "tblAo5uhzip02dvQB",
} as const;
const CACHE_TTL_MS = 5 * 60 * 1000;

type AirtableRecord = { id: string; fields: Record<string, unknown> };

const cache = new Map<string, { at: number; data: AirtableRecord[] }>();

export function readToken(name = "AIRTABLE_TOKEN"): string | undefined {
  // `process` exists on the server runtime; guard so a missing global never throws.
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
    ?.env;
  const token = env?.[name];
  return token && token.trim() ? token.trim() : undefined;
}

/** Thrown when a table that a page cannot do without could not be read and no copy is known. */
export class AirtableUnavailableError extends Error {
  override name = "AirtableUnavailableError";
}

/** Waits before each new try; short, because a visitor is waiting for the page. */
const RETRY_DELAYS_MS = [300, 900];
/** After a failed read, leave Airtable alone for a moment instead of adding to its rate limit. */
const COOLDOWN_MS = 5_000;
/** A read older than this is considered lost (its request was cancelled): someone else takes over. */
const FLIGHT_MAX_MS = 10_000;
const FLIGHT_POLL_MS = 50;

const inFlight = new Map<string, { at: number }>();
const retryAt = new Map<string, number>();

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** One page of records, tried again on a rate limit (429), a server error or a network failure. */
async function fetchPage(url: string, token: string, table: string) {
  for (let attempt = 0; ; attempt++) {
    let failure: string;
    let retryable = true;
    try {
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) return (await res.json()) as { records: AirtableRecord[]; offset?: string };
      failure = `[${res.status}]: ${await res.text()}`;
      retryable = res.status === 429 || res.status >= 500;
    } catch (e) {
      failure = `: ${String(e)}`;
    }
    const delay = RETRY_DELAYS_MS[attempt];
    if (!retryable || delay === undefined) {
      throw new AirtableUnavailableError(`Airtable ${table} ${failure}`);
    }
    await sleep(delay);
  }
}

async function readTable(table: string, params: Record<string, string>, token: string) {
  const out: AirtableRecord[] = [];
  let offset: string | undefined;
  do {
    const qs = new URLSearchParams({ ...params, pageSize: "100" });
    if (offset) qs.set("offset", offset);
    const page = await fetchPage(
      `https://api.airtable.com/v0/${BASE_ID}/${table}?${qs}`,
      token,
      table,
    );
    out.push(...page.records);
    offset = page.offset;
  } while (offset);
  return out;
}

/**
 * All records of a table, kept 5 min in memory. When Airtable fails, the last known copy is
 * served whatever its age. Without any copy, throws AirtableUnavailableError: "could not read"
 * must never look like "there is nothing".
 */
async function fetchTable(
  table: string,
  params: Record<string, string> = {},
): Promise<AirtableRecord[]> {
  const token = readToken();
  if (!token) return [];
  const key = `${table}?${new URLSearchParams(params).toString()}`;

  // Identical simultaneous reads are grouped: one request reads, the others wait for the cache.
  // They poll plain data on their own timer rather than share a promise: on Workers a promise
  // can't be awaited from another request.
  for (;;) {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data;
    const coolingDown = Date.now() < (retryAt.get(key) ?? 0);
    const flight = inFlight.get(key);
    const beingRead = !!flight && Date.now() - flight.at < FLIGHT_MAX_MS;
    if (hit && (coolingDown || beingRead)) return hit.data;
    if (coolingDown) throw new AirtableUnavailableError(`Airtable ${table}: failed just before`);
    if (!beingRead) break;
    await sleep(FLIGHT_POLL_MS);
  }

  const mine = { at: Date.now() };
  inFlight.set(key, mine);
  try {
    const data = await readTable(table, params, token);
    cache.set(key, { at: Date.now(), data });
    retryAt.delete(key);
    return data;
  } catch (e) {
    console.error("Airtable read failed", e);
    retryAt.set(key, Date.now() + COOLDOWN_MS);
    const known = cache.get(key);
    if (known) return known.data;
    throw e;
  } finally {
    if (inFlight.get(key) === mine) inFlight.delete(key);
  }
}

/** Secondary content (links, videos…): the page is still useful without it, so never throws. */
async function fetchAll(
  table: string,
  params: Record<string, string> = {},
): Promise<AirtableRecord[]> {
  try {
    return await fetchTable(table, params);
  } catch {
    return [];
  }
}

/** Flags the current request so that server.ts answers 503 (no-op outside a request). */
async function flagUnavailable() {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    markContentUnavailable(getRequest());
  } catch {
    // Not inside a request (tests, scripts).
  }
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const firstId = (v: unknown) =>
  Array.isArray(v) && typeof v[0] === "string" ? (v[0] as string) : null;

/* ------------------------------------------------------------------ Articles */

export type ArticleRecord = {
  id: string;
  title: string;
  slug: string;
  category: string;
  categorySlug: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  content: string;
  faq: string;
  sources: string;
  dansMonCas: string;
  /** Show the « Ce que l'École Cube m'a apporté » box (Airtable checkbox « Encadré Cube »). */
  cubeBox: boolean;
  masterclass: string;
  principalId: string | null;
  secondaryId: string | null;
  /** Articles chosen by hand for the « À lire aussi » box (Airtable field « À lire aussi »), in order. */
  relatedIds: string[];
  readingMinutes: number;
};

export function readingMinutes(text: string) {
  const words = text
    .replace(/[#*_>`|\-[\]()]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** Throws AirtableUnavailableError when the articles can't be read and no copy is known. */
export async function getPublishedArticles(): Promise<ArticleRecord[]> {
  const records = await fetchTable(TABLES.articles, {
    filterByFormula: "{Statut}='Publié'",
  }).catch(async (e: unknown) => {
    await flagUnavailable();
    throw e;
  });
  return records
    .filter(
      (r) =>
        str(r.fields["Statut"]) === "Publié" &&
        str(r.fields["Slug"]) &&
        str(r.fields["Titre"]) &&
        // A future "Publié le" schedules the article: hidden until 18:00 Paris that day.
        isLive(str(r.fields["Publié le"])),
    )
    .map((r) => {
      const f = r.fields;
      // The rubrique's reading order (category-guides.ts) wins over the Airtable « Catégorie », so an
      // article moved to another rubrique shows there before Airtable is updated.
      const slug = str(f["Slug"]);
      const rubrique = rubriqueOfArticle(slug);
      const cat =
        (rubrique ? categoryBySlug(rubrique) : undefined) ?? categoryByName(str(f["Catégorie"]));
      const category = cat?.name ?? str(f["Catégorie"]);
      const content = str(f["Contenu"]);
      const publishedAt = str(f["Publié le"]) || null;
      return {
        id: r.id,
        title: str(f["Titre"]),
        slug,
        category,
        categorySlug: cat?.slug ?? null,
        publishedAt,
        updatedAt: str(f["Mis à jour le"]) || publishedAt,
        metaTitle: str(f["Meta title"]),
        metaDescription: str(f["Meta description"]),
        excerpt: str(f["Extrait"]),
        content,
        faq: str(f["FAQ"]),
        sources: str(f["Sources"]),
        dansMonCas: str(f["Dans mon cas"]),
        cubeBox: f["Encadré Cube"] === true,
        masterclass: str(f["Masterclass source"]),
        principalId: firstId(f["Lien principal"]),
        secondaryId: firstId(f["Lien secondaire"]),
        relatedIds: linkIds(f["À lire aussi"]),
        readingMinutes: readingMinutes(content),
      };
    })
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
}

/* ------------------------------------------------------------------ Vidéos */

export type ArticleVideo = {
  youtubeId: string;
  title: string;
  description: string;
  publishedAt: string | null;
  articleIds: string[];
  order: number;
};

/**
 * Shorts shown on article pages: rows of the « Vidéos » table with « Afficher sur l'article »
 * ticked and a valid YouTube link. A video may be linked to several articles.
 */
export async function getArticleVideos(): Promise<ArticleVideo[]> {
  const records = await fetchAll(TABLES.videos, {
    filterByFormula: "AND({Afficher sur l'article}, {Lien YouTube}!='')",
  });
  const out: ArticleVideo[] = [];
  for (const r of records) {
    const f = r.fields;
    if (f["Afficher sur l'article"] !== true) continue;
    const id = youtubeId(str(f["Lien YouTube"]));
    if (!id) continue;
    out.push({
      youtubeId: id,
      title: str(f["Titre de publication"]) || str(f["Accroche"]),
      description: str(f["Description de publication"]) || str(f["Accroche"]),
      publishedAt: str(f["Publiée le"]) || null,
      articleIds: Array.isArray(f["Article"])
        ? (f["Article"] as unknown[]).filter((x): x is string => typeof x === "string")
        : [],
      order: typeof f["Ordre"] === "number" ? (f["Ordre"] as number) : 999,
    });
  }
  return out.sort((a, b) => a.order - b.order);
}

/* -------------------------------------------------------------- Liens Cube */

export type CubeLink = {
  id: string;
  label: string;
  type: string;
  theme: string;
  url: string;
  active: boolean;
  expires: string | null;
  /** Short text for the home cards (event, replay); empty = default wording. */
  accroche: string;
};

export async function getCubeLinks(): Promise<CubeLink[]> {
  const records = await fetchAll(TABLES.links);
  return records.map((r) => ({
    id: r.id,
    label: str(r.fields["Libellé"]),
    type: str(r.fields["Type"]),
    theme: str(r.fields["Thème"]),
    url: str(r.fields["URL"]),
    active: r.fields["Actif"] === true,
    expires: str(r.fields["Expire le"]) || null,
    accroche: str(r.fields["Accroche"]),
  }));
}

/** Today's date (YYYY-MM-DD) in Europe/Paris. */
export function todayParis(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isLinkValid(link: CubeLink | undefined, today = todayParis()): link is CubeLink {
  if (!link || !link.active || !link.url) return false;
  if (!link.expires) return true;
  return link.expires.slice(0, 10) >= today;
}

/** First valid link of a given type (e.g. "ressources", "replay", "rdv", "evenement", "communaute"). */
export function linkOfType(links: CubeLink[], type: string, today = todayParis()) {
  return links.find((l) => l.type === type && isLinkValid(l, today)) ?? null;
}

/** Resolve the links used by cube:principal / cube:secondaire, falling back to the "ressources" link. */
export function resolveArticleLinks(
  article: Pick<ArticleRecord, "principalId" | "secondaryId">,
  links: CubeLink[],
  today = todayParis(),
) {
  const byId = new Map(links.map((l) => [l.id, l]));
  const fallback = linkOfType(links, "ressources", today);
  const pick = (id: string | null) => {
    const l = id ? byId.get(id) : undefined;
    return isLinkValid(l, today) ? l : fallback;
  };
  return { principal: pick(article.principalId), secondaire: pick(article.secondaryId) };
}

/* ------------------------------------------------------------ Carnet de bord */

export type CarnetEntry = {
  id: string;
  texte: string;
  date: string | null;
  /** First picture of the attachment field "Image", served by /carnet/image. */
  image: { src: string; width: number; height: number } | null;
};

function carnetImage(recordId: string, value: unknown): CarnetEntry["image"] {
  const a = firstAttachment(value, "image/");
  if (!a?.id) return null;
  return {
    src: `/carnet/image?r=${recordId}&v=${a.id}`,
    width: a.width ?? 1200,
    height: a.height ?? 600,
  };
}

export async function getCarnetImage(recordId: string) {
  return freshAttachment(TABLES.carnet, recordId, "Image", "image/", (f) => f["Visible"] === true);
}

export async function getCarnet(limit = 3): Promise<CarnetEntry[]> {
  const records = await fetchAll(TABLES.carnet, { filterByFormula: "{Visible}" });
  return records
    .filter((r) => r.fields["Visible"] === true && str(r.fields["Texte"]))
    .map((r) => ({
      id: r.id,
      texte: str(r.fields["Texte"]),
      date: str(r.fields["Date"]) || null,
      image: carnetImage(r.id, r.fields["Image"]),
    }))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, limit);
}

/* ------------------------------------------------------------- Mon parcours */

/** Key/value facts about the author. Empty values are left out, so they never reach the page. */
export async function getParcours(): Promise<Record<string, string>> {
  const records = await fetchAll(TABLES.parcours);
  const out: Record<string, string> = {};
  for (const r of records) {
    const key = str(r.fields["Clé"]);
    const value = str(r.fields["Valeur"]);
    if (key && value) out[key] = value;
  }
  return out;
}

/* ------------------------------------------------------------- Réalisations */

export const CONTEXTES = ["En entreprise", "Projet personnel", "Projet de formation"] as const;
export type Contexte = (typeof CONTEXTES)[number];

export type Realisation = {
  id: string;
  contexte: Contexte;
  image: string | null;
  /** Screenshot shown beside the card (field "Illustration"), file in public/img/realisations/. */
  illustration: string | null;
  /** Short shown over the illustration (attachment field "Vidéo"), served by /realisations/video. */
  video: string | null;
  projet: string;
  probleme: string;
  outils: string[];
  construit: string;
  resultat: string;
  formation: string;
  lien: string | null;
  payant: { url: string; label: string } | null;
  /** Cube link record (table Liens) of the course that made the project possible. */
  /** Cube links (table Liens) behind the project: courses, and possibly an upcoming masterclass. */
  formationIds: string[];
};

/** Drops "[À compléter…]" placeholders so unfinished notes never reach the public page. */
function clean(text: string) {
  return text
    .replace(/\[\s*à compléter[^\]]*\]/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Screenshot file name (public/img/realisations/), or null. Rejects anything but a plain name. */
function imageName(value: string) {
  return /^[a-z0-9-]+\.(jpe?g|png|webp|svg)$/i.test(value) ? value : null;
}

function linkIds(value: unknown) {
  return Array.isArray(value)
    ? value.filter((id): id is string => typeof id === "string" && /^rec[A-Za-z0-9]{14}$/.test(id))
    : [];
}

type Attachment = {
  id?: string;
  url?: string;
  type?: string;
  filename?: string;
  width?: number;
  height?: number;
};

/** First attachment whose MIME type starts with `kind` ("video/", "image/"). */
function firstAttachment(value: unknown, kind: string): Attachment | null {
  if (!Array.isArray(value)) return null;
  const v = (value as Attachment[]).find((a) => a?.url && (a.type ?? "").startsWith(kind));
  return v ?? null;
}

/** Stable proxy URL (the attachment id busts caches when the file changes in Airtable). */
function videoPath(recordId: string, value: unknown) {
  const v = firstAttachment(value, "video/");
  return v?.id ? `/realisations/video?r=${recordId}&v=${v.id}` : null;
}

/** Fresh signed URL of a case study's video. */
export async function getRealisationVideo(recordId: string) {
  return freshAttachment(TABLES.realisations, recordId, "Vidéo", "video/", visibleHere);
}

/**
 * Fresh signed URL of a public row's attachment. Read without the shared cache: Airtable
 * attachment URLs expire after a few hours.
 */
async function freshAttachment(
  table: string,
  recordId: string,
  field: string,
  kind: string,
  visible: (fields: Record<string, unknown>) => boolean,
): Promise<{ url: string; type: string } | null> {
  const token = readToken();
  if (!token || !/^rec[A-Za-z0-9]{14}$/.test(recordId)) return null;
  try {
    const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${table}/${recordId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      console.error(`Airtable ${table} ${field} [${res.status}]: ${await res.text()}`);
      return null;
    }
    const rec = (await res.json()) as AirtableRecord;
    if (!visible(rec.fields)) return null;
    const v = firstAttachment(rec.fields[field], kind);
    return v?.url && v.type ? { url: v.url, type: v.type } : null;
  } catch (e) {
    console.error("Airtable attachment read failed", e);
    return null;
  }
}

/**
 * Visibility checkbox of this site in the Réalisations table (optimatt.fr has its own). Read
 * without a formula so the column can be renamed (« Visible » → « Visible formation-ia ») safely.
 */
function visibleHere(fields: Record<string, unknown>) {
  return fields["Visible formation-ia"] === true || fields["Visible"] === true;
}

/** Case studies for /realisations: rows ticked visible on formation-ia with a project name. */
export async function getRealisations(): Promise<Realisation[]> {
  const records = await fetchAll(TABLES.realisations);
  return records
    .filter((r) => visibleHere(r.fields) && str(r.fields["Projet"]))
    .sort((a, b) => Number(a.fields["Ordre"] ?? 999) - Number(b.fields["Ordre"] ?? 999))
    .map((r) => ({
      id: r.id,
      contexte: (CONTEXTES as readonly string[]).includes(str(r.fields["Contexte"]))
        ? (str(r.fields["Contexte"]) as Contexte)
        : "Projet personnel",
      image: imageName(str(r.fields["Image"])),
      illustration: imageName(str(r.fields["Illustration"])),
      video: videoPath(r.id, r.fields["Vidéo"]),
      projet: str(r.fields["Projet"]),
      probleme: clean(str(r.fields["Problème"])),
      outils: str(r.fields["Outils"])
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      construit: clean(str(r.fields["Ce que j'ai construit"])),
      resultat: clean(str(r.fields["Résultat"])),
      formation: clean(str(r.fields["Ce que la formation m'a apporté"])),
      lien: str(r.fields["Lien"]) || null,
      formationIds: linkIds(r.fields["Formation Cube"]),
      payant: str(r.fields["Version payante (lien)"])
        ? {
            url: str(r.fields["Version payante (lien)"]),
            label: str(r.fields["Version payante (bouton)"]) || "Le refaire chez vous",
          }
        : null,
    }));
}

/* -------------------------------------------------------------------- Clics */

/**
 * Records one click on a partner link. Uses AIRTABLE_WRITE_TOKEN when set, otherwise
 * AIRTABLE_TOKEN (which then needs the data.records:write scope). Never throws:
 * a failed write must never block the redirect.
 */
export async function recordClick(click: {
  linkId: string;
  page: string;
  place: string;
  test: boolean;
}) {
  const token = readToken("AIRTABLE_WRITE_TOKEN") ?? readToken();
  if (!token) return;
  try {
    const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLES.clics}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        typecast: true,
        records: [
          {
            fields: {
              Date: new Date().toISOString(),
              Lien: [click.linkId],
              Page: click.page.slice(0, 200),
              Emplacement: click.place,
              Test: click.test,
            },
          },
        ],
      }),
    });
    if (!res.ok) console.error(`Airtable clics [${res.status}]: ${await res.text()}`);
  } catch (e) {
    console.error("Airtable click write failed", e);
  }
}

/* ------------------------------------------------------ Demandes de contact */

/**
 * Saves a contact-form request (table « Demandes de contact »). An Airtable automation then
 * e-mails it to contact@optimatt.fr. Returns false when the request could not be saved.
 */
export async function recordContact(c: {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  besoin: string;
  message: string;
  page: string;
}): Promise<boolean> {
  const token = readToken("AIRTABLE_WRITE_TOKEN") ?? readToken();
  if (!token) return false;
  try {
    const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLES.contacts}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        typecast: true,
        records: [
          {
            fields: {
              Nom: c.nom,
              Prénom: c.prenom,
              "E-mail": c.email,
              Téléphone: c.telephone,
              Besoin: c.besoin,
              Message: c.message,
              "Consentement RGPD": true,
              "Reçue le": new Date().toISOString(),
              "Page d'origine": c.page.slice(0, 200),
              Statut: "Nouvelle",
            },
          },
        ],
      }),
    });
    if (!res.ok) console.error(`Airtable contacts [${res.status}]: ${await res.text()}`);
    return res.ok;
  } catch (e) {
    console.error("Airtable contact write failed", e);
    return false;
  }
}

/* --------------------------------------------------------- Fichiers vendus */

/**
 * The file sold under `key` (table "Fichiers vendus", first attachment). Read without the
 * shared cache: Airtable attachment URLs are signed and expire after a few hours.
 */
export async function getSoldFile(
  key: string,
): Promise<{ url: string; filename: string; type: string } | null> {
  const token = readToken();
  if (!token) return null;
  const qs = new URLSearchParams({
    filterByFormula: `{Clé}='${key.replace(/'/g, "")}'`,
    maxRecords: "1",
  });
  try {
    const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLES.fichiers}?${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      console.error(`Airtable fichiers [${res.status}]: ${await res.text()}`);
      return null;
    }
    const json = (await res.json()) as { records: AirtableRecord[] };
    const files = json.records[0]?.fields["Fichier"];
    const file = Array.isArray(files)
      ? (files[0] as { url?: string; filename?: string; type?: string } | undefined)
      : undefined;
    if (!file?.url) return null;
    return {
      url: file.url,
      filename: file.filename || `${key}.zip`,
      type: file.type || "application/zip",
    };
  } catch (e) {
    console.error("Airtable file read failed", e);
    return null;
  }
}
