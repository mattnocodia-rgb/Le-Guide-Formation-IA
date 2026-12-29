import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import type { ScenePoteau } from "@/components/site/poteau-3d/scene";

const TROP_LENT = "poteau-3d-trop-lent";

/** Retient, le temps de la visite, que l'appareil ne suit pas. */
function dejaTropLent(marquer = false) {
  try {
    if (marquer) sessionStorage.setItem(TROP_LENT, "1");
    return sessionStorage.getItem(TROP_LENT) === "1";
  } catch {
    return false;
  }
}

/** Faut-il charger la 3D ? Non si le visiteur coupe les animations ou économise ses données. */
export function peutAfficher3D() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return (
    "ResizeObserver" in window &&
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !connection?.saveData &&
    !dejaTropLent()
  );
}

/**
 * La couleur de la voie balaie l'écran dans le sens de la flèche, la page s'ouvre dessous, puis la
 * couleur s'efface.
 */
async function balayer(couleur: string, sens: number, ouvrir: () => Promise<unknown>) {
  const volet = document.createElement("div");
  volet.setAttribute("aria-hidden", "true");
  volet.style.cssText = `position:fixed;inset:0;z-index:60;background:${couleur}`;
  const forme = (p: number) =>
    sens > 0
      ? `polygon(-40% 0,${p}% 0,${p + 30}% 50%,${p}% 100%,-40% 100%)`
      : `polygon(140% 0,${100 - p}% 0,${70 - p}% 50%,${100 - p}% 100%,140% 100%)`;
  volet.style.clipPath = forme(-32);
  document.body.append(volet);
  try {
    await volet.animate([{ clipPath: forme(-32) }, { clipPath: forme(102) }], {
      duration: 460,
      delay: 300,
      easing: "cubic-bezier(.6,0,.2,1)",
      fill: "forwards",
    }).finished;
    // Une page qui tarde ne bloque pas le visiteur derrière un aplat de couleur
    await Promise.race([ouvrir(), new Promise((r) => setTimeout(r, 2500))]);
    await volet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" })
      .finished;
  } finally {
    volet.remove();
  }
}

/**
 * Le poteau de l'accueil en 3D, posé par-dessus la liste `.poteau`. La liste reste dans la page :
 * elle porte les liens, sert de version sans 3D, et s'affiche si la 3D tarde ou échoue.
 * À placer comme premier enfant du bandeau d'accueil.
 */
export function Poteau3D() {
  const toile = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  useEffect(() => {
    const canvas = toile.current;
    const hero = canvas?.parentElement;
    const liste = hero?.querySelector<HTMLElement>(".poteau");
    if (!canvas || !hero || !liste || !peutAfficher3D()) return;
    let scene: ScenePoteau | null = null;
    let fini = false;
    const liens = [...liste.querySelectorAll<HTMLAnchorElement>("a")];

    const fermer = () => {
      scene?.detruire();
      scene = null;
      hero.classList.remove("en-3d");
    };
    const auClic = (e: MouseEvent) => {
      const i = liens.indexOf((e.target as Element).closest("a") as HTMLAnchorElement);
      const lien = liens[i];
      if (!lien || !scene || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      // Le lien du routeur laisse passer : l'ouverture se fait après le mouvement de caméra
      e.preventDefault();
      if (hero.classList.contains("depart")) return;
      hero.classList.add("depart");
      const sens = scene.partir(i);
      const couleur = getComputedStyle(lien).getPropertyValue("--f");
      void balayer(couleur, sens, () => router.navigate({ href: lien.pathname }));
    };

    const lancer = async () => {
      // Condition lue à la compilation : la 3D n'est pas embarquée dans le code du serveur
      if (import.meta.env.SSR) return;
      const { creerScene } = await import("@/components/site/poteau-3d/scene");
      if (fini) return;
      const voies = liens.map((a) => {
        const s = getComputedStyle(a);
        return {
          nom: a.querySelector("b")?.textContent ?? "",
          duree: a.querySelector("i")?.textContent ?? "",
          fond: s.getPropertyValue("--f").trim(),
          lisere: s.getPropertyValue("--l").trim(),
          texte: s.getPropertyValue("--t").trim(),
        };
      });
      const creee = await creerScene({
        toile: canvas,
        hero,
        liste,
        voies,
        abandon(raison) {
          if (raison === "lent") dejaTropLent(true);
          fermer();
        },
      });
      if (fini) return creee.detruire();
      scene = creee;
      liste.addEventListener("click", auClic);
      // La liste est encore masquée (animation `attente`) : le poteau peut faire son entrée.
      // Sinon elle est déjà lue, la 3D la remplace sans mise en scène.
      const arrivee = getComputedStyle(liste).opacity === "0";
      hero.classList.add("en-3d");
      scene.demarrer(arrivee);
    };
    // Sans WebGL ou sans réseau, la liste HTML reste en place
    lancer().catch((erreur) => {
      console.warn("Poteau 3D indisponible", erreur);
      fermer();
    });

    return () => {
      fini = true;
      liste.removeEventListener("click", auClic);
      hero.classList.remove("depart");
      fermer();
    };
  }, [router]);

  return <canvas ref={toile} aria-hidden="true" className="toile-3d" />;
}
