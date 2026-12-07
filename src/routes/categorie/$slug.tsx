import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { track } from "@/lib/track";
import type React from "react";

import { ArticleCard } from "@/components/site/Cards";
import { Faq } from "@/components/site/Faq";
import { PageFrame } from "@/components/site/SiteChrome";
import { getCategoryData } from "@/lib/content.functions";
import {
  CATEGORIES,
  SITE_NAME,
  absUrl,
  categoryBySlug,
  formatDateFr,
  jsonLdScript,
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

const r = (deg: string) => ({ "--r": deg }) as React.CSSProperties;

function CategoryPage() {
  const { articles, ressources, slug, guide } = Route.useLoaderData();
  const category = categoryBySlug(slug)!;
  const index = CATEGORIES.findIndex((c) => c.slug === slug);
  const total = articles.length + (guide?.parcours.length ?? 0);

  return (
    <PageFrame activeSlug={slug}>
      <section className="container-wide flex flex-col gap-4 pt-2 pb-10">
        <nav aria-label="Fil d'Ariane" className="flex gap-2 text-sm text-muted-foreground">
          <Link to="/" className="text-muted-foreground">
            Accueil
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{category.name}</span>
        </nav>
        <p className="note settle m-0 mt-5 self-start text-[28px]" style={r("-2deg")}>
          voie n° {index + 1}
        </p>
        <h1 className="settle delay-1 m-0 max-w-[900px] text-[clamp(36px,4.8vw,58px)] leading-[1.04] tracking-[-0.03em]">
          {guide?.h1 ?? category.name}
        </h1>
        {guide ? (
          <div
            className="prose-article settle delay-2 max-w-[720px] text-xl leading-relaxed text-ink-soft"
            dangerouslySetInnerHTML={{ __html: guide.introHtml }}
          />
        ) : (
          <p className="settle delay-2 m-0 max-w-[680px] text-xl leading-relaxed text-ink-soft">
            {category.description}
          </p>
        )}
        <p className="m-0 text-sm text-muted-foreground">
          {total === 0 ? "Aucun guide pour l'instant" : `${total} guide${total > 1 ? "s" : ""}`}
          {guide ? ` · mis à jour le ${formatDateFr(guide.updated)}` : ""}
        </p>
      </section>

      {guide ? (
        <>
          {/* The matching École Cube programme */}
          <section aria-labelledby="formation" className="container-wide pb-12">
            <div
              className="tilt flex flex-wrap items-start justify-between gap-6 bg-ink px-7 py-7 text-paper shadow-[var(--shadow-card)] md:px-9"
              style={r("-0.4deg")}
            >
              <div className="flex max-w-[640px] flex-col gap-3">
                <span className="font-hand text-[26px] font-semibold text-[#f1a08f]">
                  La formation qui correspond
                </span>
                <h2 id="formation" className="m-0 font-serif text-[26px] leading-[1.15] text-paper">
                  {guide.cube.title}
                </h2>
                <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[16px] leading-relaxed text-[#e9e3d6]">
                  {guide.cube.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p className="m-0 text-[12px] text-[#b7af9f]">
                  Relevé sur le site de l'École Cube le 7 décembre 2026.
                </p>
              </div>
              <div className="flex flex-col items-start gap-3">
                {guide.cube.links.map((l, i) => (
                  <a
                    key={l.url}
                    href={track(l.url, "categorie")}
                    rel="sponsored noopener"
                    target="_blank"
                    className={`${i === 0 ? "btn-paper" : "font-semibold text-paper underline underline-offset-4"} min-h-[46px] text-sm`}
                  >
                    {l.label} ↗
                  </a>
                ))}
                <span className="text-[11px] text-[#b7af9f]">
                  Liens partenaires : commission sans surcoût pour vous
                </span>
              </div>
            </div>
          </section>

          {/* Main text */}
          <section aria-label={category.name} className="container-wide pb-16">
            <div
              className="prose-article max-w-[760px]"
              dangerouslySetInnerHTML={{ __html: guide.bodyHtml }}
            />
          </section>

          {/* Reading order */}
          {guide.parcours.length > 0 ? (
            <section
              aria-labelledby="parcours"
              className="container-wide flex flex-col gap-7 pb-16"
            >
              <div className="flex flex-col gap-2">
                <p className="note m-0 -rotate-1 self-start text-[24px]">dans cet ordre</p>
                <h2 id="parcours" className="m-0 text-[clamp(30px,3.2vw,38px)]">
                  Par où commencer ?
                </h2>
              </div>
              <div
                className="sheet relative max-w-[920px] px-6 pt-8 pb-4 md:px-10"
                style={r("-0.3deg")}
              >
                <div
                  aria-hidden="true"
                  className="tape tape-yellow top-[-10px] left-10 -rotate-2"
                />
                <ol className="m-0 list-none p-0">
                  {guide.parcours.map(({ article: a, why }, i) => (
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
                        <p className="m-0 text-base leading-relaxed text-ink-soft">{why}</p>
                        <p className="m-0 text-[13px] text-muted-foreground">
                          {a.readingMinutes} min
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          ) : null}
        </>
      ) : ressources ? (
        <section aria-label="Recommandation" className="container-wide pb-12">
          <a
            href={track(ressources.url, "categorie")}
            rel="sponsored noopener"
            target="_blank"
            className="tilt flex flex-wrap items-center justify-between gap-4 bg-ink px-7 py-6 text-paper no-underline shadow-[var(--shadow-card)]"
            style={r("-0.6deg")}
          >
            <span className="flex flex-col gap-1">
              <span className="font-hand text-[26px] font-semibold text-[#f1a08f]">
                Mon conseil pour démarrer
              </span>
              <span className="font-serif text-[22px] font-extrabold">
                Les masterclass gratuites de l'École Cube
              </span>
            </span>
            <span className="flex flex-col items-end gap-1">
              <span className="btn-paper min-h-[46px] text-sm">Voir les replays ↗</span>
              <span className="text-[11px] text-[#b7af9f]">Lien partenaire</span>
            </span>
          </a>
        </section>
      ) : null}

      {/* Other guides of the rubrique */}
      {articles.length > 0 ? (
        <section aria-labelledby="autres" className="container-wide flex flex-col gap-7 pb-16">
          {guide ? (
            <h2 id="autres" className="m-0 text-[clamp(26px,2.8vw,32px)]">
              Les autres guides de la rubrique
            </h2>
          ) : null}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6">
            {articles.map((a, i) => (
              <ArticleCard
                key={a.slug}
                article={a}
                index={i}
                showCategory={false}
                headingLevel={guide ? 3 : 2}
              />
            ))}
          </div>
        </section>
      ) : total === 0 ? (
        <section className="container-wide pb-24">
          <div className="postit tilt max-w-xl p-6" style={r("-1deg")}>
            <p className="note m-0 text-[26px] text-ink">
              Les guides de cette catégorie arrivent bientôt.
            </p>
          </div>
        </section>
      ) : null}

      {guide ? (
        <section className="container-wide flex max-w-[860px] flex-col gap-12 pb-24">
          {guide.faq.length > 0 ? <Faq items={guide.faq} /> : null}
          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-[22px]">Sources</h2>
            <div
              className="prose-article prose-compact text-[15px] text-ink-soft"
              dangerouslySetInnerHTML={{ __html: guide.sourcesHtml }}
            />
          </div>
        </section>
      ) : null}
    </PageFrame>
  );
}
