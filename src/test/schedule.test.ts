import { describe, expect, it } from "vitest";

import { isLive, parisNow } from "@/lib/schedule";

describe("scheduled articles", () => {
  it("formats the current instant in Paris time", () => {
    // 1 Dec 2026, 16:59 UTC = 17:59 in Paris (winter time, UTC+1)
    expect(parisNow(new Date("2026-12-01T16:59:00Z"))).toBe("2026-12-01T17:59");
  });

  it("shows articles without a date", () => {
    expect(isLive(null)).toBe(true);
    expect(isLive("")).toBe(true);
  });

  it("hides an article until 18:00 Paris time on its date", () => {
    expect(isLive("2026-12-01", new Date("2026-11-30T20:00:00Z"))).toBe(false);
    expect(isLive("2026-12-01", new Date("2026-12-01T16:59:00Z"))).toBe(false);
    expect(isLive("2026-12-01", new Date("2026-12-01T17:00:00Z"))).toBe(true);
    expect(isLive("2026-12-01", new Date("2026-12-05T08:00:00Z"))).toBe(true);
  });

  it("keeps past articles visible", () => {
    expect(isLive("2026-10-12", new Date("2026-11-28T10:00:00Z"))).toBe(true);
  });
});
