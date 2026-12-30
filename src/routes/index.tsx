import { createFileRoute, Link } from "@tanstack/react-router";
import { track } from "@/lib/track";
import { useEffect, useRef, useState } from "react";

import { EmptyState, GuideList, LinkedInIcon } from "@/components/site/Cards";
import { Cartouche, Picto, guidesLabel, step } from "@/components/site/Panneaux";
import { Poteau3D } from "@/components/site/Poteau3D";
import { PageFrame } from "@/components/site/SiteChrome";
import { getHomeData } from "@/lib/content.functions";
import {
  AUTHOR_LOOP_MP4,
  AUTHOR_LOOP_WEBM,
  AUTHOR_NAME,
  AUTHOR_PHOTO_AVIF,
  AUTHOR_PHOTO_PATH,
  AUTHOR_PHOTO_WEBP,
  CATEGORIES,
  LINKEDIN_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_PROMISE,
  formatDateShort,
  jsonLdScript,
  keepTogether,
  pageHead,
  siteEntitiesLd,
} from "@/lib/site";

export const Route = createFileRoute("/")({
  loader: () => getHomeData(),
  head: () => ({
    ...pageHead({
      title: `${SITE_NAME} — ${SITE_PROMISE}`,
      description: SITE_DESCRIPTION,
      path: "/",
    }),
    scripts: [jsonLdScript({ "@context": "https://schema.org", "@graph": siteEntitiesLd() })],
  }),
  component: Home,
});

/** Pillar page on CPF funding, linked from the hero so it gets the home page's internal link. */
const CPF_GUIDE_SLUG = "formation-ia-cpf-2026";

type HomeData = Awaited<ReturnType<typeof getHomeData>>;

const RECO_ICONS: Record<string, "play" | "tel" | "groupe" | "calendrier"> = {
  rdv: "tel",
  communaute: "groupe",
  evenement: "calendrier",
};

function Home() {
  const { articles, carnet, reco, photoUrl, totalArticles, startGuide, voies } =
    Route.useLoaderData();

  return (
    <PageFrame sky>
      {/* Hero: the promise, and the signpost with one panel per rubrique */}
      <section className="hero relative overflow-hidden bg-sky">
        <Poteau3D />
        <div className="container-wide relative grid gap-x-16 gap-y-6 lg:grid-cols-2">
          <div className="hero-texte self-center pt-9 pb-2 lg:pt-16 lg:pb-24">
            <h1 className="m-0 text-[clamp(46px,6.2vw,88px)] leading-[0.98] tracking-[-0.035em]">
              Se former à l'IA, sans se tromper de voie.
            </h1>
            <p className="m-0 mt-7 max-w-[32ch] text-[22px] leading-normal">
              Métiers, outils,{" "}
              <Link
                to="/$slug"
                params={{ slug: CPF_GUIDE_SLUG }}
                className="font-semibold text-ink underline underline-offset-4"
              >
                financement CPF
              </Link>{" "}
              : les guides que j'aurais aimé lire avant de me former.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              {startGuide ? (
                <Link
                  to="/$slug"
                  params={{ slug: startGuide }}
                  className="btn-ink w-full text-lg sm:w-auto"
                >
                  Lire le guide de départ
                </Link>
              ) : null}
              <a href="#sujets" className="lien py-2.5 text-lg text-ink">
                Trouver ma voie
              </a>
            </div>
          </div>
          <nav aria-label="Les 5 voies">
            <ul className="poteau">
              {CATEGORIES.map((c, i) => {
                const v = voies[i];
                return (
                  <li key={c.slug}>
                    <Link
                      to="/categorie/$slug"
                      params={{ slug: c.slug }}
                      className={`panneau voie-${i + 1} ${i % 2 ? "gauche" : ""}`}
                      style={step(i)}
                    >
                      <Cartouche n={i + 1} />
                      <span>
                        <b>{c.name}</b>
                        {v && v.count > 0 ? <i>{guidesLabel(v.count, v.minutes)}</i> : null}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>

      <ChoixVoie voies={voies} />

      {/* Ressources Cube */}
      {reco.length > 0 ? (
        <section aria-labelledby="gratuit" className="bg-paper-light py-17 md:py-26">
          <div className="container-wide">
            <div className="mb-14 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
              <h2 id="gratuit" className="titre-section max-w-[18ch]">
                Les aides gratuites de l'École Cube
              </h2>
              <p className="m-0 max-w-[40ch] text-lg leading-normal text-ink-soft italic">
                Liens partenaires : si vous vous inscrivez, je perçois une commission, sans surcoût
                pour vous.
              </p>
            </div>
            <ul className="m-0 grid list-none gap-x-12 gap-y-11 p-0 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
              {reco.map((c) => (
                <li
                  key={c.url}
                  className="grid grid-cols-[76px_minmax(0,1fr)] gap-x-5 gap-y-6 md:block"
                >
                  <Picto icon={RECO_ICONS[c.type] ?? "play"} date={c.date} />
                  <div className="md:mt-6">
                    <h3 className="m-0 text-2xl leading-[1.2]">{keepTogether(c.title)}</h3>
                    <p className="m-0 mt-1.5 text-[17px] font-semibold italic">
                      {c.tag.replace(" · ", ", ")}
                    </p>
                    <p className="m-0 mt-2.5 mb-3.5 text-lg leading-normal text-ink-soft">
                      {c.description}
                    </p>
                    <a
                      href={track(c.url, "accueil")}
                      rel="sponsored noopener"
                      target="_blank"
                      className="lien text-lg"
                    >
                      {c.cta}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Qui écrit, et le carnet de bord */}
      <section aria-labelledby="qui" className="container-wide py-17 md:py-26">
        <div className="grid items-start gap-x-18 gap-y-10 lg:grid-cols-[4fr_8fr]">
          <AuthorPhoto photoUrl={photoUrl ?? AUTHOR_PHOTO_PATH} />
          <div>
            <h2 id="qui" className="titre-section">
              Je m'appelle Matthieu. <br className="hidden sm:inline" />
              Je construis ce dont je parle.
            </h2>
            <div className="mt-6 flex max-w-[62ch] flex-col gap-4 text-xl leading-relaxed">
              <p className="m-0">
                Ingénieur BTP de formation, je suis responsable commercial et product builder, les
                deux à la fois. J'ai obtenu le titre Product Builder No-Code de l'École Cube
                (RNCP39108, niveau 6) en septembre 2025. Aujourd'hui, je transforme des besoins
                métiers en sites web, outils internes et automatisations.
              </p>
              <p className="m-0">
                Je ne vous dirai pas quelle école de formation IA choisir : je partage de
                l'information et mon parcours pour que vous décidiez vous-même.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-1 text-lg">
              <Link to="/a-propos" className="lien py-2">
                Mon parcours en détail
              </Link>
              <Link
                to="/$slug"
                params={{ slug: "bootcamp-product-builder-retour-experience" }}
                className="lien py-2"
              >
                Mon avis sur l'École Cube
              </Link>
              <Link to="/realisations" className="lien py-2">
                Ce que j'ai construit
              </Link>
              <a
                href={LINKEDIN_URL}
                rel="noopener me"
                target="_blank"
                className="lien inline-flex items-center gap-2 py-2"
              >
                <LinkedInIcon />
                Mon profil LinkedIn
              </a>
            </div>
          </div>
        </div>
        {carnet.length > 0 ? (
          <>
            <h3 id="carnet" className="m-0 mt-18 mb-6 text-[30px]">
              Ce que je construis en ce moment
            </h3>
            <ul className="m-0 list-none p-0">
              {carnet.map((c) => (
                <li
                  key={c.id}
                  className="grid items-center gap-x-10 gap-y-5 border-t-2 border-ink py-6 md:grid-cols-[320px_minmax(0,1fr)]"
                >
                  {c.image ? (
                    <img
                      src={c.image.src}
                      width={c.image.width}
                      height={c.image.height}
                      alt={`Aperçu du projet : ${c.texte}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-2/1 h-auto w-full rounded-md border border-rule object-cover"
                    />
                  ) : null}
                  <div className="md:col-start-2">
                    {c.date ? <p className="duree m-0 mb-1.5">{formatDateShort(c.date)}</p> : null}
                    <p className="m-0 max-w-[72ch] text-lg leading-relaxed">{c.texte}</p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      {/* Derniers guides */}
      <section aria-labelledby="derniers" className="container-wide pb-17 md:pb-26">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="derniers" className="titre-section">
            Derniers guides
          </h2>
          {totalArticles > articles.length ? (
            <span className="text-lg text-ink-soft">{totalArticles} guides au total</span>
          ) : null}
        </div>
        {articles.length > 0 ? (
          <GuideList articles={articles} label="Derniers guides publiés" />
        ) : (
          <EmptyState>Les premiers guides arrivent très bientôt.</EmptyState>
        )}
      </section>
    </PageFrame>
  );
}

/**
 * « Quelle voie est la vôtre ? »: pick a situation, read the first guides in order. Radio buttons
 * and CSS only (styles.css, `.choix`): the five itineraries are in the HTML for search engines, and
 * showing one restarts the animation of its rings.
 */
function ChoixVoie({ voies }: { voies: HomeData["voies"] }) {
  return (
    <section
      id="sujets"
      aria-labelledby="cat-titre"
      className="container-wide scroll-mt-20 py-17 md:py-26"
    >
      <div className="choix grid items-start gap-x-20 gap-y-12 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 id="cat-titre" className="titre-section">
            Quelle voie est la vôtre ?
          </h2>
          <p className="m-0 mt-4 mb-7 max-w-[42ch] text-lg leading-relaxed text-ink-soft">
            Choisissez ce qui vous ressemble le plus. L'itinéraire donne les guides dans l'ordre de
            lecture. Chaque voie correspond à une formation de l'École Cube.
          </p>
          <fieldset className="m-0 -mx-[18px] flex min-w-0 flex-col gap-1 border-0 p-0">
            <legend className="sr-only">Votre situation</legend>
            {CATEGORIES.map((c, i) => (
              <label key={c.slug} className="choix-option">
                <input type="radio" name="voie" id={`voie-${i + 1}`} defaultChecked={i === 0} />
                <Cartouche n={i + 1} />
                {c.besoin}
              </label>
            ))}
          </fieldset>
        </div>
        <div>
          {CATEGORIES.map((c, i) => {
            const v = voies[i];
            const n = i + 1;
            return (
              <div key={c.slug} className="choix-voie">
                <h3 className="m-0 mb-8 -ml-1">
                  <Link
                    to="/categorie/$slug"
                    params={{ slug: c.slug }}
                    className={`panneau voie-${n}`}
                  >
                    <Cartouche n={n} />
                    <span>
                      <b>{c.name}</b>
                      {v && v.count > 0 ? <i>{guidesLabel(v.count, v.minutes)}</i> : null}
                    </span>
                  </Link>
                </h3>
                {v && v.stops.length > 0 ? (
                  <ol className={`itineraire voie-${n}`}>
                    {v.stops.map((s, k) => (
                      <li key={s.slug} style={step(k)}>
                        <div className="flex items-baseline justify-between gap-4 md:gap-6">
                          <Link to="/$slug" params={{ slug: s.slug }}>
                            {keepTogether(s.title)}
                          </Link>
                          <span className="duree">{s.readingMinutes} min</span>
                        </div>
                        <p className="m-0 text-[17px] leading-normal text-ink-soft">{s.why}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="m-0 text-lg text-ink-soft">{c.description}</p>
                )}
                <p className="m-0 mt-7 ml-[58px] text-lg">
                  <Link to="/categorie/$slug" params={{ slug: c.slug }} className="lien">
                    {v && v.count > v.stops.length
                      ? `Voir les ${v.count} guides de la voie ${n}`
                      : `Voir toute la voie ${n}`}
                  </Link>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * The author photo; the local one becomes a silent loop when it comes near the screen, unless the
 * visitor prefers reduced motion. The video uses the same picture as its poster, so the swap is
 * invisible, and nothing is downloaded for visitors who never scroll that far.
 */
function AuthorPhoto({ photoUrl }: { photoUrl: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [loop, setLoop] = useState(false);
  const isLocal = photoUrl === AUTHOR_PHOTO_PATH;
  useEffect(() => {
    if (!isLocal || !box.current) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let near = false;
    const update = () => setLoop(near && !mq.matches);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        near = true;
        io.disconnect();
        update();
      },
      { rootMargin: "300px" },
    );
    io.observe(box.current);
    mq.addEventListener("change", update);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", update);
    };
  }, [isLocal]);

  const alt = `${AUTHOR_NAME}, l'auteur du guide, au travail`;
  const media = "block aspect-square w-full object-cover";
  return (
    <div
      ref={box}
      className="w-full max-w-[380px] overflow-hidden rounded-lg border-[5px] border-ink"
    >
      {loop ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={AUTHOR_PHOTO_WEBP}
          width={380}
          height={380}
          role="img"
          aria-label={alt}
          className={media}
        >
          <source src={AUTHOR_LOOP_WEBM} type="video/webm" />
          <source src={AUTHOR_LOOP_MP4} type="video/mp4" />
        </video>
      ) : (
        <picture>
          {isLocal ? (
            <>
              <source srcSet={AUTHOR_PHOTO_AVIF} type="image/avif" />
              <source srcSet={AUTHOR_PHOTO_WEBP} type="image/webp" />
            </>
          ) : null}
          <img src={photoUrl} alt={alt} width={380} height={380} loading="lazy" className={media} />
        </picture>
      )}
    </div>
  );
}
