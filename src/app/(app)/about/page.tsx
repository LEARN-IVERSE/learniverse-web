import type { Metadata } from "next";

import { AboutPage } from "@/features/info/about-page";

export const metadata: Metadata = { title: "Giới thiệu" };

// Public: no <RequireSession>, guests can read it before signing in.
export default function Page() {
  return <AboutPage />;
}
