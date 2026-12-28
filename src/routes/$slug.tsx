import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { track } from "@/lib/track";
import { Fragment, useState } from "react";

import { GuideList, LinkedInIcon } from "@/components/site/Cards";
import { Faq } from "@/components/site/Faq";
import { Cartouche, Picto, voieNumber } from "@/components/site/Panneaux";
import { PageFrame } from "@/components/site/SiteChrome";
import { getArticle } from "@/lib/content.functions";
import { splitForVideos, youtubeEmbed, youtubeThumb, youtubeWatch } from "@/lib/video";
import {
  AUTHOR_NAME,
  AUTHOR_PHOTO_224,
  AUTHOR_PHOTO_224_AVIF,
  AUTHOR_PHOTO_80,
  AUTHOR_REF,
  LINKEDIN_URL,
  ORGANIZATION_ID,
  SITE_NAME,
  WEBSITE_ID,
  absUrl,
  siteEntitiesLd,
  categoryBySlug,
  formatDateFr,
  jsonLdScript,
  keepTogether,
  ogImageFor,
  pageHead,
} from "@/lib/site";

export const Route = createFileRoute("/$slug")({
  loader: async ({ params }) => {
    const article = await getArticle({ data: { slug: params.slug } });
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData: a }) => {
    if (!a)
      return {
        meta: [
          { title: `Page introuvable — ${SITE_NAME}` },
          { name: "robots", content: "noindex" },
        ],
      };
    const path = `/${a.slug}`;
    const title = a.metaTitle || `${a.title} — ${SITE_NAME}`;
    const description = a.metaDescription || a.excerpt;
    const category = a.categorySlug ? categoryBySlug(a.categorySlug) : undefined;
    const ld: unknown[] = [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${absUrl(path)}#article`,
        isPartOf: { "@id": WEBSITE_ID },
        headline: a.title,
        description,
        inLanguage: "fr-FR",
        mainEntityOfPage: absUrl(path),
        image: ogImageFor(a.categorySlug),
        ...(a.publishedAt ? { datePublished: a.publishedAt } : {}),
        ...(a.updatedAt ? { dateModified: a.updatedAt } : {}),
        author: AUTHOR_REF,
        publisher: { "@id": ORGANIZATION_ID },
        ...(a.category ? { articleSection: a.category } : {}),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: absUrl("/") },
          ...(category
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: category.name,
                  item: absUrl(`/categorie/${category.slug}`),
                },
              ]
            : []),
          { "@type": "ListItem", position: category ? 3 : 2, name: a.title, item: absUrl(path) },
        ],
      },
    ];
    ld.push({ "@context": "https://schema.org", "@graph": siteEntitiesLd() });
    for (const v of a.videos) {
      ld.push({
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: v.title,
        description: v.description,
        thumbnailUrl: youtubeThumb(v.youtubeId),
        uploadDate: v.publishedAt ?? a.publishedAt ?? a.updatedAt ?? undefined,
        embedUrl: youtubeEmbed(v.youtubeId),
        url: youtubeWatch(v.youtubeId),
        inLanguage: "fr-FR",
      });
    }
    if (a.faq.length > 0) {
      ld.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: a.faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answerText },
        })),
      });
    }
    const head = pageHead({
      title,
      description,
      path,
      image: ogImageFor(a.categorySlug),
      type: "article",
    });
    return {
      ...head,
      meta: [
        ...head.meta,
        ...(a.publishedAt ? [{ property: "article:published_time", content: a.publishedAt }] : []),
        ...(a.updatedAt ? [{ property: "article:modified_time", content: a.updatedAt }] : []),
      ],
      scripts: ld.map(jsonLdScript),
    };
  },
  component: ArticlePage,
});

function ArticlePage() {
  const a = Route.useLoaderData();
  const category = a.categorySlug ? categoryBySlug(a.categorySlug) : undefined;
  const n = voieNumber(a.categorySlug);

  return (
    <PageFrame activeSlug={a.categorySlug ?? undefined}>
      <div className="container-wide pt-7 pb-20 md:pb-26">
        <nav
          aria-label="Fil d'Ariane"
          className="mb-10 flex flex-wrap items-center gap-2.5 text-base md:mb-13"
        >
          <Link to="/" className="underline underline-offset-4">
            Accueil
          </Link>
          {category ? (
            <>
              <span aria-hidden="true">/</span>
              <Cartouche n={n} className="h-7 min-w-7 text-base" />
              <Link
                to="/categorie/$slug"
                params={{ slug: category.slug }}
                className="underline underline-offset-4"
              >
                {category.name}
              </Link>
            </>
          ) : null}
          {a.place ? (
            <span className="duree text-base text-ink-soft">
              guide {a.place.position} sur {a.place.total}
            </span>
          ) : null}
        </nav>

        <header>
          <h1 className="m-0 max-w-[20ch] text-[clamp(38px,4.8vw,68px)] leading-none tracking-[-0.03em]">
            {keepTogether(a.title)}
          </h1>
          <div className="mt-8 mb-12 flex items-center gap-4 md:mb-15">
            <img
              src={AUTHOR_PHOTO_80}
              alt=""
              width={56}
              height={56}
              className="block h-14 w-14 shrink-0 rounded-md border-2 border-ink object-cover"
            />
            <p className="m-0 text-base leading-[1.45]">
              Par{" "}
              <Link to="/a-propos" className="font-extrabold text-ink">
                {AUTHOR_NAME}
              </Link>
              , responsable commercial et product builder
              <br />
              {a.updatedAt ? (
                <>
                  Mis à jour le <time dateTime={a.updatedAt}>{formatDateFr(a.updatedAt)}</time>
                  {a.publishedAt && a.publishedAt !== a.updatedAt
                    ? `, publié le ${formatDateFr(a.publishedAt)}`
                    : ""}
                  ,{" "}
                </>
              ) : null}
              {a.readingMinutes} min de lecture
            </p>
          </div>
        </header>

        <div className="grid items-start gap-x-24 gap-y-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="flex max-w-[740px] min-w-0 flex-col gap-12">
            <div className="flex flex-col gap-5">
              {a.excerpt ? (
                <p className="m-0 text-[22px] leading-[1.45] font-semibold md:text-[25px]">
                  {a.excerpt}
                </p>
              ) : null}
              <p role="note" className="m-0 text-base leading-normal text-ink-soft italic">
                Cet article contient des liens partenaires vers l'École Cube : si vous vous
                inscrivez par ces liens, je touche une commission, sans surcoût pour vous.
              </p>
            </div>

            <ArticleBody html={a.html} videos={a.videos} />

            {a.dansMonCasHtml ? (
              <aside
                aria-labelledby="mon-cas"
                className={`teinte voie-${n} px-6 pt-8 pb-7 md:px-9`}
              >
                <h2 id="mon-cas" className="m-0 text-[30px]">
                  Dans mon cas
                </h2>
                <div
                  className="prose-article mt-3.5"
                  dangerouslySetInnerHTML={{ __html: a.dansMonCasHtml }}
                />
              </aside>
            ) : null}

            {a.principal ? (
              <section
                aria-labelledby="ressource"
                className="rounded-lg border-[5px] border-ink px-6 pt-7 pb-6 md:px-8"
              >
                <h2 id="ressource" className="m-0 text-[26px]">
                  Ressource offerte
                </h2>
                <p className="m-0 mt-3 text-lg leading-normal">
                  {a.masterclass
                    ? `L'École Cube propose des masterclass gratuites en replay, dont une sur ce sujet : « ${a.masterclass} ».`
                    : "Pour creuser la pratique, l'École Cube met à disposition ses programmes détaillés, ses grilles de financement (dont le CPF) et des masterclass en replay."}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a
                    href={track(a.principal.url, "encadre")}
                    rel="sponsored noopener"
                    target="_blank"
                    className="btn-ink w-full sm:w-auto"
                  >
                    {a.principal.label}
                  </a>
                  {a.secondaire ? (
                    <a
                      href={track(a.secondaire.url, "encadre")}
                      rel="sponsored noopener"
                      target="_blank"
                      className="lien py-2 text-ink"
                    >
                      {a.secondaire.label}
                    </a>
                  ) : null}
                </div>
                <p className="m-0 mt-3 text-[15px] text-ink-soft italic">Liens partenaires</p>
              </section>
            ) : null}

            {category && a.place ? (
              <nav aria-labelledby="etape">
                <h2 id="etape" className="m-0 mb-5 text-[30px]">
                  {a.place.next
                    ? `Prochaine étape de la voie ${n}`
                    : `Vous êtes au bout de la voie ${n}`}
                </h2>
                {a.place.next ? (
                  <Link
                    to="/$slug"
                    params={{ slug: a.place.next.slug }}
                    className={`panneau voie-${n} min-h-28`}
                  >
                    <Cartouche n={n} />
                    <span>
                      <b>{keepTogether(a.place.next.title)}</b>
                      <i>
                        Guide {a.place.position + 1} sur {a.place.total},{" "}
                        {a.place.next.readingMinutes} min
                      </i>
                    </span>
                  </Link>
                ) : (
                  <Link to="/" hash="sujets" className={`panneau gauche voie-${n} min-h-28`}>
                    <Cartouche n={n} />
                    <span>
                      <b>Choisir une autre voie</b>
                      <i>Retour aux 5 itinéraires</i>
                    </span>
                  </Link>
                )}
              </nav>
            ) : null}

            {a.faq.length > 0 ? <Faq items={a.faq} /> : null}

            <AuthorBox withCube={a.cubeBox} />

            {a.sourcesHtml ? (
              <section aria-labelledby="sources">
                <h2 id="sources" className="m-0 mb-3 text-2xl">
                  Sources
                </h2>
                <div
                  className="prose-article prose-compact text-base text-ink-soft"
                  dangerouslySetInnerHTML={{ __html: a.sourcesHtml }}
                />
              </section>
            ) : null}
          </article>

          {/* Only the last block sticks: with a long table of contents, both together are taller
              than the screen and the adviser's button would stay out of reach. */}
          <div className="contents lg:flex lg:flex-col lg:gap-12 lg:self-stretch">
            {a.toc.length > 1 ? (
              <nav
                aria-labelledby="sommaire"
                className={`order-first ${a.rdv ? "" : "lg:sticky lg:top-24"}`}
              >
                <h2 id="sommaire" className="m-0 mb-2 border-b-[3px] border-ink pb-3.5 text-2xl">
                  Dans ce guide
                </h2>
                {a.toc.map((t) => (
                  <a
                    key={t.id}
                    href={`#${t.id}`}
                    className="block pt-2.5 pb-2 text-[17px] leading-[1.35] text-ink no-underline hover:text-ink hover:underline"
                  >
                    {keepTogether(t.text)}
                  </a>
                ))}
              </nav>
            ) : null}
            {a.rdv ? (
              <aside
                aria-labelledby="hesitez"
                className={`teinte voie-${n} p-6 lg:sticky lg:top-24`}
              >
                <Picto icon="tel" />
                <h2 id="hesitez" className="m-0 mt-6 text-2xl">
                  Vous hésitez ?
                </h2>
                <p className="m-0 mt-2.5 mb-4 text-[17px] leading-relaxed">
                  Un conseiller de l'École Cube vous aide à choisir et à financer votre formation.
                  C'est gratuit.
                </p>
                <a
                  href={track(a.rdv.url, "encadre")}
                  rel="sponsored noopener"
                  target="_blank"
                  className="btn-ink w-full"
                >
                  Prendre rendez-vous
                </a>
                {a.ressources ? (
                  <p className="m-0 mt-4">
                    <a
                      href={track(a.ressources.url, "encadre")}
                      rel="sponsored noopener"
                      target="_blank"
                      className="lien text-ink"
                    >
                      Ou regarder un replay gratuit
                    </a>
                  </p>
                ) : null}
                <p className="m-0 mt-3 text-[15px] text-ink-soft italic">Liens partenaires</p>
              </aside>
            ) : null}
          </div>
        </div>
      </div>

      {a.related.length > 0 ? (
        <section aria-labelledby="lies" className="bg-paper-light py-16 md:py-20">
          <div className="container-wide">
            <h2 id="lies" className="titre-section mb-8">
              À lire aussi
            </h2>
            <GuideList articles={a.related} />
          </div>
        </section>
      ) : null}
    </PageFrame>
  );
}

/** Why the author recommends the school, in his own words. */
const RAISONS = [
  {
    titre: "Une promo, pas une plateforme :",
    texte:
      "en bootcamp, on échange tous les jours avec ses collègues de promo dans une classe virtuelle (WorkAdventure).",
  },
  {
    titre: "Des mentors chaque jour :",
    texte: "quand on est bloqué, on n'attend pas la semaine suivante.",
  },
  {
    titre: "Une école qui écoute :",
    texte:
      "elle a fait évoluer son bootcamp à partir des retours des élèves, avec un projet fil rouge mené pendant l'acquisition des nouvelles compétences.",
  },
];

function AuthorBox({ withCube }: { withCube: boolean }) {
  return (
    <aside aria-labelledby="auteur" className="border-t-[3px] border-ink pt-6 text-lg sm:flow-root">
      <picture>
        <source srcSet={AUTHOR_PHOTO_224_AVIF} type="image/avif" />
        <img
          src={AUTHOR_PHOTO_224}
          alt={AUTHOR_NAME}
          width={150}
          height={150}
          loading="lazy"
          className="mb-5 block h-[120px] w-[120px] rounded-lg border-[3px] border-ink object-cover sm:float-right sm:mb-4 sm:ml-7 sm:h-[150px] sm:w-[150px]"
        />
      </picture>
      <h2 id="auteur" className="m-0 mb-3 text-[26px]">
        {withCube ? "Ce que l'École Cube m'a apporté" : "L'auteur"}
      </h2>
      {withCube ? (
        <>
          <p className="m-0 leading-[1.65]">
            Ingénieur BTP de formation, je suis responsable commercial et product builder certifié
            par l'École Cube (RNCP niveau 6) : j'allie les deux au quotidien. J'y ai appris une
            méthode qui a fait de moi un expert en automatisation et qui permet de décrypter les
            étapes du développement. Aujourd'hui, je crée des sites web et j'améliore les process
            des entreprises. Je ne vous dirai pas quelle école de formation IA choisir : je partage
            de l'information et mon parcours pour que vous décidiez vous-même.
          </p>
          <ul className="m-0 mt-4 flex list-disc flex-col gap-2 pl-5 leading-[1.6] marker:text-link">
            {RAISONS.map((r) => (
              <li key={r.titre}>
                <strong>{r.titre}</strong> {r.texte}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="m-0 leading-[1.65]">
          Je suis Matthieu Audineau, ingénieur BTP de formation, responsable commercial et product
          builder certifié (titre RNCP Product builder no-code, niveau 6) : j'allie les deux au
          quotidien. Je crée des sites web et j'améliore les process des entreprises. Je ne vous
          dirai pas quelle école de formation IA choisir : je partage de l'information et mon
          parcours pour que vous décidiez vous-même.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-x-7 gap-y-1">
        <Link to="/a-propos" className="lien py-1.5">
          Mon parcours
        </Link>
        <a
          href={LINKEDIN_URL}
          rel="noopener me"
          target="_blank"
          className="lien inline-flex items-center gap-2 py-1.5"
        >
          <LinkedInIcon />
          Mon profil LinkedIn
        </a>
      </div>
    </aside>
  );
}

type ShortItem = { youtubeId: string; title: string };

/**
 * Article text with its Shorts beside it. Desktop: each video floats on the right of its
 * part of the text (the intro for the first one), and the text wraps around it. Mobile:
 * the video comes right after that part (flex order), so the written answer stays first.
 */
function ArticleBody({ html, videos }: { html: string; videos: ShortItem[] }) {
  if (videos.length === 0) {
    return <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} />;
  }
  const { parts, placed } = splitForVideos(html, videos.length);
  const extra = videos.slice(placed);
  return (
    <>
      <div className="flex flex-col md:flow-root">
        {parts.map((part, i) => {
          const video = part.video === null ? null : videos[part.video];
          return (
            <Fragment key={i}>
              {video ? (
                <aside
                  aria-label="En vidéo"
                  style={{ order: 2 * i + 1 }}
                  className={`mx-auto mt-8 w-[62%] max-w-[240px] md:float-right md:mr-0 md:mb-5 md:ml-8 md:w-[210px] ${
                    i > 0 ? "md:mt-[3.8rem]" : "md:mt-1"
                  }`}
                >
                  <p className="m-0 mb-2 text-[17px] font-extrabold">
                    {i === 0 ? "L'essentiel en vidéo" : "En vidéo"}
                  </p>
                  <ShortPlayer video={video} />
                </aside>
              ) : null}
              <div
                className="prose-article"
                style={{ order: 2 * i, ...(i > 0 ? { marginTop: "3.8rem" } : {}) }}
                dangerouslySetInnerHTML={{ __html: part.html }}
              />
            </Fragment>
          );
        })}
      </div>
      {extra.length > 0 ? <Shorts videos={extra} /> : null}
    </>
  );
}

/** Shorts that found no place beside the text, shown together after the article body. */
function Shorts({ videos }: { videos: ShortItem[] }) {
  return (
    <section aria-label="En vidéo" className="flex flex-col gap-3">
      <h2 className="m-0 text-[26px]">Aussi en vidéo</h2>
      <div className="grid max-w-[520px] grid-cols-2 gap-4">
        {videos.map((v) => (
          <ShortPlayer key={v.youtubeId} video={v} />
        ))}
      </div>
    </section>
  );
}

/**
 * Click-to-load YouTube player: only a static thumbnail until the visitor clicks, so no
 * YouTube script or cookie is loaded before that (privacy-enhanced youtube-nocookie.com).
 */
function ShortPlayer({ video }: { video: ShortItem }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-md bg-ink">
      {playing ? (
        <iframe
          src={`${youtubeEmbed(video.youtubeId)}?autoplay=1&rel=0&playsinline=1`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Lire la vidéo : ${video.title}`}
          className="group absolute inset-0 h-full w-full cursor-pointer border-0 p-0"
        >
          <img
            src={youtubeThumb(video.youtubeId)}
            alt=""
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.visibility = "hidden";
            }}
            className="h-full w-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink group-hover:bg-sky"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-10 pb-3 text-left text-sm leading-snug font-semibold text-white">
            {video.title}
          </span>
        </button>
      )}
    </div>
  );
}
