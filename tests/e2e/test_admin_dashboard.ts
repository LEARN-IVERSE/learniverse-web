import { expect, type Page, test } from "@playwright/test";

import { ADMIN, mockAccountApi, STUDENT } from "./auth-mocks";
import { mockCatalogApi } from "./catalog-mocks";

const overview = (range: string) => ({
  period: range,
  since: range === "all" ? null : "2026-11-10",
  users: {
    by_role: { student: 40, teacher: 3, admin: 2 },
    new_in_period: 7,
    active_in_period: 21,
    locked: 1,
  },
  study_seconds: range === "7d" ? 3600 : 45000,
  study_by_day: [
    { day: "2026-12-08", seconds: 1800 },
    { day: "2026-12-09", seconds: 1800 },
  ],
  study_by_subject: [
    { code: "math", name: "Toán 9", seconds: 30000, completed_lessons: 5 },
    { code: "english", name: "Tiếng Anh 9", seconds: 15000, completed_lessons: 2 },
  ],
  stars: { total: 30, by_subject: { math: 20, english: 10 }, by_activity: { theory: 12, ai_teaching: 4 } },
  streaks: { active_learners: 9, longest_current: 12 },
  contribution_points: 315,
});

const ai = {
  period: "30d",
  messages: 120,
  images: 8,
  teach_sessions: 6,
  calls: 140,
  input_tokens: 52000,
  output_tokens: 31000,
  cost_by_day: [{ day: "2026-12-09", est_cost_usd: 0.0123, calls: 40 }],
  top_users: [
    {
      user_id: "u1",
      name: "Nguyễn Văn An",
      email: "an@example.com",
      messages: 30,
      images: 2,
      input_tokens: 1200,
      output_tokens: 800,
    },
  ],
};

const row = (i: number) => ({
  user_id: `u${i}`,
  name: `Học sinh ${i}`,
  email: `hs${i}@example.com`,
  study_seconds: 600 * i,
  completed_lessons: i % 3,
  stars: i,
  streak: 2,
  points: 5 * i,
  ai_messages: i,
  ai_input_tokens: 100 * i,
  ai_output_tokens: 50 * i,
  last_login_at: "2026-12-09T03:00:00Z",
  is_locked: false,
});

async function mockStats(page: Page) {
  const asked: URLSearchParams[] = [];
  await page.route("**/api/v1/admin/stats/**", (route) => {
    const url = new URL(route.request().url());
    asked.push(url.searchParams);
    const range = url.searchParams.get("range") ?? "30d";
    if (url.pathname.endsWith("/overview")) return route.fulfill({ json: overview(range) });
    if (url.pathname.endsWith("/ai")) return route.fulfill({ json: { ...ai, period: range } });
    const q = url.searchParams.get("q") ?? "";
    const items = q ? [row(2)] : [row(1), row(2), row(3)];
    return route.fulfill({
      json: { items, total: q ? 1 : 45, page: Number(url.searchParams.get("page") ?? 1), pages: q ? 1 : 3 },
    });
  });
  return asked;
}

test.describe("admin dashboard (K14)", () => {
  test.beforeEach(async ({ page }) => {
    await mockCatalogApi(page);
  });

  test("an admin reads the cards, charts and learner table, then filters and searches", async ({ page }) => {
    await mockAccountApi(page, { signedIn: ADMIN });
    const asked = await mockStats(page);
    await page.goto("/admin/dashboard");

    await expect(page.getByText("40 học sinh · 3 giáo viên · 2 quản trị")).toBeVisible();
    await expect(page.getByText("12 giờ 30 phút")).toBeVisible();
    await expect(page.getByLabel("Biểu đồ thời gian học theo ngày")).toBeVisible();
    await expect(page.getByRole("cell", { name: "Toán 9" })).toBeVisible();
    // No total AI money anywhere on the page (owner's request).
    await expect(page.getByText(/Tổng chi phí|Tổng tiền/)).toHaveCount(0);
    await expect(page.getByRole("cell", { name: "1.200 / 800" })).toBeVisible();
    await expect(page.getByText(/\$0\.00/)).toHaveCount(0); // no money per account
    await expect(page.getByRole("cell", { name: /Học sinh 3/ })).toBeVisible();

    await page.getByRole("radio", { name: "7 ngày" }).click();
    await expect(page.getByText("1 giờ 0 phút")).toBeVisible();
    expect(asked.some((p) => p.get("range") === "7d")).toBe(true);

    await page.getByLabel("Sắp xếp theo").selectOption("ai_tokens");
    await expect.poll(() => asked.some((p) => p.get("sort") === "ai_tokens")).toBe(true);
    await page.getByLabel("Tên hoặc email học sinh").fill("hs2");
    await page.getByRole("button", { name: "Tìm", exact: true }).click();
    await expect(page.getByText("Học sinh 3")).toHaveCount(0);
    await expect(page.getByText("hs2@example.com")).toBeVisible();

    await page.getByLabel("Tên hoặc email học sinh").fill("");
    await page.getByRole("button", { name: "Tìm", exact: true }).click();
    await page.getByRole("button", { name: "Trang sau" }).click();
    await expect(page.getByText("Trang 2/3")).toBeVisible();
  });

  test("a learner cannot open the dashboard", async ({ page }) => {
    await mockAccountApi(page, { signedIn: STUDENT });
    await mockStats(page);
    await page.goto("/admin/dashboard");
    await expect(page.getByText("40 học sinh · 3 giáo viên · 2 quản trị")).toHaveCount(0);
  });
});
