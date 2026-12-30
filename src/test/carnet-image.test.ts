import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const ID = "recAAAAAAAAAAAAAA";
const image = {
  id: "attBBBBBBBBBBBBBB",
  url: "https://airtable.test/image",
  type: "image/webp",
  width: 1200,
  height: 600,
};

function stubAirtable(fields: Record<string, unknown>) {
  const record = { id: ID, fields };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      Response.json(String(url).includes(`/${ID}`) ? record : { records: [record] }),
    ),
  );
}

describe("images du carnet de bord", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("AIRTABLE_TOKEN", "test");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("passe par une adresse stable du site, pas par l'adresse temporaire d'Airtable", async () => {
    stubAirtable({ Visible: true, Texte: "Projet", Image: [image] });
    const { getCarnet, getCarnetImage } = await import("@/lib/airtable.server");
    const [entry] = await getCarnet();
    expect(entry?.image).toEqual({
      src: `/carnet/image?r=${ID}&v=${image.id}`,
      width: 1200,
      height: 600,
    });
    expect(await getCarnetImage(ID)).toEqual({ url: image.url, type: "image/webp" });
  });

  it("affiche l'entrée sans image quand le champ est vide ou contient autre chose", async () => {
    stubAirtable({ Visible: true, Texte: "Projet", Image: [{ ...image, type: "video/mp4" }] });
    const { getCarnet } = await import("@/lib/airtable.server");
    expect((await getCarnet())[0]).toMatchObject({ texte: "Projet", image: null });
  });

  it("ne sert pas l'image d'une entrée masquée", async () => {
    stubAirtable({ Texte: "Brouillon", Image: [image] });
    const { getCarnetImage } = await import("@/lib/airtable.server");
    expect(await getCarnetImage(ID)).toBeNull();
  });
});
