import type { Metadata } from "next";

import { TermsPage } from "@/features/info/terms-page";

export const metadata: Metadata = { title: "Điều khoản sử dụng" };

// Public: no <RequireSession>, guests can read it before signing in.
export default function Page() {
  return <TermsPage />;
}
