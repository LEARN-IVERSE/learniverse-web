/** A text change plus where the cursor (or selection) should be afterwards. */
export type Edit = { text: string; start: number; end: number };

/** Surround the selection with `before`/`after`; with nothing selected, insert `placeholder` selected. */
export function wrap(
  text: string,
  start: number,
  end: number,
  before: string,
  after: string,
  placeholder: string,
): Edit {
  const inner = text.slice(start, end) || placeholder;
  const next = text.slice(0, start) + before + inner + after + text.slice(end);
  const s = start + before.length;
  return { text: next, start: s, end: s + inner.length };
}

/** Put `prefix` at the start of every line touched by the selection. */
export function prefixLines(text: string, start: number, end: number, prefix: string): Edit {
  const from = text.lastIndexOf("\n", start - 1) + 1;
  const toBreak = text.indexOf("\n", end);
  const to = toBreak === -1 ? text.length : toBreak;
  const lines = text
    .slice(from, to)
    .split("\n")
    .map((l) => (l.startsWith(prefix) ? l : prefix + l));
  const block = lines.join("\n");
  return { text: text.slice(0, from) + block + text.slice(to), start: from, end: from + block.length };
}

/** A `$…$` or `$$…$$` formula in Markdown. */
export type Formula = { start: number; end: number; latex: string; display: boolean };

/** Every formula in `text`, in order. `\$` is a literal dollar, not a delimiter. */
export function formulas(text: string): Formula[] {
  const found: Formula[] = [];
  let i = 0;
  while (i < text.length) {
    if (text[i] === "\\") {
      i += 2;
      continue;
    }
    if (text[i] !== "$") {
      i += 1;
      continue;
    }
    const display = text[i + 1] === "$";
    const open = display ? 2 : 1;
    let j = i + open;
    let close = -1;
    while (j < text.length) {
      if (text[j] === "\\") {
        j += 2;
        continue;
      }
      if (text[j] === "$" && (!display || text[j + 1] === "$")) {
        close = j;
        break;
      }
      if (!display && text[j] === "\n" && text[j + 1] === "\n") break;
      j += 1;
    }
    if (close === -1) {
      i += open;
      continue;
    }
    found.push({ start: i, end: close + open, latex: text.slice(i + open, close).trim(), display });
    i = close + open;
  }
  return found;
}

/** The formula the cursor is in (or touching), if any. */
export function formulaAt(text: string, pos: number): Formula | null {
  return formulas(text).find((f) => pos >= f.start && pos <= f.end) ?? null;
}

/** Markdown for a formula: inline `$…$`, or `$$` on its own lines for a display block. */
export function formulaMarkdown(latex: string, display: boolean): string {
  return display ? `$$\n${latex}\n$$` : `$${latex}$`;
}

/** Insert a formula at the selection, or replace `existing` when editing one. */
export function putFormula(
  text: string,
  start: number,
  end: number,
  latex: string,
  display: boolean,
  existing: Formula | null,
): Edit {
  const from = existing ? existing.start : start;
  const to = existing ? existing.end : end;
  let md = formulaMarkdown(latex, display);
  let before = text.slice(0, from);
  let after = text.slice(to);
  if (display) {
    before = before.replace(/[ \t]*$/, "");
    after = after.replace(/^[ \t]*/, "");
    if (before && !before.endsWith("\n\n")) md = (before.endsWith("\n") ? "\n" : "\n\n") + md;
    if (after && !after.startsWith("\n\n")) md += after.startsWith("\n") ? "\n" : "\n\n";
  }
  const pos = before.length + md.length;
  return { text: before + md + after, start: pos, end: pos };
}
