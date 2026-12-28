import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { track } from "@/lib/track";

import { EmptyState, GuideList } from "@/components/site/Cards";
import { Faq } from "@/components/site/Faq";
import { Cartouche, guidesLabel, step, voieNumber } from "@/components/site/Panneaux";
import { PageFrame } from "@/components/site/SiteChrome";
import { getCategoryData } from "@/lib/content.functions";
import {
  SITE_NAME,
  absUrl,
  categoryBySlug,
  formatDateFr,
  jsonLdScript,
  keepTogether,
  ogImageFor,
  pageHead,
} from "@/lib/site";

export const Route = createFileRoute("/categorie/$slug")({
  loader: async ({ params }) => {
    const category = categoryBySlug(params.slug);
    if (!category) throw notFound();
    const data = await getCategoryData({ data: { slug: category.slug } });
    return { ...data, slug: category.slug };
  },
  head: ({ loaderData }) => {
    const category = loaderData ? categoryBySlug(loaderData.slug) : undefined;
    if (!category)
      return {
        meta: [
          { title: `Page introuvable — ${SITE_NAME}` },
          { name: "robots", content: "noindex" },
        ],
      };
    const path = `/categorie/${category.slug}`;
    const guide = loaderData?.guide;
    const ld: unknown[] = [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: absUrl("/") },
          { "@type": "ListItem", position: 2, name: category.name, item: absUrl(path) },
        ],
      },
    ];
    if (guide && guide.faq.length > 0) {
      ld.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: guide.faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answerText },
        })),
      });
    }
    return {
      ...pageHead({
        title: guide?.metaTitle ?? `${category.name} : les guides — ${SITE_NAME}`,
        description: guide?.metaDescription ?? category.metaDescription,
        path,
        image: ogImageFor(category.slug),
      }),
      scripts: ld.map((d) => jsonLdScript(d)),
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { articles, ressources, slug, guide } = Route.useLoaderData();
  const category = categoryBySlug(slug)!;
  const n = voieNumber(slug);
  const parcours = guide?.parcours ?? [];
  const all = [...parcours.map((p) => p.article), ...articles];
  const first = all[0];
  // White and yellow signs need the dark button.
  const button = n === 3 || n === 5 ? "btn-ink" : "btn-paper";

  return (
    <PageFrame activeSlug={slug}>
      <section className={`bandeau voie-${n}`}>
        <div className="container-wide pt-7 pb-14 md:pb-20">
          <nav aria-label="Fil d'Ariane" className="mb-10 flex flex-wrap gap-2 text-base md:mb-13">
            <Link to="/" className="underline underline-offset-4">
              Accueil
            </Link>
            <span aria-hidden="true">/</span>
            <span>{category.name}</span>
          </nav>
          <div className="grid items-end gap-x-18 gap-y-9 lg:grid-cols-[8fr_4fr]">
            <div>
              <Cartouche
                n={n}
                className="mb-7 h-[72px] min-w-[72px] rounded-[9px] border-4 pt-[7px] text-[46px]"
              />
              <h1 className="m-0 text-[clamp(38px,4.8vw,68px)] leading-none tracking-[-0.03em]">
                {keepTogether(guide?.h1 ?? category.name)}
              </h1>
              {guide ? (
                <div
                  className="prose-article mt-6 max-w-[62ch] text-xl leading-[1.55]"
                  dangerouslySetInnerHTML={{ __html: guide.introHtml }}
                />
              ) : (
                <p className="m-0 mt-6 max-w-[62ch] text-xl leading-[1.55]">
                  {category.description}
                </p>
              )}
            </div>
            <div>
              <p className="m-0 text-[30px] leading-[1.2] font-black">
                {all.length > 0
                  ? guidesLabel(
                      all.length,
                      all.reduce((sum, a) => sum + a.readingMinutes, 0),
                    )
                  : "Aucun guide pour l'instant"}
              </p>
              {guide ? (
                <p className="m-0 mt-2 text-lg italic">
                  Mis à jour le {formatDateFr(guide.updated)}
                </p>
              ) : null}
              {first ? (
                <Link
                  to="/$slug"
                  params={{ slug: first.slug }}
                  className={`${button} mt-6 w-full text-lg sm:w-auto`}
                >
                  Commencer par le premier guide
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="container-wide grid items-start gap-x-22 gap-y-14 py-17 md:py-26 lg:grid-cols-[7fr_5fr]">
        <div className="min-w-0">
          {parcours.length > 0 ? (
            <section aria-labelledby="parcours">
              <h2 id="parcours" className="titre-section mb-10">
                L'itinéraire
              </h2>
              <ol className={`itineraire voie-${n}`}>
                {parcours.map(({ article: a, why }, i) => (
                  <li key={a.slug} style={step(i)}>
                    <div className="flex items-baseline justify-between gap-4 md:gap-6">
                      <h3 className="m-0 text-[21px] leading-[1.3] tracking-normal">
                        <Link to="/$slug" params={{ slug: a.slug }}>
                          {keepTogether(a.title)}
                        </Link>
                      </h3>
                      <span className="duree">{a.readingMinutes} min</span>
                    </div>
                    <p className="m-0 text-[17px] leading-normal text-ink-soft">{why}</p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          {articles.length > 0 ? (
            <section aria-labelledby="autres" className={parcours.length > 0 ? "mt-16" : ""}>
              <h2 id="autres" className="m-0 mb-6 text-[clamp(26px,2.8vw,32px)]">
                {parcours.length > 0 ? "Les autres guides de la rubrique" : "Les guides"}
              </h2>
              <GuideList articles={articles} />
            </section>
          ) : null}
          {all.length === 0 ? (
            <EmptyState>Les guides de cette rubrique arrivent bientôt.</EmptyState>
          ) : null}
        </div>

        {guide ? (
          <section
            aria-labelledby="formation"
            className="rounded-lg border-[5px] border-ink px-6 pt-8 pb-7 md:px-8"
          >
            <h2 id="formation" className="m-0 text-[32px]">
              La formation qui correspond
            </h2>
            <p className="m-0 mt-3.5 text-[19px] leading-[1.4] font-bold">{guide.cube.title}</p>
            <ul className="m-0 mt-5 list-none p-0">
              {guide.cube.facts.map((f) => (
                <li key={f} className="border-t-2 border-ink pt-3 pb-2.5 text-lg leading-[1.4]">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-3.5 flex flex-col items-center gap-3.5">
              {guide.cube.links.map((l, i) => (
                <a
                  key={l.url}
                  href={track(l.url, "categorie")}
                  rel="sponsored noopener"
                  target="_blank"
                  className={i === 0 ? "btn-ink w-full text-lg" : "lien py-1 text-lg text-ink"}
                >
                  {l.label}
                </a>
              ))}
            </div>
            <p className="m-0 mt-4 text-[15px] leading-[1.45] text-ink-soft">
              Liens partenaires : commission sans surcoût pour vous. Informations relevées sur le
              site de l'École Cube le 7 décembre 2026.
            </p>
          </section>
        ) : ressources ? (
          <section
            aria-labelledby="formation"
            className="rounded-lg border-[5px] border-ink px-6 pt-8 pb-7 md:px-8"
          >
            <h2 id="formation" className="m-0 text-[32px]">
              Les masterclass gratuites de l'École Cube
            </h2>
            <a
              href={track(ressources.url, "categorie")}
              rel="sponsored noopener"
              target="_blank"
              className="btn-ink mt-6 w-full text-lg"
            >
              Voir les replays
            </a>
            <p className="m-0 mt-3 text-[15px] text-ink-soft">Lien partenaire</p>
          </section>
        ) : null}
      </div>

      {guide ? (
        <>
          <section aria-label={category.name} className="bg-paper-light py-17 md:py-26">
            <div className="container-wide">
              <div
                className="prose-article max-w-[760px]"
                dangerouslySetInnerHTML={{ __html: guide.bodyHtml }}
              />
            </div>
          </section>
          <section className="container-wide py-17 md:py-26">
            <div className="flex max-w-[860px] flex-col gap-14">
              {guide.faq.length > 0 ? <Faq items={guide.faq} /> : null}
              <div>
                <h2 className="m-0 mb-3 text-2xl">Sources</h2>
                <div
                  className="prose-article prose-compact text-base text-ink-soft"
                  dangerouslySetInnerHTML={{ __html: guide.sourcesHtml }}
                />
              </div>
            </div>
          </section>
        </>
      ) : null}
    </PageFrame>
  );
}
