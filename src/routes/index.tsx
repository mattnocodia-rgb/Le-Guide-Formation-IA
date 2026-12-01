import { createFileRoute, Link } from "@tanstack/react-router";
import { track } from "@/lib/track";
import type React from "react";
import { useEffect, useState } from "react";

import { ArticleCard, LinkedInIcon } from "@/components/site/Cards";
import { PageFrame } from "@/components/site/SiteChrome";
import { getHomeData } from "@/lib/content.functions";
import {
  AUTHOR_LOOP_MP4,
  AUTHOR_LOOP_WEBM,
  AUTHOR_PHOTO_AVIF,
  AUTHOR_PHOTO_PATH,
  AUTHOR_PHOTO_WEBP,
  CATEGORIES,
  LINKEDIN_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_PROMISE,
  SITE_URL,
  formatDateShort,
  jsonLdScript,
  pageHead,
  siteEntitiesLd,
  tiltFor,
} from "@/lib/site";

export const Route = createFileRoute("/")({
  loader: () => getHomeData(),
  head: ({ loaderData }) => {
    const base = pageHead({
      title: `${SITE_NAME} — ${SITE_PROMISE}`,
      description: SITE_DESCRIPTION,
      path: "/",
    });
    return {
      ...base,
      links: [
        ...(base.links ?? []),
        ...(loaderData?.photoUrl === AUTHOR_PHOTO_PATH
          ? [
              {
                rel: "preload",
                as: "image",
                href: AUTHOR_PHOTO_WEBP,
                type: "image/webp",
                fetchPriority: "high" as const,
              },
            ]
          : []),
      ],
      scripts: [jsonLdScript({ "@context": "https://schema.org", "@graph": siteEntitiesLd() })],
    };
  },
  component: Home,
});

/** Pillar page on CPF funding, linked from the hero so it gets the home page's internal link. */
const CPF_GUIDE_SLUG = "formation-ia-cpf-2026";

/** Programme cards reuse the colour of the matching guide section, plus a short label. */
const PROGRAMME_STYLE: Record<string, { color: string; eyebrow: string }> = {
  ia: { color: "#E2583E", eyebrow: "Formation · IA générative" },
  automatisation: { color: "#1E3A5F", eyebrow: "Formation · Automatisation" },
  "dev-ia": { color: "#1E3A5F", eyebrow: "Formation · Développement" },
  "seo-geo": { color: "#D99A1C", eyebrow: "Formation · SEO & GEO" },
  growth: { color: "#D99A1C", eyebrow: "Formation · Growth" },
  acquisition: { color: "#D99A1C", eyebrow: "Formation · Acquisition" },
  general: { color: "var(--ink)", eyebrow: "Catalogue 2026" },
};

const r = (deg: string) => ({ "--r": deg }) as React.CSSProperties;

function Home() {
  const { articles, carnet, reco, programmes, photoUrl, totalArticles, startGuide, keyGuides } =
    Route.useLoaderData();

  return (
    <PageFrame>
      {/* Hero */}
      <section className="container-wide flex flex-wrap items-start gap-12 pt-8 pb-16 md:pt-10 md:pb-20">
        <div className="flex min-w-0 flex-[999_1_540px] flex-col gap-7 pt-6">
          <p className="note settle m-0 self-start text-[28px] md:text-[30px]" style={r("-2deg")}>
            Écrit par un product builder certifié
          </p>
          <h1 className="settle delay-1 m-0 text-[clamp(44px,6.2vw,80px)] leading-[1.02] tracking-[-0.03em]">
            Se former à l'IA, sans{" "}
            <span className="relative inline-block whitespace-nowrap">
              se tromper
              <svg
                aria-hidden="true"
                viewBox="0 0 420 24"
                preserveAspectRatio="none"
                className="absolute bottom-[-8px] left-0 h-4 w-full"
              >
                <path
                  className="draw"
                  d="M4 14 C 90 4, 200 22, 300 10 S 400 8, 416 12"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            de voie.
          </h1>
          <p className="settle delay-2 m-0 max-w-[560px] text-xl leading-relaxed text-ink-soft">
            Métiers, outils,{" "}
            <Link to="/$slug" params={{ slug: CPF_GUIDE_SLUG }} className="font-semibold">
              financement CPF
            </Link>{" "}
            : les guides que j'aurais aimé lire avant de me former. Chaque chiffre est sourcé et
            daté.
          </p>
          <div className="settle delay-3 flex flex-wrap items-center gap-5">
            {startGuide ? (
              <Link to="/$slug" params={{ slug: startGuide }} className="btn-ink">
                Lire le guide de départ
              </Link>
            ) : null}
            <a href="#sujets" className="py-3 font-semibold">
              Explorer les sujets →
            </a>
          </div>
        </div>

        <HeroVisual photoUrl={photoUrl} />
      </section>

      {/* Qui écrit */}
      <section aria-labelledby="qui" className="border-y border-rule bg-paper-light">
        <div className="container-wide flex flex-wrap items-start gap-x-16 gap-y-10 py-16 md:py-20">
          <div className="flex flex-[1_1_340px] flex-col gap-4">
            <p className="note m-0 -rotate-2 self-start text-[26px]">qui écrit ce guide ?</p>
            <h2 id="qui" className="m-0 text-[clamp(30px,3.4vw,42px)] leading-[1.08]">
              Responsable commercial et product builder, les deux à la fois.
            </h2>
            <a
              href={LINKEDIN_URL}
              rel="noopener me"
              target="_blank"
              className="btn-outline self-start text-[15px]"
            >
              <LinkedInIcon />
              Mon profil LinkedIn
            </a>
          </div>
          <div className="flex flex-[2_1_480px] flex-col gap-4 text-lg leading-[1.7] text-[#3a362f] md:text-[19px]">
            <p className="m-0">
              Ingénieur BTP de formation et commercial expérimenté, je suis certifié Product builder
              no-code par l'École Cube (titre RNCP niveau 6). L'école m'a ouvert les portes d'un
              monde que je n'aurais jamais imaginé explorer, et m'a appris une méthode qui a fait de
              moi un expert en automatisation.{" "}
              <Link
                to="/$slug"
                params={{ slug: "bootcamp-product-builder-retour-experience" }}
                className="font-semibold text-ink underline underline-offset-4"
              >
                Mon avis sur l'École Cube
              </Link>
            </p>
            <p className="m-0">
              Aujourd'hui, je transforme des besoins métiers en sites web, outils internes et
              automatisations, y compris pour mon propre métier de responsable commercial. Je ne
              vous dirai pas quelle école de formation IA choisir : je partage de l'information et
              mon parcours pour que vous décidiez vous-même.{" "}
              <Link to="/a-propos" className="font-semibold text-ink underline underline-offset-4">
                Mon parcours en détail
              </Link>{" "}
              ·{" "}
              <Link
                to="/realisations"
                className="font-semibold text-ink underline underline-offset-4"
              >
                Ce que j'ai construit
              </Link>
            </p>
            <p className="m-0 text-sm text-muted-foreground">
              En toute transparence : si vous vous inscrivez via mes liens, je perçois une
              commission, sans surcoût pour vous.
            </p>
          </div>
        </div>
      </section>

      {/* Carnet de bord */}
      {carnet.length > 0 ? (
        <section aria-labelledby="carnet" className="container-wide pt-16 md:pt-20">
          <div
            className="lined tilt relative flex flex-col gap-5 py-9 pr-7 pl-16 shadow-[var(--shadow-card)] md:pr-9"
            style={r("-0.6deg")}
          >
            <div
              aria-hidden="true"
              className="tape tape-yellow top-[-12px] left-1/2 w-28 -translate-x-1/2 rotate-2"
            />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="carnet"
                className="m-0 font-hand text-[42px] leading-none font-bold tracking-normal"
              >
                Mon carnet de bord
              </h2>
              <p className="m-0 text-sm text-muted-foreground">Ce que je construis en ce moment</p>
            </div>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {carnet.map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  {c.date ? (
                    <span className="note w-28 shrink-0 text-[22px]">
                      {formatDateShort(c.date)}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-[1_1_380px] text-lg leading-relaxed">
                    {c.texte}
                  </span>
                </li>
              ))}
            </ul>
            <p className="note m-0 -rotate-2 self-end text-2xl">→ mis à jour régulièrement</p>
          </div>
        </section>
      ) : null}

      {/* Ressources Cube */}
      {reco.length > 0 ? (
        <section aria-labelledby="gratuit" className="container-wide flex flex-col gap-7 pt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="gratuit" className="m-0 text-[clamp(30px,3.2vw,38px)]">
              Les ressources Cube que je recommande
            </h2>
            <p className="m-0 text-[13px] text-muted-foreground">Liens partenaires</p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-6">
            {reco.map((c, i) => {
              const tone =
                i === 0
                  ? "bg-ink text-paper"
                  : c.type === "evenement"
                    ? "postit text-ink"
                    : "sheet text-ink border-2 border-dashed border-ink/25";
              const badge =
                c.type === "rdv"
                  ? "🗓 30 min offertes"
                  : c.type === "communaute"
                    ? "💬 Accès libre"
                    : null;
              return (
                <a
                  key={c.url}
                  href={track(c.url, "accueil")}
                  rel="sponsored noopener"
                  target="_blank"
                  className={`tilt flex min-h-[200px] flex-col gap-3 p-6 no-underline shadow-[var(--shadow-card)] ${tone}`}
                  style={r(tiltFor(i + 1))}
                >
                  {c.type === "replay" || c.type === "evenement" ? (
                    <span className="flex items-center gap-3">
                      {c.date ? (
                        <span
                          aria-hidden="true"
                          className="flex h-[58px] w-[58px] shrink-0 flex-col items-center justify-center rounded-sm border-2 border-ink bg-paper-light leading-none"
                        >
                          <span className="font-serif text-[24px] font-extrabold">
                            {c.date.day}
                          </span>
                          <span className="mt-0.5 text-[11px] font-bold uppercase tracking-wide">
                            {c.date.month}
                          </span>
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-3 py-1 text-[12px] font-bold uppercase tracking-wide ${
                          c.type === "replay" ? "bg-paper text-ink" : "bg-accent-ink text-paper"
                        }`}
                      >
                        {c.type === "replay" ? "▶ En replay" : "● Prochain direct"}
                      </span>
                    </span>
                  ) : null}
                  {badge ? (
                    <span className="self-start rounded-full bg-ink px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-paper">
                      {badge}
                    </span>
                  ) : null}
                  <span className="font-hand text-[22px] font-semibold opacity-85">{c.tag}</span>
                  <span className="font-serif text-[23px] leading-[1.15] font-extrabold">
                    {c.title}
                  </span>
                  <span className="text-sm leading-normal opacity-85">{c.description}</span>
                  <span className="mt-auto text-[15px] font-bold">{c.cta} ↗</span>
                </a>
              );
            })}
          </div>
          <p className="note m-0 -rotate-[1.5deg] self-start text-[25px]">
            ↑ la masterclass, c'est par là que j'aurais commencé
          </p>
        </section>
      ) : null}

      {/* Programmes de formation */}
      {programmes.length > 0 ? (
        <section aria-labelledby="programmes" className="container-wide flex flex-col gap-7 pt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-col gap-2">
              <p className="note m-0 -rotate-1 self-start text-[24px]">prêt à vous lancer ?</p>
              <h2 id="programmes" className="m-0 text-[clamp(30px,3.2vw,38px)]">
                Les formations Cube, par objectif
              </h2>
            </div>
            <p className="m-0 text-[13px] text-muted-foreground">
              Liens partenaires · programmes détaillés à télécharger
            </p>
          </div>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5 p-0">
            {programmes.map((p, i) => (
              <li key={p.url}>
                <a
                  href={track(p.url, "accueil")}
                  rel="sponsored noopener"
                  target="_blank"
                  className={`tilt flex h-full flex-col gap-2 border-t-[6px] p-5 text-ink no-underline ${p.theme === "general" ? "postit" : "sheet"}`}
                  style={{
                    ...r(tiltFor(i + 2)),
                    borderTopColor: PROGRAMME_STYLE[p.theme]?.color ?? "var(--ink)",
                  }}
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                    {PROGRAMME_STYLE[p.theme]?.eyebrow ?? "Formation Cube"}
                  </span>
                  <span className="font-serif text-[20px] leading-[1.2] font-extrabold">
                    {p.title}
                  </span>
                  <span className="text-sm leading-normal text-ink-soft">{p.description}</span>
                  <span className="mt-auto self-start rounded-sm border-2 border-ink px-3 py-1.5 text-sm font-bold text-ink">
                    Voir le programme ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Réalisations et choix entre prestation et formation */}
      <section aria-labelledby="outils" className="container-wide pt-20">
        <div
          className="sheet tilt flex flex-wrap items-center justify-between gap-6 p-7 shadow-[var(--shadow-card)] md:p-9"
          style={r("-0.4deg")}
        >
          <div className="flex max-w-[620px] flex-col gap-2">
            <p className="note m-0 -rotate-1 self-start text-[24px]">mes réalisations</p>
            <h2 id="outils" className="m-0 text-[clamp(28px,3vw,36px)] leading-[1.1]">
              Ce que j'ai construit
            </h2>
            <p className="m-0 text-[17px] leading-relaxed text-ink-soft">
              Applications, sites web, audits et automatisations : découvrez mes projets concrets.
              Vous pouvez me confier un besoin similaire, ou vous former avec l'École Cube pour
              apprendre à le faire vous-même.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/realisations" className="btn-ink">
              Découvrir mes réalisations
            </Link>
            <Link to="/contact" className="py-3 font-semibold">
              Me parler de votre projet →
            </Link>
          </div>
        </div>
      </section>

      {/* Catégories */}
      <section
        id="sujets"
        aria-labelledby="cat-titre"
        className="container-wide flex scroll-mt-6 flex-col gap-7 pt-20"
      >
        <h2 id="cat-titre" className="m-0 text-[clamp(30px,3.2vw,38px)]">
          Par où commencer ?
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5">
          {CATEGORIES.map((c, i) => (
            <Link
              key={c.slug}
              to="/categorie/$slug"
              params={{ slug: c.slug }}
              className="sheet tilt flex min-h-[170px] flex-col justify-between gap-6 border-t-[6px] p-5 text-ink no-underline"
              style={{ ...r(tiltFor(i)), borderTopColor: c.color }}
            >
              <span className="font-hand text-[26px] font-semibold text-muted-foreground">
                n° {i + 1}
              </span>
              <span className="flex flex-col gap-2">
                <span className="font-serif text-xl leading-[1.15] font-extrabold">{c.name}</span>
                <span className="text-sm leading-snug text-muted-foreground">{c.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Guides essentiels */}
      {keyGuides.length > 0 ? (
        <section aria-labelledby="essentiels" className="container-wide flex flex-col gap-7 pt-20">
          <div className="flex flex-col gap-2">
            <p className="note m-0 -rotate-1 self-start text-[24px]">les plus utiles</p>
            <h2 id="essentiels" className="m-0 text-[clamp(30px,3.2vw,38px)]">
              Les guides essentiels
            </h2>
          </div>
          <div
            className="sheet relative max-w-[920px] px-6 pt-8 pb-4 md:px-10"
            style={r("-0.3deg")}
          >
            <div aria-hidden="true" className="tape tape-yellow top-[-10px] left-10 -rotate-2" />
            <ol className="m-0 list-none p-0">
              {keyGuides.map((a, i) => (
                <li
                  key={a.slug}
                  className="relative flex gap-5 border-b border-dashed border-rule py-5 last:border-b-0 md:gap-8"
                >
                  <span
                    aria-hidden="true"
                    className="font-hand w-10 shrink-0 text-[46px] leading-none font-semibold text-accent md:w-12"
                  >
                    {i + 1}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <h3 className="m-0 text-[21px] leading-[1.2] md:text-[23px]">
                      <Link
                        to="/$slug"
                        params={{ slug: a.slug }}
                        className="text-ink no-underline after:absolute after:inset-0 after:content-[''] hover:underline hover:decoration-accent hover:underline-offset-4"
                      >
                        {a.title}
                      </Link>
                    </h3>
                    {a.excerpt ? (
                      <p className="m-0 line-clamp-2 text-base leading-relaxed text-ink-soft">
                        {a.excerpt}
                      </p>
                    ) : null}
                    <p className="m-0 text-[13px] text-muted-foreground">
                      {a.category ? `${a.category} · ` : ""}
                      {a.readingMinutes} min
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* Derniers guides */}
      <section
        aria-labelledby="derniers"
        className="container-wide flex flex-col gap-7 pt-20 pb-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="derniers" className="m-0 text-[clamp(30px,3.2vw,38px)]">
            Derniers guides
          </h2>
          {totalArticles > articles.length ? (
            <span className="text-[15px] text-muted-foreground">
              {totalArticles} guides au total
            </span>
          ) : null}
        </div>
        {articles.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6">
            {articles.map((a, i) => (
              <ArticleCard key={a.slug} article={a} index={i} />
            ))}
          </div>
        ) : (
          <div className="postit tilt max-w-xl p-6" style={r("-1deg")}>
            <p className="note m-0 text-[26px] text-ink">
              Les premiers guides arrivent très bientôt.
            </p>
          </div>
        )}
      </section>
    </PageFrame>
  );
}

/**
 * The local author photo gets a silent loop once hydrated. The server render (and every visitor who
 * prefers reduced motion) keeps the plain <picture>, so the LCP image and its preload are unchanged;
 * the video uses the same WebP as its poster, so the swap is invisible.
 */
function useHeroLoop(enabled: boolean) {
  const [loop, setLoop] = useState(false);
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setLoop(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [enabled]);
  return loop;
}

function HeroVisual({ photoUrl }: { photoUrl: string | null }) {
  const loop = useHeroLoop(photoUrl === AUTHOR_PHOTO_PATH);
  return (
    <div className="relative flex min-w-0 flex-[1_1_380px] flex-col items-center gap-8 pb-4 sm:block sm:h-[600px] sm:pb-0">
      {photoUrl ? (
        <>
          <div
            className="settle delay-2 w-[300px] max-w-[86%] sm:absolute sm:top-0 sm:right-4 sm:w-[340px]"
            style={r("3deg")}
          >
            <figure className="sheet tilt m-0 px-3.5 pt-3.5 pb-12" style={r("0deg")}>
              {loop ? (
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  poster={AUTHOR_PHOTO_WEBP}
                  width={312}
                  height={360}
                  role="img"
                  aria-label="L'auteur du guide au travail"
                  className="block h-[340px] w-full object-cover sm:h-[360px]"
                >
                  <source src={AUTHOR_LOOP_WEBM} type="video/webm" />
                  <source src={AUTHOR_LOOP_MP4} type="video/mp4" />
                </video>
              ) : (
                <picture>
                  {photoUrl === AUTHOR_PHOTO_PATH && (
                    <>
                      <source srcSet={AUTHOR_PHOTO_AVIF} type="image/avif" />
                      <source srcSet={AUTHOR_PHOTO_WEBP} type="image/webp" />
                    </>
                  )}
                  <img
                    src={photoUrl}
                    alt="L'auteur du guide au travail"
                    width={312}
                    height={360}
                    fetchPriority="high"
                    className="block h-[340px] w-full object-cover sm:h-[360px]"
                  />
                </picture>
              )}
              <figcaption className="note mt-3.5 text-center text-[26px] text-ink">
                moi, avec un vrai projet
              </figcaption>
            </figure>
          </div>
          <div
            aria-hidden="true"
            className="tape settle delay-3 top-[-14px] right-[150px] hidden h-[30px] w-[110px] -rotate-6 bg-[rgb(226_88_62/0.5)] sm:block"
          />
        </>
      ) : (
        <div
          className="settle delay-2 w-[320px] max-w-[92%] sm:absolute sm:top-6 sm:right-4"
          style={r("3deg")}
        >
          <div className="lined sheet px-6 pt-8 pb-10 pl-14">
            <p className="note m-0 text-[28px] text-ink">Au programme :</p>
            <ul className="m-0 mt-2 list-none p-0 text-[17px] leading-[34px]">
              <li>les métiers de l'IA, expliqués</li>
              <li>les outils à apprendre (ou pas)</li>
              <li>le financement CPF, chiffré</li>
              <li>mes vrais retours de terrain</li>
            </ul>
          </div>
        </div>
      )}
      <div
        className="settle delay-4 w-[250px] sm:absolute sm:bottom-10 sm:left-0"
        style={r("-4deg")}
      >
        <div
          className="postit tilt p-5 font-hand text-[25px] leading-[1.25] font-semibold"
          style={r("0deg")}
        >
          Ingénieur BTP de formation.
          <br />
          Responsable commercial et product builder.
          <br />
          <span className="text-accent-ink">Les deux à la fois.</span>
        </div>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 80"
        className="absolute bottom-[190px] left-[210px] hidden w-[100px] sm:block"
      >
        <path
          className="draw"
          d="M8 70 C 40 70, 70 50, 100 14"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M88 14 L101 12 L99 26"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
