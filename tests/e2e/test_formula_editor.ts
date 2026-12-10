import { expect, type Page, test } from "@playwright/test";

import { ADMIN, mockAccountApi } from "./auth-mocks";
import { mockCatalogApi } from "./catalog-mocks";

const LESSON_ID = "11111111-1111-4111-8111-111111111111";
const lesson = {
  id: LESSON_ID,
  subject_code: "math",
  code: "lesson-1",
  version: 1,
  data: {
    code: "lesson-1",
    unit_code: "chapter-1",
    kind: "lesson",
    label: "Bài 1",
    title: "Phương trình",
    status: "published",
    sections: [{ title: "Định nghĩa", body: "Ta có " }],
    teach_reference: null,
    periodic: null,
  },
  questions: [],
};

async function openEditor(page: Page) {
  await mockCatalogApi(page);
  await mockAccountApi(page, { signedIn: ADMIN });
  await page.route("**/api/v1/admin/content/**", (route) => route.fulfill({ json: lesson }));
  await page.goto(`/admin/content/lessons/${LESSON_ID}`);
  const body = page.getByLabel("Nội dung mục 1");
  await body.click();
  await body.press("End");
  return body;
}

test("a fraction is built with buttons and boxes, then inserted as $…$", async ({ page }) => {
  const body = await openEditor(page);
  await page
    .getByRole("toolbar", { name: "Công cụ soạn mục 1" })
    .getByRole("button", { name: "Công thức" })
    .click();
  const dialog = page.getByRole("dialog", { name: "Chèn công thức" });
  await expect(dialog.locator("math-field")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Chèn" })).toBeDisabled();

  await dialog.getByRole("button", { name: "Phân số" }).click();
  await page.keyboard.type("1");
  await page.keyboard.press("Tab");
  await page.keyboard.type("2");
  await expect(dialog.getByRole("region", { name: "Học sinh sẽ thấy" }).locator(".katex")).toBeVisible();
  await dialog.getByRole("button", { name: "Chèn" }).click();

  await expect(dialog).toBeHidden();
  // MathLive writes the short form \frac12, which KaTeX draws the same.
  await expect(body).toHaveValue(/^Ta có \$\\frac(12|\{1\}\{2\})\$$/);
  await expect(page.locator(".lesson-prose .katex").first()).toBeVisible();
});

test("a system of equations goes on its own line, and an existing formula can be edited", async ({
  page,
}) => {
  const body = await openEditor(page);
  const toolbar = page.getByRole("toolbar", { name: "Công cụ soạn mục 1" });
  await toolbar.getByRole("button", { name: "Công thức" }).click();
  const dialog = page.getByRole("dialog", { name: "Chèn công thức" });
  await dialog.getByRole("tab", { name: "Phương trình" }).click();
  await dialog.getByRole("button", { name: "Hệ hai phương trình (ngoặc nhọn)" }).click();
  await page.keyboard.type("x+y=3");
  await page.keyboard.press("Tab");
  await page.keyboard.type("x-y=1");
  await dialog.getByLabel("Riêng một dòng").check();
  await dialog.getByRole("button", { name: "Chèn" }).click();
  await expect(body).toHaveValue(/^Ta có\n\n\$\$\n\\begin\{cases\}x\+y=3\\\\ ?x-y=1\\end\{cases\}\n\$\$$/);

  await body.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(12, 12));
  await toolbar.getByRole("button", { name: "Công thức" }).click();
  const edit = page.getByRole("dialog", { name: "Chèn công thức" });
  await expect(edit.getByRole("heading", { name: "Sửa công thức" })).toBeVisible();
  await expect(edit.getByRole("button", { name: "Cập nhật" })).toBeEnabled();
  await edit.getByRole("button", { name: "Hủy" }).click();
  await expect(edit).toBeHidden();
});

test("bold and list buttons write the Markdown for the teacher", async ({ page }) => {
  const body = await openEditor(page);
  const toolbar = page.getByRole("toolbar", { name: "Công cụ soạn mục 1" });
  await toolbar.getByRole("button", { name: "In đậm" }).click();
  await expect(body).toHaveValue("Ta có **chữ đậm**");
  await toolbar.getByRole("button", { name: "Danh sách" }).click();
  await expect(body).toHaveValue("- Ta có **chữ đậm**");
});

test("the 'hoặc' bracket produces LaTeX that the learner page can draw", async ({ page }) => {
  const body = await openEditor(page);
  await page
    .getByRole("toolbar", { name: "Công cụ soạn mục 1" })
    .getByRole("button", { name: "Công thức" })
    .click();
  const dialog = page.getByRole("dialog", { name: "Chèn công thức" });
  await dialog.getByRole("tab", { name: "Phương trình" }).click();
  await dialog.getByRole("button", { name: "Hoặc (ngoặc vuông)" }).click();
  await page.keyboard.type("x=1");
  await page.keyboard.press("Tab");
  await page.keyboard.type("x=2");
  await expect(dialog.getByRole("button", { name: "Chèn" })).toBeEnabled();
  await dialog.getByRole("button", { name: "Chèn" }).click();
  await expect(body).toHaveValue(/x=1[\s\S]*x=2/);
});
