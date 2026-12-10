"use client";

import { ScanText, X } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { MathText, mediaUrl } from "@/features/learn/math-text";
import { adminContentReadImage, adminContentTheoryImage } from "@/lib/api-client";
import { putWithProgress } from "@/lib/upload";

import { errorText } from "./content-labels";
import { EditorToolbar } from "./editor-toolbar";
import { renderable } from "./formula-dialog";
import { formulas } from "./markdown-edit";
import { imageMarkdown } from "./theory-image";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 << 20;

/** Formulas in `md` that the learner page could not draw. */
export function brokenFormulas(md: string): string[] {
  return formulas(md)
    .filter((f) => !renderable(f.latex, f.display))
    .map((f) => f.latex);
}

type Read = { mediaId: string; markdown: string; uncertain: string[]; usesLeft: number };

/** Photo -> AI transcription -> review and edit -> insert. Nothing reaches the lesson until "Chèn". */
export function OcrDialog({
  subject,
  onInsert,
  onClose,
}: {
  subject: string;
  onInsert: (markdown: string) => void;
  onClose: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<"pick" | "working" | "review">("pick");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [read, setRead] = useState<Read | null>(null);
  const [text, setText] = useState("");
  const [withPhoto, setWithPhoto] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);

  function pick(f: File | undefined) {
    setError(null);
    if (!f) return setFile(null);
    if (!TYPES.includes(f.type)) return setError("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
    if (f.size > MAX_BYTES) return setError("Ảnh quá lớn (tối đa 5 MB).");
    setFile(f);
  }

  async function start() {
    if (!file) return;
    setError(null);
    setStep("working");
    setProgress(0);
    let mediaId = read?.mediaId;
    if (!mediaId) {
      const { data, error: grantError } = await adminContentTheoryImage({
        body: { subject, content_type: file.type, size: file.size, file_name: file.name },
      });
      if (!data) {
        setStep("pick");
        return setError(errorText(grantError));
      }
      const failed = await putWithProgress(data, file, setProgress);
      if (failed) {
        setStep("pick");
        return setError(failed);
      }
      mediaId = data.id;
    }
    const { data, error: readError } = await adminContentReadImage({ body: { subject, media_id: mediaId } });
    if (!data) {
      setRead((cur) => cur ?? { mediaId: mediaId!, markdown: "", uncertain: [], usesLeft: 0 });
      setStep("pick");
      return setError(errorText(readError));
    }
    setRead({ mediaId, markdown: data.markdown, uncertain: data.uncertain ?? [], usesLeft: data.uses_left });
    setText(data.markdown);
    setStep("review");
  }

  const broken = step === "review" ? brokenFormulas(text) : [];
  const finished = () => {
    const parts = [text.trim()];
    if (withPhoto && read) parts.push(imageMarkdown(read.mediaId, "Ảnh gốc"));
    onInsert(parts.filter(Boolean).join("\n\n"));
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-3">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tạo nội dung từ ảnh"
        className="max-h-[94vh] w-full max-w-5xl space-y-3 overflow-auto rounded-[1.5rem] bg-white p-4 shadow-xl"
      >
        <header className="flex items-center gap-2">
          <h2 className="font-heading text-lg font-bold">Tạo nội dung từ ảnh (AI)</h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            disabled={step === "working"}
            className="ml-auto rounded p-1 hover:bg-slate-100"
          >
            <X className="size-5" />
          </button>
        </header>
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
          Dùng cho tài liệu tự soạn (vở ghi, bảng, đề tự ra). Không chụp nguyên trang sách giáo khoa để chép
          lại. AI có thể đọc nhầm: luôn đối chiếu với ảnh trước khi chèn.
        </p>

        {step !== "review" && (
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col text-xs font-semibold text-slate-600">
              Ảnh (JPG, PNG, WebP, tối đa 5 MB)
              <input
                type="file"
                accept={TYPES.join(",")}
                disabled={step === "working"}
                onChange={(e) => {
                  setRead(null);
                  pick(e.target.files?.[0]);
                }}
                className="mt-1 text-sm"
              />
            </label>
            <Button type="button" disabled={!file || step === "working"} onClick={() => void start()}>
              <ScanText aria-hidden className="size-4" />
              {step === "working"
                ? progress < 100 && !read
                  ? `Đang tải ${progress}%`
                  : "AI đang đọc ảnh…"
                : "Đọc ảnh"}
            </Button>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}

        {step === "review" && read && (
          <div className="grid gap-3 lg:grid-cols-2">
            <figure className="space-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element -- redirect to a signed storage URL */}
              <img
                src={mediaUrl(`media:${read.mediaId}`) ?? ""}
                alt="Ảnh gốc"
                className="max-h-[60vh] w-full rounded-xl object-contain ring-1 ring-slate-200"
              />
              <figcaption className="text-xs text-muted-foreground">
                Ảnh gốc · còn {read.usesLeft} lần đọc ảnh hôm nay
              </figcaption>
            </figure>
            <div className="space-y-2">
              {read.uncertain.length > 0 && (
                <div className="rounded-xl bg-amber-50 p-2 text-sm text-amber-900 ring-1 ring-amber-200">
                  <p className="font-semibold">AI không chắc ở các chỗ sau, bạn kiểm tra lại:</p>
                  <ul className="list-disc pl-5">
                    {read.uncertain.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                </div>
              )}
              <EditorToolbar
                box={box}
                value={text}
                onChange={setText}
                subject={subject}
                target="nội dung đọc từ ảnh"
                ocr={false}
              />
              <textarea
                ref={box}
                aria-label="Nội dung đọc từ ảnh"
                rows={10}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 font-mono text-sm ring-1 ring-slate-200"
              />
              <section
                aria-label="Học sinh sẽ thấy"
                className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100"
              >
                <p className="mb-1 text-xs font-semibold text-slate-500">Học sinh sẽ thấy</p>
                <MathText md={text || "_(trống)_"} />
              </section>
              {broken.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 p-2 text-sm text-rose-800 ring-1 ring-rose-200"
                >
                  <p className="font-semibold">Công thức chưa vẽ được, hãy sửa trước khi chèn:</p>
                  <ul className="list-disc pl-5 font-mono text-xs">
                    {broken.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={withPhoto} onChange={(e) => setWithPhoto(e.target.checked)} />{" "}
                Chèn kèm ảnh gốc
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="button" disabled={broken.length > 0 || !text.trim()} onClick={finished}>
                  Chèn
                </Button>
                <Button type="button" variant="outline" onClick={() => void start()}>
                  Đọc lại
                </Button>
                <Button type="button" variant="outline" onClick={onClose}>
                  Hủy
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
