import { describe, expect, it } from "vitest";

import { CATEGORY_GUIDES, orderedParcours, parcoursPosition } from "@/lib/category-guides";

const slugs = CATEGORY_GUIDES["financement"]!.parcours.map((p) => p.slug);
const published = [...slugs].reverse().map((slug) => ({ slug }));

describe("reading order of a rubrique", () => {
  it("follows category-guides.ts and leaves unpublished guides out", () => {
    expect(orderedParcours("financement", published).map((p) => p.article.slug)).toEqual(slugs);
    expect(orderedParcours("financement", published.slice(0, 1))).toHaveLength(1);
    expect(orderedParcours("inconnue", published)).toEqual([]);
  });

  it("gives the position of a guide and the next one", () => {
    expect(parcoursPosition("financement", slugs[0]!, published)).toEqual({
      position: 1,
      total: slugs.length,
      next: { slug: slugs[1] },
    });
    expect(parcoursPosition("financement", slugs.at(-1)!, published)?.next).toBeNull();
    expect(parcoursPosition("financement", "hors-parcours", published)).toBeNull();
    expect(parcoursPosition(null, slugs[0]!, published)).toBeNull();
  });
});
