import { Link, rootRouteId, useLoaderData } from "@tanstack/react-router";
import { track } from "@/lib/track";
import { useEffect, useRef, useState } from "react";
import type React from "react";

import { LogoMark } from "@/components/site/Panneaux";
import type { PartnerLink } from "@/lib/content.functions";
import { CATEGORIES, NAV_CATEGORIES, SITE_NAME } from "@/lib/site";

function MasterclassLink({ ressources }: { ressources: PartnerLink | null }) {
  return ressources ? (
    <a
      href={track(ressources.url, "entete")}
      rel="sponsored noopener"
      target="_blank"
      className="btn-ink min-h-[46px] px-[18px] text-base"
    >
      Masterclass gratuites
    </a>
  ) : null;
}

export function SiteHeader({
  ressources,
  activeSlug,
  sky = false,
}: {
  ressources: PartnerLink | null;
  activeSlug?: string | undefined;
  /** Sky background, to blend with the home page hero. */
  sky?: boolean;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const closeMenu = () => menu.current?.removeAttribute("open");

  return (
    <header className={`relative z-40 md:sticky md:top-0 ${sky ? "bg-sky" : "bg-paper"}`}>
      <div className="container-wide flex items-center justify-between gap-4 py-3 md:py-[18px]">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[19px] leading-none font-black tracking-[-0.015em] whitespace-nowrap text-ink no-underline hover:text-ink md:gap-3 md:text-[22px]"
        >
          <LogoMark />
          <span className="pt-[5px]">{SITE_NAME}</span>
        </Link>
        <nav
          aria-label="Catégories"
          className="hidden items-center gap-[26px] text-base font-semibold min-[1120px]:flex"
        >
          {NAV_CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to="/categorie/$slug"
              params={{ slug: c.slug }}
              aria-current={c.slug === activeSlug ? "page" : undefined}
              className="border-b-[3px] border-transparent pt-[13px] pb-[5px] text-ink no-underline hover:border-ink hover:text-ink aria-[current=page]:border-ink"
            >
              {c.short}
            </Link>
          ))}
          <MasterclassLink ressources={ressources} />
        </nav>

        {/* Small screens: a native <details>, so the menu also opens without JavaScript. */}
        <details
          ref={menu}
          className="group min-[1120px]:hidden"
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            closeMenu();
            menu.current?.querySelector("summary")?.focus();
          }}
        >
          <summary className="btn-ink min-h-[46px] cursor-pointer list-none px-[18px] text-base [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Menu</span>
            <span className="hidden group-open:inline">Fermer</span>
          </summary>
          <nav
            aria-label="Menu"
            className="absolute inset-x-0 top-full border-y-2 border-ink bg-paper"
          >
            <div className="container-wide flex flex-col items-start pt-2 pb-6">
              {NAV_CATEGORIES.map((c, i) => (
                <Link
                  key={c.slug}
                  to="/categorie/$slug"
                  params={{ slug: c.slug }}
                  onClick={closeMenu}
                  aria-current={c.slug === activeSlug ? "page" : undefined}
                  className="flex w-full items-center gap-4 border-b border-rule py-3.5 text-[19px] leading-tight font-bold text-ink no-underline"
                >
                  <span aria-hidden="true" className={`cartouche voie-${i + 1}`}>
                    {i + 1}
                  </span>
                  {c.name}
                </Link>
              ))}
              <div className="pt-6">
                <MasterclassLink ressources={ressources} />
              </div>
            </div>
          </nav>
        </details>
      </div>
    </header>
  );
}

const footLink = "inline-block py-[5px] text-white no-underline hover:text-white hover:underline";

export function SiteFooter({
  ressources,
  rdv,
  communaute = null,
}: {
  ressources: PartnerLink | null;
  rdv: PartnerLink | null;
  communaute?: PartnerLink | null;
}) {
  const partners = [
    { link: ressources, text: "Masterclass gratuites" },
    { link: rdv, text: "Parler à un conseiller Cube" },
    { link: communaute, text: "Communauté Cube (ouverte à tous)" },
  ].flatMap(({ link, text }) => (link ? [{ url: link.url, text }] : []));

  return (
    <footer className="bg-ink text-base text-on-ink">
      <div className="container-wide grid gap-x-12 gap-y-8 py-16 md:grid-cols-2 lg:grid-cols-[5fr_3fr_3fr_2fr]">
        <div>
          <p className="m-0 mb-3 text-[22px] font-black text-white">{SITE_NAME}</p>
          <p className="m-0 max-w-[44ch] leading-relaxed">
            Site indépendant, créé à titre personnel : ce n'est pas un site officiel de l'École
            Cube. Il contient des liens partenaires vers l'école, signalés dans chaque article.
            Aucun cookie de suivi.
          </p>
        </div>
        <nav aria-label="Catégories (pied de page)">
          <ul className="m-0 list-none p-0">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to="/categorie/$slug" params={{ slug: c.slug }} className={footLink}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {partners.length > 0 ? (
            <>
              <ul className="m-0 list-none p-0">
                {partners.map((p) => (
                  <li key={p.text}>
                    <a
                      href={track(p.url, "pied")}
                      rel="sponsored noopener"
                      target="_blank"
                      className={footLink}
                    >
                      {p.text}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-2 text-[15px] italic">Liens partenaires</p>
            </>
          ) : null}
        </div>
        <nav aria-label="Pied de page">
          <ul className="m-0 list-none p-0">
            <li>
              <Link to="/a-propos" className={footLink}>
                À propos
              </Link>
            </li>
            <li>
              <Link to="/realisations" className={footLink}>
                Réalisations
              </Link>
            </li>
            <li>
              <a href="https://renamephoto.optimatt.fr/" className={footLink}>
                Rename Photo
              </a>
            </li>
            <li>
              <Link to="/contact" className={footLink}>
                Contact
              </Link>
            </li>
            <li>
              <Link to="/mentions-legales" className={footLink}>
                Mentions légales
              </Link>
            </li>
            <li>
              <Link to="/conditions-de-vente" className={footLink}>
                Conditions de vente
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

/** Page frame shared by every route: header, content, footer. Partner links come from the root loader. */
export function PageFrame({
  children,
  activeSlug,
  sky = false,
}: {
  children: React.ReactNode;
  activeSlug?: string | undefined;
  sky?: boolean;
}) {
  const layout = useLoaderData({ from: rootRouteId }) as
    | { ressources: PartnerLink | null; rdv: PartnerLink | null; communaute?: PartnerLink | null }
    | undefined;
  const ressources = layout?.ressources ?? null;
  const rdv = layout?.rdv ?? null;
  const communaute = layout?.communaute ?? null;
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader ressources={ressources} activeSlug={activeSlug} sky={sky} />
      <main className="flex-1">{children}</main>
      <SiteFooter ressources={ressources} rdv={rdv} communaute={communaute} />
      <BackToTop />
    </div>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const goTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <button
      type="button"
      onClick={goTop}
      aria-label="Remonter en haut de la page"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed right-4 bottom-4 z-30 flex items-center gap-1.5 rounded-md border-2 border-ink bg-white px-3.5 pt-2.5 pb-2 text-[15px] leading-tight font-extrabold text-ink transition-opacity duration-200 hover:bg-sky sm:right-6 sm:bottom-6 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <span aria-hidden="true">↑</span> Haut
    </button>
  );
}
