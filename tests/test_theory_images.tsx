import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { imageMarkdown } from "@/features/admin/theory-image";
import { MathText, mediaUrl } from "@/features/learn/math-text";

const ID = "11111111-1111-4111-8111-111111111111";

describe("theory images", () => {
  afterEach(cleanup);

  it("maps media:<id> to the same-origin viewing URL and nothing else", () => {
    expect(mediaUrl(`media:${ID}`)).toBe(`/api/v1/media/${ID}`);
    expect(mediaUrl("https://example.com/a.png")).toBeNull();
    expect(mediaUrl("media:../../etc")).toBeNull();
  });

  it("shows uploaded images and reduces any other picture to its description", () => {
    render(<MathText md={`![Đồ thị](media:${ID})\n\n![Ảnh ngoài](https://example.com/a.png)`} />);
    const img = screen.getByRole("img", { name: "Đồ thị" });
    expect(img.getAttribute("src")).toBe(`/api/v1/media/${ID}`);
    expect(screen.queryByRole("img", { name: "Ảnh ngoài" })).toBeNull();
    expect(screen.getByText("[Ảnh ngoài]")).toBeTruthy();
  });

  it("writes safe Markdown with a default description", () => {
    expect(imageMarkdown(ID, "")).toBe(`![Hình minh họa](media:${ID})`);
    expect(imageMarkdown(ID, "Hình [1]\nmới")).toBe(`![Hình  1  mới](media:${ID})`);
  });
});
