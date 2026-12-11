import { expect, test } from "@playwright/test";

import { mockAccountApi } from "./auth-mocks";

const PAGES: [string, RegExp, RegExp][] = [
  ["Giới thiệu", /\/about$/, /Về LEARNIVERSE/],
  ["Liên hệ", /\/contact$/, /Liên hệ với chúng mình/],
  ["Điều khoản", /\/terms$/, /Điều khoản sử dụng/],
  ["Chính sách bảo mật", /\/privacy$/, /Chính sách bảo mật/],
];

for (const [label, url, heading] of PAGES) {
  test(`a guest opens "${label}" from the footer`, async ({ page }) => {
    await mockAccountApi(page, { signedIn: null });
    await page.goto("/about");
    await page.getByRole("navigation", { name: "Thông tin" }).getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  });
}

test("the contact page lists the project email", async ({ page }) => {
  await mockAccountApi(page, { signedIn: null });
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: "contact@learniverse.io.vn" })).toHaveAttribute(
    "href",
    "mailto:contact@learniverse.io.vn",
  );
});
