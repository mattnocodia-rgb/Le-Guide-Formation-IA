import { afterEach, describe, expect, it, vi } from "vitest";

import { peutAfficher3D } from "@/components/site/Poteau3D";
import { enLignes } from "@/components/site/poteau-3d/panneau";
import { ecartAngle } from "@/components/site/poteau-3d/pilote";

const auPlus = (n: number) => (t: string) => t.length <= n;

describe("enLignes", () => {
  it("garde un nom court sur une ligne", () => {
    expect(enLignes("Outils no-code et IA", auPlus(28))).toEqual(["Outils no-code et IA"]);
  });
  it("coupe un nom long sans laisser un petit mot en bout de ligne", () => {
    expect(enLignes("IA et automatisation en entreprise", auPlus(28))).toEqual([
      "IA et automatisation",
      "en entreprise",
    ]);
  });
  it("rend le nom entier s'il ne peut pas être coupé", () => {
    expect(enLignes("Anticonstitutionnellement", auPlus(5))).toEqual(["Anticonstitutionnellement"]);
  });
});

describe("ecartAngle", () => {
  it("prend toujours le chemin le plus court", () => {
    expect(ecartAngle(3, -3)).toBeCloseTo(2 * Math.PI - 6);
    expect(ecartAngle(0, 1)).toBeCloseTo(1);
  });
});

describe("peutAfficher3D", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });
  const appareil = (reduit: boolean) => {
    vi.stubGlobal("ResizeObserver", class {});
    vi.stubGlobal("IntersectionObserver", class {});
    vi.stubGlobal("matchMedia", () => ({ matches: reduit }));
  };
  it("accepte un appareil ordinaire", () => {
    appareil(false);
    expect(peutAfficher3D()).toBe(true);
  });
  it("respecte les animations coupées", () => {
    appareil(true);
    expect(peutAfficher3D()).toBe(false);
  });
  it("n'insiste pas sur un appareil déjà trop lent", () => {
    appareil(false);
    sessionStorage.setItem("poteau-3d-trop-lent", "1");
    expect(peutAfficher3D()).toBe(false);
  });
});
