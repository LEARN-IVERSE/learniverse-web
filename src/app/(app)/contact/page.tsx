import type { Metadata } from "next";

import { ContactPage } from "@/features/info/contact-page";

export const metadata: Metadata = { title: "Liên hệ" };

// Public: no <RequireSession>, guests can read it before signing in.
export default function Page() {
  return <ContactPage />;
}
