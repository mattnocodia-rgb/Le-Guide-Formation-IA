import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { asUnavailable, markContentUnavailable } from "@/lib/content-unavailable";

// Airtable is faked: no test ever reaches the network.
const ARTICLES = "tblG61pdKCFtR0eJY";
const article = {
  id: "recAAAAAAAAAAAAAA",
  fields: { Statut: "Publié", Slug: "mon-guide", Titre: "Mon guide", "Publié le": "2026-01-01" },
};
const ok = (extra = {}) => Response.json({ records: [article], ...extra });
const down = (status: number) => new Response("{}", { status });

const fetchMock = vi.fn<(url: string) => Promise<Response>>();
let airtable: typeof import("@/lib/airtable.server");

/** Lets the retry delays elapse, then returns the outcome of `promise`. */
async function settle<T>(promise: Promise<T>) {
  const outcome = promise.then(
    (value) => ({ value, error: undefined }),
    (error: unknown) => ({ value: undefined, error }),
  );
  await vi.advanceTimersByTimeAsync(3_000);
  return outcome;
}
const slugs = (list?: { slug: string }[]) => list?.map((a) => a.slug);

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date("2026-12-28T12:00:00Z") });
  vi.stubEnv("AIRTABLE_TOKEN", "test-token");
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchMock.mockReset();
  // Fresh module = empty memory, like a server that has just started.
  vi.resetModules();
  airtable = await import("@/lib/airtable.server");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("reading articles when Airtable fails", () => {
  it.each([429, 500, 503])("never reports a %i as « no article »", async (status) => {
    fetchMock.mockImplementation(async () => down(status));
    const { error } = await settle(airtable.getPublishedArticles());
    expect(error).toMatchObject({ name: "AirtableUnavailableError" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does the same for a network failure", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    const { error } = await settle(airtable.getPublishedArticles());
    expect(error).toMatchObject({ name: "AirtableUnavailableError" });
  });

  it("does not insist when the request itself is refused", async () => {
    fetchMock.mockImplementation(async () => down(401));
    const { error } = await settle(airtable.getPublishedArticles());
    expect(error).toMatchObject({ name: "AirtableUnavailableError" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("recovers from a short failure by trying again", async () => {
    fetchMock.mockImplementationOnce(async () => down(429)).mockImplementation(async () => ok());
    const { value } = await settle(airtable.getPublishedArticles());
    expect(slugs(value)).toEqual(["mon-guide"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("serves the last known copy, however old, then refreshes it", async () => {
    fetchMock.mockImplementation(async () => ok());
    await settle(airtable.getPublishedArticles());
    await vi.advanceTimersByTimeAsync(24 * 60 * 60 * 1000);

    fetchMock.mockImplementation(async () => down(429));
    expect(slugs((await settle(airtable.getPublishedArticles())).value)).toEqual(["mon-guide"]);

    await vi.advanceTimersByTimeAsync(10_000);
    const renamed = { ...article, fields: { ...article.fields, Slug: "nouveau" } };
    fetchMock.mockImplementation(async () => Response.json({ records: [renamed] }));
    expect(slugs((await settle(airtable.getPublishedArticles())).value)).toEqual(["nouveau"]);
  });

  it("does not keep half a list when the second page fails", async () => {
    fetchMock.mockImplementation(async (url) =>
      url.includes("offset=") ? down(500) : ok({ offset: "next" }),
    );
    const { error } = await settle(airtable.getPublishedArticles());
    expect(error).toMatchObject({ name: "AirtableUnavailableError" });
  });

  it("leaves Airtable alone just after a failure", async () => {
    fetchMock.mockImplementation(async () => down(429));
    await settle(airtable.getPublishedArticles());
    await settle(airtable.getPublishedArticles());
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("still renders pages without the secondary tables", async () => {
    fetchMock.mockImplementation(async (url) => (url.includes(ARTICLES) ? ok() : down(429)));
    expect((await settle(airtable.getCubeLinks())).value).toEqual([]);
    expect((await settle(airtable.getParcours())).value).toEqual({});
  });
});

describe("simultaneous identical reads", () => {
  it("reach Airtable once", async () => {
    fetchMock.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(ok()), 200)),
    );
    const { value } = await settle(
      Promise.all(Array.from({ length: 30 }, () => airtable.getPublishedArticles())),
    );
    expect(value?.every((list) => list[0]?.slug === "mon-guide")).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("are taken over when the first reader never finishes", async () => {
    fetchMock
      .mockImplementationOnce(() => new Promise(() => {}))
      .mockImplementation(async () => ok());
    void airtable.getPublishedArticles();
    const second = airtable.getPublishedArticles();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(slugs((await settle(second)).value)).toEqual(["mon-guide"]);
  });
});

describe("asUnavailable", () => {
  it("answers 503 with Retry-After only for a marked request that failed", () => {
    const request = new Request("https://example.com/mon-guide");
    expect(asUnavailable(request, down(500)).status).toBe(500);
    markContentUnavailable(request);
    const response = asUnavailable(request, down(500));
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("30");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(asUnavailable(request, new Response("ok")).status).toBe(200);
    expect(asUnavailable(request, down(404)).status).toBe(404);
  });

  it("replaces the router's « Page introuvable » page", async () => {
    const request = new Request("https://example.com/mon-guide");
    markContentUnavailable(request);
    const page = new Response("<title>Page introuvable</title>", {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
    const html = await asUnavailable(request, page).text();
    expect(html).toContain("momentanément indisponible");
    expect(html).not.toMatch(/introuvable|noindex/);
  });
});
