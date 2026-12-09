"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { adminContentTheoryImage } from "@/lib/api-client";
import { putWithProgress } from "@/lib/upload";

import { errorText } from "./content-labels";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 << 20;
const DEFAULT_ALT = "Hình minh họa";

/** Markdown for an uploaded theory image; brackets in the description would break the syntax. */
export function imageMarkdown(mediaId: string, alt: string): string {
  const text = alt.replace(/[[\]\n]/g, " ").trim() || DEFAULT_ALT;
  return `![${text}](media:${mediaId})`;
}

/** `text` with `markdown` placed at `at`, as its own paragraph. */
export function insertParagraph(text: string, at: number, markdown: string): string {
  const before = text.slice(0, at).replace(/\s*$/, "");
  const after = text.slice(at).replace(/^\s*/, "");
  return [before, markdown, after].filter(Boolean).join("\n\n");
}

/** "Chèn ảnh" for a theory section, a prompt or an explanation: pick, describe, upload, return Markdown. */
export function TheoryImageButton({
  subject,
  target,
  onInsert,
}: {
  subject: string;
  target: string;
  onInsert: (markdown: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setOpen(false);
    setFile(null);
    setAlt("");
    setProgress(null);
    setError(null);
  }

  function pick(f: File | undefined) {
    setError(null);
    if (!f) return setFile(null);
    if (!TYPES.includes(f.type)) return setError("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
    if (f.size > MAX_BYTES) return setError("Ảnh quá lớn (tối đa 5 MB).");
    setFile(f);
  }

  async function upload() {
    if (!file) return;
    setError(null);
    setProgress(0);
    const { data, error: apiError } = await adminContentTheoryImage({
      body: { subject, content_type: file.type, size: file.size, file_name: file.name },
    });
    if (!data) {
      setProgress(null);
      return setError(errorText(apiError));
    }
    const failed = await putWithProgress(data, file, setProgress);
    if (failed) {
      setProgress(null);
      return setError(failed);
    }
    onInsert(imageMarkdown(data.id, alt));
    reset();
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
      >
        <ImagePlus aria-hidden className="size-4" /> Chèn ảnh
      </button>
    );

  return (
    <div
      role="group"
      aria-label={`Chèn ảnh vào ${target}`}
      className="flex w-full flex-wrap items-end gap-2 rounded-xl bg-blue-50/60 p-3 ring-1 ring-blue-100"
    >
      <label className="flex flex-col text-xs font-semibold text-slate-600">
        Ảnh (JPG, PNG, WebP, tối đa 5 MB)
        <input
          type="file"
          accept={TYPES.join(",")}
          disabled={progress !== null}
          onChange={(e) => pick(e.target.files?.[0])}
          className="mt-1 text-sm"
        />
      </label>
      <label className="flex min-w-48 flex-1 flex-col text-xs font-semibold text-slate-600">
        Mô tả ảnh
        <input
          value={alt}
          maxLength={120}
          onChange={(e) => setAlt(e.target.value)}
          placeholder={DEFAULT_ALT}
          className="mt-1 rounded-lg bg-white px-2 py-1 text-sm ring-1 ring-slate-200"
        />
      </label>
      <Button type="button" disabled={!file || progress !== null} onClick={() => void upload()}>
        {progress === null ? "Tải lên và chèn" : `Đang tải ${progress}%`}
      </Button>
      <button
        type="button"
        aria-label="Đóng chèn ảnh"
        onClick={reset}
        disabled={progress !== null}
        className="rounded p-1 text-slate-500 hover:bg-white"
      >
        <X className="size-4" />
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
