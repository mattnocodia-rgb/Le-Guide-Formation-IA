import { Link, createFileRoute } from "@tanstack/react-router";
import type React from "react";

import { Animation } from "@/components/animation";
import { PageFrame } from "@/components/site/SiteChrome";
import { type RealisationCard, getRealisationsData } from "@/lib/content.functions";
import { pageHead } from "@/lib/site";
import { track } from "@/lib/track";

const TITLE = "Ce que j'ai construit en appliquant ma formation IA";
const DESCRIPTION =
  "Mes projets no-code et IA depuis ma certification Product Builder (RNCP39108) : Airtable, Make, n8n, Claude, et la compétence que chacun m'a demandée.";
/** My services site: the only bridge from this page to paid work. */
const OPTIMATT_URL = "https://optimatt.fr";

/**
 * Animations shown instead of the screenshot named in Airtable (field « Illustration »): the
 * MP4 and its first image (same name in .webp) sit in public/img/realisations/. A project without
 * a screenshot is found by its Airtable record id; its animation then replaces the field « Vidéo ».
 */
const ANIMATIONS: Record<string, { name: string; ratio: string; label: string }> = {
  "endo-moteur.webp": {
    name: "endo-anime",
    ratio: "aspect-[960/896]",
    label: "L'application Endo-sérénité photographie un repas puis affiche ses notes",
  },
  "rename-photo.webp": {
    name: "rename-photo-anime",
    ratio: "aspect-video",
    label: "Rename Photo lit la date, la ville et le lieu d'une photo, puis la renomme",
  },
  "le-guide-formation-ia.webp": {
    name: "guide-anime",
    ratio: "aspect-[5/3]",
    label: "L'accueil du guide et son poteau de panneaux en 3D",
  },
  // Un CRM qui se remplit seul
  rec2zkiWLnJvwN9Eq: {
    name: "crm-anime",
    ratio: "aspect-square",
    label: "Un prospect réserve un créneau et sa fiche se remplit seule dans le CRM",
  },
  // Gestion événementielle
  recSkh6aJzNowzo9t: {
    name: "evenement-anime",
    ratio: "aspect-square",
    label: "Le parcours d'un invité, de sa candidature au scan de son billet",
  },
};

export const Route = createFileRoute("/realisations")({
  head: () => pageHead({ title: TITLE, description: DESCRIPTION, path: "/realisations" }),
  loader: () => getRealisationsData(),
  component: Realisations,
});

function Bloc({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <div className="mt-4">
      <p className="m-0 text-[15px] font-extrabold text-ink-soft">{label}</p>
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
          className="pointer-events-none absolute -right-6 -bottom-6 -z-10 h-[78%] w-[58%] object-contain object-right-bottom opacity-[0.13] grayscale select-none"
        />
      )}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="m-0 text-[clamp(22px,2.4vw,27px)] leading-tight">{r.projet}</h3>
        {r.outils.length > 0 && (
          <ul aria-label="Outils utilisés" className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
            {r.outils.map((o) => (
              <li
                key={o}
                className="rounded-sm border border-rule px-2.5 py-0.5 text-[15px] text-ink-soft"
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

/** Link to the live project, at the right of the row under the visual. */
function LienProjet({ r }: { r: RealisationCard }) {
  return r.lien ? (
    <a
      href={r.lien}
      target="_blank"
      rel="noopener"
      title={`Voir le projet « ${r.projet} »`}
      className="ml-auto flex min-h-[36px] items-center rounded-md bg-ink px-3 py-1 text-[15px] font-semibold text-paper no-underline hover:text-paper hover:underline"
    >
      Voir le projet →
    </a>
  ) : null;
}

/** Animation from Airtable (attachment "Vidéo"): square, or a vertical short with its sound. */
function VideoAirtable({
  r,
  src,
  imageFirst,
}: {
  r: RealisationCard;
  src: string;
  imageFirst: boolean;
}) {
  const short = !!r.illustration;
  return (
    <figure className={`mx-1 my-0 sm:mx-0 ${imageFirst ? "lg:order-1" : ""}`}>
      <div className={`sheet relative mx-auto p-2.5 ${short ? "max-w-[340px]" : "max-w-[520px]"}`}>
        <Animation
          src={src}
          sound={short}
          label={`${short ? "Exemple de short réalisé" : "Animation du projet"} : « ${r.projet} »`}
          className={`block w-full bg-paper object-contain ${short ? "aspect-[9/16]" : "aspect-square"}`}
        >
          <LienProjet r={r} />
        </Animation>
      </div>
    </figure>
  );
}

/** One project per row: the card on one side, its screenshot or video on the other, alternating. */
function LigneProjet({ r, index }: { r: RealisationCard; index: number }) {
  const imageFirst = index % 2 === 1;
  const anim = ANIMATIONS[r.id] ?? ANIMATIONS[r.illustration ?? ""];
  if (r.video && !anim) {
    return (
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
        <div className={imageFirst ? "lg:order-2" : undefined}>
          <Carte r={r} lienSurImage />
        </div>
        <VideoAirtable r={r} src={r.video} imageFirst={imageFirst} />
      </div>
    );
  }
  if (!anim && !r.illustration) return <Carte r={r} />;
  return (
    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
      <div className={imageFirst ? "lg:order-2" : undefined}>
        <Carte r={r} lienSurImage={!!r.lien} />
      </div>
      <figure className={`mx-1 my-0 sm:mx-0 ${imageFirst ? "lg:order-1" : ""}`}>
        <div className="sheet relative p-2.5">
          {anim ? (
            <Animation
              src={`/img/realisations/${anim.name}.mp4`}
              poster={`/img/realisations/${anim.name}.webp`}
              label={anim.label}
              className={`block w-full bg-paper object-cover ${anim.ratio}`}
            >
              <LienProjet r={r} />
            </Animation>
          ) : (
            <>
              <Illustration r={r} />
              <div className="mt-2.5 flex empty:hidden">
                <LienProjet r={r} />
              </div>
            </>
          )}
        </div>
      </figure>
    </div>
  );
}

function Realisations() {
  const { items } = Route.useLoaderData();

  return (
    <PageFrame>
      <section className="container-texte pt-12 md:pt-16">
        <p className="note m-0 text-lg">mes projets</p>
        <h1 className="mt-3 mb-6 text-[clamp(38px,4.8vw,68px)] leading-none tracking-[-0.03em]">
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
        <section className="container-texte pt-10">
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

      <section aria-labelledby="et-vous" className="container-texte pt-16 pb-16">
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
