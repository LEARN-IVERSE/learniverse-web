"use client";

import { Bold, Heading3, List, ScanText, Sigma } from "lucide-react";
import { type RefObject, useState } from "react";

import { FormulaDialog } from "./formula-dialog";
import { type Edit, type Formula, formulaAt, prefixLines, putFormula, wrap } from "./markdown-edit";
import { OcrDialog } from "./ocr-dialog";
import { TheoryImageButton } from "./theory-image";

type Field = HTMLTextAreaElement | HTMLInputElement;

function selection(box: Field | null, value: string): [number, number] {
  return box
    ? [box.selectionStart ?? value.length, box.selectionEnd ?? value.length]
    : [value.length, value.length];
}

function apply(box: Field | null, edit: Edit, onChange: (v: string) => void) {
  onChange(edit.text);
  requestAnimationFrame(() => {
    box?.focus();
    box?.setSelectionRange(edit.start, edit.end);
  });
}

/** "∑" button: opens the formula dialog, editing the formula under the cursor if there is one. */
export function FormulaButton({
  box,
  value,
  onChange,
  inlineOnly = false,
  label = "Công thức",
}: {
  box: RefObject<Field | null>;
  value: string;
  onChange: (v: string) => void;
  inlineOnly?: boolean;
  label?: string;
}) {
  const [editing, setEditing] = useState<{ start: number; end: number; existing: Formula | null } | null>(
    null,
  );

  function open() {
    const [start, end] = selection(box.current, value);
    setEditing({ start, end, existing: formulaAt(value, start) });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={label}
        title={label}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-blue-700 hover:bg-blue-50"
      >
        <Sigma aria-hidden className="size-4" />
        {!inlineOnly && "Công thức"}
      </button>
      {editing && (
        <FormulaDialog
          initial={editing.existing?.latex ?? ""}
          initialDisplay={editing.existing?.display ?? false}
          allowDisplay={!inlineOnly}
          onClose={() => setEditing(null)}
          onDone={(latex, display) => {
            apply(
              box.current,
              putFormula(value, editing.start, editing.end, latex, display, editing.existing),
              onChange,
            );
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

/** Bold, list, heading, formula and image buttons above a Markdown box. */
export function EditorToolbar({
  box,
  value,
  onChange,
  subject,
  target,
  ocr = true,
}: {
  box: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (v: string) => void;
  subject: string;
  target: string;
  ocr?: boolean;
}) {
  const [reading, setReading] = useState(false);
  const btn = "rounded-lg p-1.5 text-slate-600 hover:bg-slate-100";
  const insertBlock = (md: string) => {
    const [s] = selection(box.current, value);
    apply(box.current, imageParagraph(value, s, md), onChange);
  };
  const run = (make: (s: number, e: number) => Edit) => {
    const [s, e] = selection(box.current, value);
    apply(box.current, make(s, e), onChange);
  };
  return (
    <div role="toolbar" aria-label={`Công cụ soạn ${target}`} className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        aria-label="In đậm"
        title="In đậm"
        className={btn}
        onClick={() => run((s, e) => wrap(value, s, e, "**", "**", "chữ đậm"))}
      >
        <Bold className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Danh sách"
        title="Danh sách"
        className={btn}
        onClick={() => run((s, e) => prefixLines(value, s, e, "- "))}
      >
        <List className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Tiêu đề nhỏ"
        title="Tiêu đề nhỏ"
        className={btn}
        onClick={() => run((s, e) => prefixLines(value, s, e, "### "))}
      >
        <Heading3 className="size-4" />
      </button>
      <FormulaButton box={box} value={value} onChange={onChange} />
      <TheoryImageButton subject={subject} target={target} onInsert={insertBlock} />
      {ocr && (
        <button
          type="button"
          onClick={() => setReading(true)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-violet-700 hover:bg-violet-50"
        >
          <ScanText aria-hidden className="size-4" /> Từ ảnh (AI)
        </button>
      )}
      {reading && (
        <OcrDialog
          subject={subject}
          onClose={() => setReading(false)}
          onInsert={(md) => {
            insertBlock(md);
            setReading(false);
          }}
        />
      )}
    </div>
  );
}

/** Markdown placed as its own paragraph at `at`. */
function imageParagraph(value: string, at: number, md: string): Edit {
  const before = value.slice(0, at).replace(/\s*$/, "");
  const after = value.slice(at).replace(/^\s*/, "");
  const text = [before, md, after].filter(Boolean).join("\n\n");
  const pos = (before ? before.length + 2 : 0) + md.length;
  return { text, start: pos, end: pos };
}
