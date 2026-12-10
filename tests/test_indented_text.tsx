// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { SafeMarkdown } from "@/features/community/safe-markdown";
import { MathText } from "@/features/learn/math-text";

const md = "Mở đầu\n\n    – Nay con phải tạm ra tòng quân.\n\n```\nfenced\n```";

test.each([
  ["MathText", MathText],
  ["SafeMarkdown", SafeMarkdown],
])("%s keeps indented lines as text; fenced code still works", (_, View) => {
  const html = renderToStaticMarkup(<View md={md} />);
  expect(html).toContain("<p>– Nay con phải tạm ra tòng quân.</p>");
  expect(html.match(/<pre>/g)).toHaveLength(1);
  expect(html).toContain("fenced");
});
