import type { Metadata } from "next";

import { PrivacyPage } from "@/features/info/privacy-page";

export const metadata: Metadata = { title: "Chính sách bảo mật" };

// Public: no <RequireSession>, guests can read it before signing in.
export default function Page() {
  return <PrivacyPage />;
}
