import { describe, expect, it } from "vitest";

import { permanentRedirectLocation } from "@/lib/permanent-redirect";

describe("Permanent public redirects", () => {
  it("retires boutique in favour of realisations", () => {
    expect(permanentRedirectLocation(new URL("https://example.com/boutique"))).toBe(
      "/realisations",
    );
  });
  it("redirects the trailing-slash variant in one hop and preserves query parameters", () => {
    expect(
      permanentRedirectLocation(new URL("https://example.com/boutique/?utm_source=email")),
    ).toBe("/realisations?utm_source=email");
  });
  it("keeps the existing slash normalization", () => {
    expect(permanentRedirectLocation(new URL("https://example.com/realisations/"))).toBe(
      "/realisations",
    );
  });
  it("sends the service pages to optimatt.fr in one hop, query string included", () => {
    expect(permanentRedirectLocation(new URL("https://example.com/automatisation/"))).toBe(
      "https://optimatt.fr/automatisation",
    );
    expect(permanentRedirectLocation(new URL("https://example.com/creation-site-web"))).toBe(
      "https://optimatt.fr/creation-site-web",
    );
    expect(permanentRedirectLocation(new URL("https://example.com/audit-seo?utm_source=x"))).toBe(
      "https://optimatt.fr/audit-seo?utm_source=x",
    );
  });
  it("sends the three merged articles to the article that took over their content", () => {
    expect(
      permanentRedirectLocation(new URL("https://example.com/contrat-freelance-product-builder")),
    ).toBe("/product-builder-freelance");
    expect(
      permanentRedirectLocation(new URL("https://example.com/metiers-que-ia-ne-remplacera-pas/")),
    ).toBe("/metiers-ia-sans-coder");
    expect(
      permanentRedirectLocation(new URL("https://example.com/acquisition-closing-startup?x=1")),
    ).toBe("/prospection-commerciale-ia?x=1");
  });
  it("leaves the destination and the home page untouched", () => {
    expect(permanentRedirectLocation(new URL("https://example.com/realisations"))).toBeNull();
    expect(permanentRedirectLocation(new URL("https://example.com/"))).toBeNull();
  });
});
