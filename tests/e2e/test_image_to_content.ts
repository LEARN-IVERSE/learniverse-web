import { expect, type Page, test } from "@playwright/test";

import { ADMIN, mockAccountApi } from "./auth-mocks";
import { mockCatalogApi } from "./catalog-mocks";

const LESSON_ID = "11111111-1111-4111-8111-111111111111";
const MEDIA_ID = "33333333-3333-4333-8333-333333333333";
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==",
  "base64",
);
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
    sections: [{ title: "Định nghĩa", body: "Mở đầu." }],
    teach_reference: null,
    periodic: null,
  },
  questions: [],
};

async function mockApi(page: Page, markdown: string) {
  await mockCatalogApi(page);
  await mockAccountApi(page, { signedIn: ADMIN });
  const asked: unknown[] = [];
  await page.route("**/api/v1/admin/content/**", (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path.endsWith("/content/images"))
      return route.fulfill({
        json: {
          id: MEDIA_ID,
          upload_url: `/api/v1/media/uploads/${MEDIA_ID}`,
          upload_token: "t",
          content_type: "image/png",
        },
      });
    if (path.endsWith("/content/ocr")) {
      asked.push(req.postDataJSON());
      return route.fulfill({ json: { markdown, uncertain: ["dòng 2 bị mờ"], uses_left: 19 } });
    }
    return route.fulfill({ json: lesson });
  });
  await page.route(`**/api/v1/media/uploads/${MEDIA_ID}`, (route) => route.fulfill({ status: 204 }));
  await page.route(`**/api/v1/media/${MEDIA_ID}`, (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: PNG }),
  );
  return asked;
}

async function readPhoto(page: Page) {
  await page.goto(`/admin/content/lessons/${LESSON_ID}`);
  const body = page.getByLabel("Nội dung mục 1");
  await body.click();
  await body.press("End");
  await page
    .getByRole("toolbar", { name: "Công cụ soạn mục 1" })
    .getByRole("button", { name: "Từ ảnh (AI)" })
    .click();
  const dialog = page.getByRole("dialog", { name: "Tạo nội dung từ ảnh" });
  await dialog.getByLabel(/Ảnh \(JPG/).setInputFiles({ name: "vo.png", mimeType: "image/png", buffer: PNG });
  await dialog.getByRole("button", { name: "Đọc ảnh" }).click();
  return { body, dialog };
}

test("a photo is read, reviewed, edited and inserted with the original image", async ({ page }) => {
  const asked = await mockApi(page, "### Định nghĩa\n\nPhương trình $ax+by=c$.");
  const { body, dialog } = await readPhoto(page);

  await expect(dialog.getByRole("img", { name: "Ảnh gốc" })).toBeVisible();
  await expect(dialog.getByText("dòng 2 bị mờ")).toBeVisible();
  await expect(dialog.getByText("còn 19 lần đọc ảnh hôm nay")).toBeVisible();
  expect(asked).toEqual([{ subject: "math", media_id: MEDIA_ID }]);

  const text = dialog.getByLabel("Nội dung đọc từ ảnh", { exact: true });
  await text.fill("### Định nghĩa\n\nPhương trình $ax+by=c$ (đã sửa).");
  await dialog.getByLabel("Chèn kèm ảnh gốc").check();
  await dialog.getByRole("button", { name: "Chèn", exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(body).toHaveValue(
    `Mở đầu.\n\n### Định nghĩa\n\nPhương trình $ax+by=c$ (đã sửa).\n\n![Ảnh gốc](media:${MEDIA_ID})`,
  );
});

test("a formula the learner page cannot draw blocks the insert until it is fixed", async ({ page }) => {
  await mockApi(page, "Ta có $\\fracc{1}{2}$.");
  const { dialog } = await readPhoto(page);
  await expect(dialog.getByRole("alert")).toContainText("\\fracc{1}{2}");
  await expect(dialog.getByRole("button", { name: "Chèn", exact: true })).toBeDisabled();
  await dialog.getByLabel("Nội dung đọc từ ảnh", { exact: true }).fill("Ta có $\\frac{1}{2}$.");
  await expect(dialog.getByRole("button", { name: "Chèn", exact: true })).toBeEnabled();
});
