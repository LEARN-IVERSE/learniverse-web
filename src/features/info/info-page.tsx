import type { ReactNode } from "react";

import { PageIntro } from "@/components/layout/page-intro";

/** Frame of the public footer pages (about, contact, terms, privacy); readable without signing in. */
export function InfoPage({
  eyebrow,
  title,
  description,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <article>
      <PageIntro eyebrow={eyebrow} title={title} description={description} />
      {updated && <p className="-mt-4 mb-6 text-sm text-slate-500 italic">Cập nhật lần cuối: {updated}</p>}
      <div className="space-y-5">{children}</div>
    </article>
  );
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[1.75rem] bg-white p-6 ring-1 ring-blue-100">
      <h2 className="font-heading text-2xl font-bold text-slate-900">{title}</h2>
      <div className="lesson-prose mt-3">{children}</div>
    </section>
  );
}

/** A small two- or three-column table; the first row is the header. */
export function InfoTable({ rows }: { rows: ReactNode[][] }) {
  const [head, ...body] = rows;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-blue-50 text-slate-900">
            {head.map((cell, i) => (
              <th key={i} className="border border-blue-100 px-3 py-2 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {row.map((cell, i) => (
                <td key={i} className="border border-blue-100 px-3 py-2 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const CONTACT_EMAIL = "contact@learniverse.io.vn";
export const SCHOOL = "Trường THCS Vĩnh Hưng – Phân hiệu THCS Vĩnh Trị";

// Public pages, also linked under the sign-in card.
export const INFO_LINKS: [string, string][] = [
  ["/about", "Giới thiệu"],
  ["/contact", "Liên hệ"],
  ["/terms", "Điều khoản"],
  ["/privacy", "Chính sách bảo mật"],
];
