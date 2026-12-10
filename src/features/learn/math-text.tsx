"use client";

import "katex/dist/katex.min.css";

import ReactMarkdown, { type Components, defaultUrlTransform } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import { remarkNoIndentedCode } from "@/lib/no-indented-code";

import { cn } from "@/lib/utils";

const MEDIA = /^media:([0-9a-f-]{36})$/i;

/** `media:<id>` (an uploaded theory image) becomes its same-origin viewing URL. */
export function mediaUrl(src: string): string | null {
  const m = MEDIA.exec(src);
  return m ? `/api/v1/media/${m[1]}` : null;
}

// react-markdown drops unknown URL schemes, so `media:` is let through here and resolved below.
function urlTransform(url: string): string {
  return MEDIA.test(url) ? url : defaultUrlTransform(url);
}

const components: Components = {
  // Only uploaded images are shown; any other picture source is reduced to its description.
  img: ({ src, alt }) => {
    const url = typeof src === "string" ? mediaUrl(src) : null;
    if (!url) return <span className="text-muted-foreground">{alt ? `[${alt}]` : ""}</span>;
    return (
      // eslint-disable-next-line @next/next/no-img-element -- redirect to a signed storage URL
      <img src={url} alt={alt ?? ""} loading="lazy" className="my-3 max-h-[28rem] rounded-xl" />
    );
  },
};

/** Markdown with $...$ / $$...$$ math (KaTeX); used by theory sections, questions and explanations. */
export function MathText({ md, className }: { md: string; className?: string }) {
  return (
    <div className={cn("lesson-prose", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkNoIndentedCode]}
        rehypePlugins={[rehypeKatex]}
        urlTransform={urlTransform}
        components={components}
      >
        {md}
      </ReactMarkdown>
    </div>
  );
}
