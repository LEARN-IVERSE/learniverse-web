"use client";

import { FolderOpen } from "lucide-react";

/** A clearly visible "choose file" button with the chosen file's name; the native input stays hidden. */
export function FilePicker({
  label,
  accept,
  fileName,
  disabled = false,
  onPick,
}: {
  label: string;
  accept: string;
  fileName: string | null;
  disabled?: boolean;
  onPick: (file: File | undefined) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
      {label}
      <span className="flex flex-wrap items-center gap-2">
        <input
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={(e) => {
            onPick(e.target.files?.[0]);
            e.target.value = "";
          }}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-blue-700 ring-1 ring-blue-300 hover:bg-blue-50 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
        >
          <FolderOpen className="size-4" /> {fileName ? "Chọn tệp khác" : "Chọn tệp"}
        </span>
        <span className="max-w-56 truncate text-sm font-normal text-slate-700">
          {fileName ?? "Chưa chọn tệp nào"}
        </span>
      </span>
    </label>
  );
}
