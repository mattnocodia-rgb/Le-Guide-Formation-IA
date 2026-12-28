import { describe, expect, it } from "vitest";

import {
  CATEGORY_GUIDES,
  PARCOURS_MAX,
  orderedParcours,
  parcoursPosition,
} from "@/lib/category-guides";

const slugs = CATEGORY_GUIDES["financement"]!.parcours.map((p) => p.slug);
const published = [...slugs].reverse().map((slug) => ({ slug }));

describe("reading order of a rubrique", () => {
  it("follows category-guides.ts and leaves unpublished guides out", () => {
    expect(orderedParcours("financement", published).map((p) => p.article.slug)).toEqual(slugs);
    expect(orderedParcours("financement", published.slice(0, 1))).toHaveLength(1);
    expect(orderedParcours("inconnue", published)).toEqual([]);
  });

  it("adds new guides at the end, oldest first, up to the maximum", () => {
    const news = Array.from({ length: PARCOURS_MAX }, (_, i) => ({
      slug: `nouveau-${i + 1}`,
      publishedAt: `2027-01-${String(i + 1).padStart(2, "0")}`,
      metaDescription: "Le rôle en bref. Et la suite.",
    }));
    const all = [...[...news].reverse(), ...published];
    const list = orderedParcours<(typeof all)[number]>("financement", all);
    expect(list).toHaveLength(PARCOURS_MAX);
    expect(list.map((p) => p.article.slug)).toEqual(
      [...slugs, ...news.map((a) => a.slug)].slice(0, PARCOURS_MAX),
    );
    expect(list[slugs.length]!.why).toBe("Le rôle en bref.");
    // The last hand-ordered guide now leads to the first new one.
    expect(parcoursPosition("financement", slugs.at(-1)!, all)?.next?.slug).toBe("nouveau-1");
    expect(parcoursPosition("financement", `nouveau-${PARCOURS_MAX}`, all)).toBeNull();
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
