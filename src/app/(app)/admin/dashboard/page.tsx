import type { Metadata } from "next";

import { AdminDashboard } from "@/features/admin/admin-pages";
import { RequireRole } from "@/features/auth/require-role";
import { RequireSession } from "@/features/auth/require-session";

export const metadata: Metadata = { title: "Thống kê" };

export default function Page() {
  return (
    <RequireSession>
      <RequireRole roles={["admin"]}>
        <AdminDashboard />
      </RequireRole>
    </RequireSession>
  );
}
