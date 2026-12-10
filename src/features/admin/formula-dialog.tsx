"use client";

import "katex/dist/katex.min.css";

import katex from "katex";
import type { MathfieldElement } from "mathlive";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MATH_KEYS } from "./math-keys";

/** KaTeX HTML for `latex`, or null when the learner page could not draw it. */
export function renderable(latex: string, display = false): string | null {
  if (!latex.trim() || latex.includes("\\placeholder")) return null;
  try {
    return katex.renderToString(latex, { throwOnError: true, displayMode: display });
  } catch {
    return null;
  }
}

function Face({ latex }: { latex: string }) {
  const html = useMemo(() => katex.renderToString(latex, { throwOnError: false }), [latex]);
  return <span aria-hidden dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Visual formula editor (MathLive) with grade-9 buttons and a KaTeX preview of what learners will see. */
export function FormulaDialog({
  initial,
  initialDisplay = false,
  allowDisplay = true,
  onDone,
  onClose,
}: {
  initial: string;
  initialDisplay?: boolean;
  allowDisplay?: boolean;
  onDone: (latex: string, display: boolean) => void;
  onClose: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<MathfieldElement | null>(null);
  const [latex, setLatex] = useState(initial);
  const [display, setDisplay] = useState(initialDisplay);
  const [ready, setReady] = useState(false);
  const [group, setGroup] = useState(0);

  useEffect(() => {
    let alive = true;
    void import("mathlive").then(({ MathfieldElement }) => {
      if (!alive || !host.current) return;
      // KaTeX's stylesheet already provides the fonts; no sounds, no CDN.
      MathfieldElement.fontsDirectory = null;
      MathfieldElement.soundsDirectory = null;
      const mf = new MathfieldElement();
      mf.mathVirtualKeyboardPolicy = "manual";
      mf.setAttribute("aria-label", "Ô nhập công thức");
      mf.className = "block w-full rounded-xl bg-white px-3 py-2 text-2xl ring-1 ring-slate-200";
      mf.value = initial;
      mf.addEventListener("input", () => setLatex(mf.getValue("latex-expanded")));
      host.current.replaceChildren(mf);
      field.current = mf;
      setReady(true);
      mf.focus();
    });
    return () => {
      alive = false;
    };
  }, [initial]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function press(insert: string) {
    const mf = field.current;
    if (!mf) return;
    mf.executeCommand(["insert", insert, { focus: true, selectionMode: "placeholder" }]);
    setLatex(mf.getValue("latex-expanded"));
  }

  const preview = renderable(latex, display);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-3">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chèn công thức"
        className="max-h-[92vh] w-full max-w-2xl space-y-3 overflow-auto rounded-[1.5rem] bg-white p-4 shadow-xl"
      >
        <header className="flex items-center gap-2">
          <h2 className="font-heading text-lg font-bold">{initial ? "Sửa công thức" : "Chèn công thức"}</h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="ml-auto rounded p-1 hover:bg-slate-100"
          >
            <X className="size-5" />
          </button>
        </header>

        {!ready && <p className="text-sm text-muted-foreground">Đang mở ô nhập công thức…</p>}
        {/* MathLive's element is added here by hand, so React must not render children into this div. */}
        <div ref={host} />

        <div role="tablist" aria-label="Nhóm ký hiệu" className="flex flex-wrap gap-1.5">
          {MATH_KEYS.map((g, i) => (
            <button
              key={g.name}
              type="button"
              role="tab"
              aria-selected={group === i}
              onClick={() => setGroup(i)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold ring-1",
                group === i
                  ? "bg-blue-600 text-white ring-blue-600"
                  : "bg-white text-slate-700 ring-slate-200",
              )}
            >
              {g.name}
            </button>
          ))}
        </div>
        <div role="group" aria-label={MATH_KEYS[group].name} className="flex flex-wrap gap-1.5">
          {MATH_KEYS[group].keys.map((k) => (
            <button
              key={k.title}
              type="button"
              title={k.title}
              aria-label={k.title}
              disabled={!ready}
              onClick={() => press(k.insert)}
              className="min-w-12 rounded-xl bg-slate-50 px-2 py-1.5 text-base ring-1 ring-slate-200 hover:bg-blue-50 hover:ring-blue-300 disabled:opacity-40"
            >
              <Face latex={k.face} />
            </button>
          ))}
        </div>

        {allowDisplay && (
          <fieldset className="flex flex-wrap gap-3 text-sm">
            <legend className="sr-only">Cách đặt công thức</legend>
            <label className="inline-flex items-center gap-1">
              <input
                type="radio"
                name="formula-place"
                checked={!display}
                onChange={() => setDisplay(false)}
              />{" "}
              Trong dòng
            </label>
            <label className="inline-flex items-center gap-1">
              <input type="radio" name="formula-place" checked={display} onChange={() => setDisplay(true)} />{" "}
              Riêng một dòng
            </label>
          </fieldset>
        )}

        <section aria-label="Học sinh sẽ thấy" className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <p className="mb-1 text-xs font-semibold text-slate-500">Học sinh sẽ thấy</p>
          {preview ? (
            <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: preview }} />
          ) : (
            <p className="text-sm text-amber-800">
              {latex.trim() ? "Còn ô trống hoặc công thức chưa đúng." : "Chưa có công thức."}
            </p>
          )}
        </section>

        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={!preview} onClick={() => onDone(latex, display)}>
            {initial ? "Cập nhật" : "Chèn"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
        </div>
      </div>
    </div>
  );
}
