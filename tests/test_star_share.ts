import { describe, expect, it } from "vitest";

import { starShare } from "@/features/learn/star-share";

describe("starShare", () => {
  it("is the earned share of the possible stars", () => {
    expect(starShare({ stars: 3, star_total: 12 })).toBe(0.25);
    expect(starShare({ stars: 12, star_total: 12 })).toBe(1);
  });

  it("is 0 when a subject has no lessons with stars, and never above 1", () => {
    expect(starShare({ stars: 0, star_total: 0 })).toBe(0);
    expect(starShare({ stars: 5, star_total: 4 })).toBe(1);
  });
});
