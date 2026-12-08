import { Link, createFileRoute } from "@tanstack/react-router";
import type React from "react";

import { ShortOverlay } from "@/components/short-overlay";
import { PageFrame } from "@/components/site/SiteChrome";
import { type RealisationCard, getRealisationsData } from "@/lib/content.functions";
import { pageHead } from "@/lib/site";
import { track } from "@/lib/track";

const TITLE = "Ce que j'ai construit en appliquant ma formation IA";
const DESCRIPTION =
  "Mes projets no-code et IA depuis ma certification Product Builder (RNCP39108) : Airtable, Make, n8n, Claude, et la compétence que chacun m'a demandée.";
/** My services site: the only bridge from this page to paid work. */
const OPTIMATT_URL = "https://optimatt.fr";

export const Route = createFileRoute("/realisations")({
  head: () => pageHead({ title: TITLE, description: DESCRIPTION, path: "/realisations" }),
  loader: () => getRealisationsData(),
  component: Realisations,
});

function Bloc({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <div className="mt-4">
      <p className="m-0 text-[13px] font-semibold uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="m-0 mt-1 whitespace-pre-line text-[17px] leading-relaxed">{text}</p>
    </div>
  );
}

function Carte({ r, lienSurImage = false }: { r: RealisationCard; lienSurImage?: boolean }) {
  // When the illustration beside the card is clickable, it replaces the "Voir le projet" button.
  const lien = lienSurImage ? null : r.lien;
  return (
    <article className="sheet relative isolate flex flex-col overflow-hidden">
      {r.image && (
        <img
          src={`/img/realisations/${r.image}`}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute -right-6 -bottom-6 -z-10 h-[78%] w-[58%] object-contain object-right-bottom opacity-[0.13] select-none"
        />
      )}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="m-0 text-[clamp(22px,2.4vw,27px)] leading-tight">{r.projet}</h3>
        {r.outils.length > 0 && (
          <ul aria-label="Outils utilisés" className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
            {r.outils.map((o) => (
              <li
                key={o}
                className="rounded-full border border-rule px-3 py-0.5 text-[14px] text-ink-soft"
              >
                {o}
              </li>
            ))}
          </ul>
        )}
        <Bloc label="Le problème" text={r.probleme} />
        <Bloc label="Ce que j'ai construit" text={r.construit} />
        <Bloc label="Le résultat" text={r.resultat} />
        <Bloc label="Ce que la formation m'a apporté" text={r.formation} />
        <p className="m-0 mt-auto flex flex-wrap gap-3 pt-5">
          {lien && (
            <a href={lien} target="_blank" rel="noopener" className="btn-outline text-[15px]">
              Voir le projet
            </a>
          )}
          {r.cube.map((c) => (
            <a
              key={c.url}
              href={track(c.url, "realisations")}
              rel="sponsored noopener"
              title={`École Cube : ${c.label}`}
              className="btn-outline text-[15px]"
            >
              {c.cta.startsWith("La masterclass") ? c.cta : "Apprendre à le faire avec Cube ↗"}
            </a>
          ))}
        </p>
      </div>
    </article>
  );
}

function Illustration({ r }: { r: RealisationCard }) {
  return (
    <img
      src={`/img/realisations/${r.illustration}`}
      alt={`Capture d'écran du projet « ${r.projet} »`}
      loading="lazy"
      decoding="async"
      className="block max-h-[520px] w-full bg-paper object-contain"
    />
  );
}

/** Silent square animation shown beside a card that has no screenshot (attachment "Vidéo"). */
function VideoCarree({ r, imageFirst }: { r: RealisationCard; imageFirst: boolean }) {
  return (
    <figure
      className={`tilt mx-1 my-0 sm:mx-0 ${imageFirst ? "lg:order-1" : ""}`}
      style={{ "--r": imageFirst ? "-1deg" : "1deg" } as React.CSSProperties}
    >
      <div className="sheet relative mx-auto max-w-[520px] p-2.5">
        <div
          aria-hidden="true"
          className={`tape tape-yellow top-[-10px] ${imageFirst ? "right-8 rotate-3" : "left-8 -rotate-3"}`}
        />
        <video
          src={r.video ?? undefined}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={`Animation du projet « ${r.projet} »`}
          className="block aspect-square w-full bg-paper object-contain"
        />
      </div>
    </figure>
  );
}

/** One project per row: the card on one side, its screenshot or video on the other, alternating. */
function LigneProjet({ r, index }: { r: RealisationCard; index: number }) {
  const imageFirst = index % 2 === 1;
  if (!r.illustration) {
    if (!r.video) return <Carte r={r} />;
    return (
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
        <div className={imageFirst ? "lg:order-2" : undefined}>
          <Carte r={r} />
        </div>
        <VideoCarree r={r} imageFirst={imageFirst} />
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
      <div className={imageFirst ? "lg:order-2" : undefined}>
        <Carte r={r} lienSurImage={!!r.lien} />
      </div>
      <figure
        className={`tilt mx-1 my-0 sm:mx-0 ${imageFirst ? "lg:order-1" : ""}`}
        style={{ "--r": imageFirst ? "-1deg" : "1deg" } as React.CSSProperties}
      >
        <div className="sheet relative p-2.5">
          <div
            aria-hidden="true"
            className={`tape tape-yellow top-[-10px] ${imageFirst ? "right-8 rotate-3" : "left-8 -rotate-3"}`}
          />
          {r.lien ? (
            <a
              href={r.lien}
              target="_blank"
              rel="noopener"
              title={`Voir le projet « ${r.projet} »`}
              className="group block"
            >
              <Illustration r={r} />
              <span className="absolute right-4 bottom-4 rounded-full bg-ink px-3 py-1 text-[14px] font-semibold text-paper shadow-[var(--shadow-card)] transition-transform group-hover:-translate-y-0.5">
                Voir le projet →
              </span>
            </a>
          ) : (
            <Illustration r={r} />
          )}
          {r.video && <ShortOverlay src={r.video} projet={r.projet} left={imageFirst} />}
        </div>
      </figure>
    </div>
  );
}

function Realisations() {
  const { items } = Route.useLoaderData();

  return (
    <PageFrame>
      <section className="container-wide max-w-[780px] pt-12 md:pt-16">
        <p className="note m-0 -rotate-2 text-[28px]">mes projets</p>
        <h1 className="mt-3 mb-6 text-[clamp(36px,5vw,56px)] leading-[1.05]">
          Ce que j'ai construit en appliquant la formation
        </h1>
        <div className="prose-article">
          <p>
            Depuis ma certification Product Builder No-Code (RNCP39108, septembre 2025), j'applique
            chaque semaine ce que la formation m'a appris : structurer une base dans Airtable,
            automatiser avec Make et n8n, construire des outils avec l'IA. Voici{" "}
            {items.length > 0 ? `${items.length} projets` : "mes projets"}, avec la compétence
            qu'ils m'ont demandée.
          </p>
        </div>
      </section>

      {items.length === 0 ? (
        <section className="container-wide max-w-[780px] pt-10">
          <p className="text-[17px] text-ink-soft">Les études de cas arrivent très bientôt.</p>
        </section>
      ) : (
        <section aria-label="Projets" className="container-wide pt-12">
          <div className="flex flex-col gap-12 lg:gap-16">
            {items.map((r, i) => (
              <LigneProjet key={r.id} r={r} index={i} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="et-vous" className="container-wide max-w-[780px] pt-16 pb-16">
        <h2 id="et-vous" className="m-0 text-[30px]">
          Et vous ?
        </h2>
        <p className="m-0 mt-4 text-[18px] leading-relaxed">
          Pour apprendre à construire ce genre de projet vous-même, les{" "}
          <Link to="/" hash="sujets">
            5 voies de formation
          </Link>{" "}
          sont là. Ces projets sont aussi des prestations : si vous préférez me confier le vôtre,
          c'est sur <a href={OPTIMATT_URL}>optimatt.fr</a>.
        </p>
      </section>
    </PageFrame>
  );
}
