import { expect, test } from "@playwright/test";

import { mockAccountApi, STUDENT } from "./auth-mocks";
import { mockCatalogApi } from "./catalog-mocks";

const AUDIO = "**/api/v1/lessons/sections/5e0c1a1e-0000-4000-8000-000000000001/audio";

test.beforeEach(async ({ page }) => {
  await mockAccountApi(page, { signedIn: STUDENT });
  await mockCatalogApi(page);
});

test("each theory section has a listen button that asks for its clip", async ({ page }) => {
  let asked = 0;
  await page.route(AUDIO, (route) => {
    asked++;
    return route.fulfill({ json: { url: "/storage/speech/clip.mp3" } });
  });
  await page.route("**/storage/speech/clip.mp3", (route) => route.fulfill({ status: 404 }));
  await page.goto("/courses/math/lesson-1");
  const listen = page.getByRole("button", { name: "Nghe mục Phương trình bậc nhất hai ẩn" });
  await expect(listen).toBeVisible();
  await listen.click();
  await expect.poll(() => asked).toBe(1);
  // The fake clip cannot play, so the button comes back with a short message.
  await expect(page.locator("#section-1").getByRole("status")).toHaveText("Chưa phát được, bạn thử lại nhé.");
  await expect(listen).toBeEnabled();
});

test("the server's reason is shown when no clip can be made", async ({ page }) => {
  await page.route(AUDIO, (route) =>
    route.fulfill({
      status: 429,
      json: {
        error: {
          code: "speech_quota_exceeded",
          message: "Hôm nay bạn đã nghe nhiều bài mới rồi. Mai nghe tiếp nhé!",
        },
      },
    }),
  );
  await page.goto("/courses/math/lesson-1");
  await page.getByRole("button", { name: /^Nghe mục/ }).click();
  await expect(page.locator("#section-1").getByRole("status")).toHaveText(
    "Hôm nay bạn đã nghe nhiều bài mới rồi. Mai nghe tiếp nhé!",
  );
});
