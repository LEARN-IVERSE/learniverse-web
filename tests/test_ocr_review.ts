import { describe, expect, it } from "vitest";

import { brokenFormulas } from "@/features/admin/ocr-dialog";

describe("reviewing AI-read content", () => {
  it("lists only the formulas the learner page cannot draw", () => {
    expect(brokenFormulas("Có $x^2$ và $\\fracc{1}{2}$\n\n$$\n\\sqrt{2\n$$")).toEqual([
      "\\fracc{1}{2}",
      "\\sqrt{2",
    ]);
    expect(brokenFormulas("Không có công thức.")).toEqual([]);
  });
});
