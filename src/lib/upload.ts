import type { UploadOut } from "@/lib/api-client";
import { apiErrorMessage } from "@/lib/api-error";

/** PUT a file to its upload grant; resolves to an error message, or null on success. */
export function putWithProgress(
  upload: UploadOut,
  file: File,
  onProgress: (pct: number) => void,
): Promise<string | null> {
  return new Promise((resolve) => {
    const fallback = `Không tải được “${file.name}”. Bạn thử lại nhé.`;
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", upload.upload_url);
    xhr.responseType = "json";
    xhr.setRequestHeader("Authorization", `Bearer ${upload.upload_token}`);
    xhr.setRequestHeader("Content-Type", upload.content_type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () =>
      resolve(xhr.status >= 200 && xhr.status < 300 ? null : (apiErrorMessage(xhr.response) ?? fallback));
    xhr.onerror = () => resolve(fallback);
    xhr.send(file);
  });
}
