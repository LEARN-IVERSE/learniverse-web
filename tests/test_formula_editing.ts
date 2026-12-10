import { describe, expect, it } from "vitest";

import { renderable } from "@/features/admin/formula-dialog";
import { formulaAt, formulas, prefixLines, putFormula, wrap } from "@/features/admin/markdown-edit";
import { MATH_KEYS } from "@/features/admin/math-keys";

describe("markdown editing helpers", () => {
  it("wraps the selection, or a selected placeholder when nothing is selected", () => {
    expect(wrap("ab cd", 3, 5, "**", "**", "x")).toEqual({ text: "ab **cd**", start: 5, end: 7 });
    expect(wrap("ab", 2, 2, "**", "**", "chữ đậm")).toEqual({ text: "ab**chữ đậm**", start: 4, end: 11 });
  });

  it("prefixes every selected line once", () => {
    expect(prefixLines("a\nb\nc", 0, 3, "- ").text).toBe("- a\n- b\nc");
    expect(prefixLines("- a", 0, 0, "- ").text).toBe("- a");
  });

  it("finds inline and display formulas and ignores escaped dollars", () => {
    const text = "Giá \\$5. Có $x^2$ và\n\n$$\n\\frac{1}{2}\n$$\n";
    expect(formulas(text).map((f) => [f.latex, f.display])).toEqual([
      ["x^2", false],
      ["\\frac{1}{2}", true],
    ]);
    expect(formulaAt(text, text.indexOf("x^2") + 1)?.latex).toBe("x^2");
    expect(formulaAt(text, 2)).toBeNull();
  });

  it("inserts inline formulas in place and display formulas on their own lines", () => {
    expect(putFormula("Ta có  nên", 6, 6, "x=1", false, null).text).toBe("Ta có $x=1$ nên");
    expect(putFormula("Ta có\nnên", 5, 5, "x=1", true, null).text).toBe("Ta có\n\n$$\nx=1\n$$\n\nnên");
  });

  it("replaces the formula being edited", () => {
    const text = "Với $x=1$ thì";
    const f = formulaAt(text, 6);
    expect(putFormula(text, 6, 6, "x=2", false, f).text).toBe("Với $x=2$ thì");
  });
});

describe("grade-9 formula keys", () => {
  it("every button face is drawn by KaTeX, the learner page's renderer", () => {
    for (const group of MATH_KEYS)
      for (const key of group.keys) expect(renderable(key.face), key.title).not.toBeNull();
  });

  it("includes the brace for systems of equations and the bracket for 'hoặc'", () => {
    const titles = MATH_KEYS.flatMap((g) => g.keys.map((k) => k.title));
    expect(titles).toContain("Hệ hai phương trình (ngoặc nhọn)");
    expect(titles).toContain("Hoặc (ngoặc vuông)");
  });

  it("refuses empty boxes and LaTeX that KaTeX cannot draw", () => {
    expect(renderable("")).toBeNull();
    expect(renderable("\\frac{\\placeholder{}}{2}")).toBeNull();
    expect(renderable("\\notacommand{x}")).toBeNull();
    expect(renderable("\\begin{cases}x+y=3\\\\x-y=1\\end{cases}")).not.toBeNull();
  });
});
