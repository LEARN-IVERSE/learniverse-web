import { expect, test } from "@playwright/test";

import { ADMIN, mockAccountApi } from "./auth-mocks";
import { mockCatalogApi } from "./catalog-mocks";

const LESSON_ID = "11111111-1111-4111-8111-111111111111";
const MEDIA_ID = "22222222-2222-4222-8222-222222222222";
// 1x1 transparent PNG
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==",
  "base64",
);

const lesson = {
  id: LESSON_ID,
  subject_code: "math",
  code: "lesson-1",
  version: 3,
  data: {
    code: "lesson-1",
    unit_code: "chapter-1",
    kind: "lesson",
    label: "Bài 1",
    title: "Phương trình bậc nhất hai ẩn",
    status: "published",
    sections: [{ title: "Định nghĩa", body: "Đầu mục.\n\nCuối mục." }],
    teach_reference: null,
    periodic: null,
  },
  questions: [],
};

test("an admin uploads an image into the theory and saves it as media:<id>", async ({ page }) => {
  await mockCatalogApi(page);
  await mockAccountApi(page, { signedIn: ADMIN });
  const sent: { grant?: unknown; put?: string; change?: unknown } = {};
  await page.route("**/api/v1/admin/content/**", (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.replace("/api/v1/admin", "");
    if (path === `/content/lessons/${LESSON_ID}`) return route.fulfill({ json: lesson });
    if (path === "/content/images") {
      sent.grant = req.postDataJSON();
      return route.fulfill({
        json: {
          id: MEDIA_ID,
          upload_url: `/api/v1/media/uploads/${MEDIA_ID}`,
          upload_token: "t",
          content_type: "image/png",
        },
      });
    }
    if (path === "/content/changes") {
      sent.change = req.postDataJSON();
      return route.fulfill({ json: { applied: true, request: null } });
    }
    return route.fulfill({ status: 404, json: { error: { code: "x", message: "?" } } });
  });
  await page.route(`**/api/v1/media/uploads/${MEDIA_ID}`, (route) => {
    sent.put = route.request().headers()["authorization"];
    return route.fulfill({ status: 204 });
  });
  await page.route(`**/api/v1/media/${MEDIA_ID}`, (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: PNG }),
  );

  await page.goto(`/admin/content/lessons/${LESSON_ID}`);
  const body = page.getByLabel("Nội dung mục 1");
  await body.click();
  await body.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(9, 9)); // after "Đầu mục."
  await page.getByRole("button", { name: "Chèn ảnh" }).click();
  const box = page.getByRole("group", { name: "Chèn ảnh vào mục 1" });
  await box.getByLabel(/Ảnh \(JPG/).setInputFiles({ name: "do-thi.png", mimeType: "image/png", buffer: PNG });
  await box.getByLabel("Mô tả ảnh").fill("Đồ thị hàm số");
  await box.getByRole("button", { name: "Tải lên và chèn" }).click();

  await expect(body).toHaveValue(`Đầu mục.\n\n![Đồ thị hàm số](media:${MEDIA_ID})\n\nCuối mục.`);
  await expect(page.getByRole("img", { name: "Đồ thị hàm số" })).toBeVisible();
  expect(sent.grant).toMatchObject({ subject: "math", content_type: "image/png" });
  expect(sent.put).toBe("Bearer t");

  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Đã lưu. Học sinh thấy ngay thay đổi.");
  expect(sent.change).toMatchObject({
    action: "lesson.update",
    lesson: { sections: [{ body: expect.stringContaining(`media:${MEDIA_ID}`) }] },
  });
});

test("a file that is not an image is refused before any upload", async ({ page }) => {
  await mockCatalogApi(page);
  await mockAccountApi(page, { signedIn: ADMIN });
  let asked = false;
  await page.route("**/api/v1/admin/content/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/content/images")) asked = true;
    return route.fulfill({ json: lesson });
  });
  await page.goto(`/admin/content/lessons/${LESSON_ID}`);
  await page.getByRole("button", { name: "Chèn ảnh" }).click();
  const box = page.getByRole("group", { name: "Chèn ảnh vào mục 1" });
  await box
    .getByLabel(/Ảnh \(JPG/)
    .setInputFiles({ name: "bai.pdf", mimeType: "application/pdf", buffer: PNG });
  await expect(box.getByRole("alert")).toHaveText("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
  await expect(box.getByRole("button", { name: "Tải lên và chèn" })).toBeDisabled();
  expect(asked).toBe(false);
});

test("an image can be placed in a question prompt", async ({ page }) => {
  await mockCatalogApi(page);
  await mockAccountApi(page, { signedIn: ADMIN });
  let change: { question?: { prompt?: string } } = {};
  await page.route("**/api/v1/admin/content/**", (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.replace("/api/v1/admin", "");
    if (path === "/content/images")
      return route.fulfill({
        json: {
          id: MEDIA_ID,
          upload_url: `/api/v1/media/uploads/${MEDIA_ID}`,
          upload_token: "t",
          content_type: "image/png",
        },
      });
    if (path === "/content/changes") {
      change = req.postDataJSON();
      return route.fulfill({ json: { applied: true, request: null } });
    }
    return route.fulfill({ json: lesson });
  });
  await page.route(`**/api/v1/media/uploads/${MEDIA_ID}`, (route) => route.fulfill({ status: 204 }));
  await page.route(`**/api/v1/media/${MEDIA_ID}`, (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: PNG }),
  );

  await page.goto(`/admin/content/lessons/${LESSON_ID}`);
  await page.getByRole("tab", { name: /Câu hỏi/ }).click();
  await page.getByRole("button", { name: "Thêm câu hỏi" }).click();
  await expect(page.getByRole("button", { name: "Chèn ảnh" })).toHaveCount(2); // prompt and explanation
  await page.getByLabel(/^Đề bài/).fill("Quan sát hình:");
  await page.getByRole("button", { name: "Chèn ảnh" }).first().click();
  const box = page.getByRole("group", { name: "Chèn ảnh vào đề bài" });
  await box.getByLabel(/Ảnh \(JPG/).setInputFiles({ name: "hinh.png", mimeType: "image/png", buffer: PNG });
  await box.getByRole("button", { name: "Tải lên và chèn" }).click();
  await expect(page.getByLabel(/^Đề bài/)).toHaveValue(
    `Quan sát hình:\n\n![Hình minh họa](media:${MEDIA_ID})`,
  );
  expect(change).toEqual({});
});
