import type { Element, Root } from "hast";
import rehypeParse from "rehype-parse";
import { type Options, rehypePrettyCode } from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import type { BundledHighlighterOptions, Highlighter } from "shiki";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import { codeBlockClassName, inlineCodeClassName } from "@/components/mdx/elements";

/**
 * Highlights a CMS code block into the same markup the MDX bodies get (rehype-pretty-code, same
 * theme, plus the classes the MDX components give <pre> and <code>), so the same styles apply.
 *
 * `highlightLines` are line numbers to highlight; rehype-pretty-code reads them as fence metadata.
 */
export async function highlightCode(
  code: string,
  cmsLanguage: string | undefined,
  highlightLines: number[],
): Promise<string> {
  const language = shikiLanguages[cmsLanguage ?? ""] ?? cmsLanguage;
  const languageClass = language && language !== "plaintext" ? ` class="language-${language}"` : "";
  const meta = highlightLines.length > 0 ? ` metastring="${toMetaRanges(highlightLines)}"` : "";
  const file = await processor.process(
    `<pre><code${languageClass}${meta}>${escapeHtml(code)}</code></pre>`,
  );
  return String(file);
}

/** Line numbers as rehype-pretty-code's line-highlight metadata: [7, 8, 9, 12] → "{7-9,12}". */
export function toMetaRanges(lines: number[]): string {
  const sorted = [...new Set(lines)].toSorted((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  for (let index = 0; index < sorted.length; index++) {
    const line = sorted[index]!;
    const next = sorted[index + 1];
    if (next !== line + 1) {
      ranges.push(start === line ? `${line}` : `${start}-${line}`);
      start = next;
    }
  }
  return `{${ranges.join(",")}}`;
}

/**
 * CMS code block languages (cms/src/fields/richText.ts) → the Shiki grammars the original MDX
 * fences used, so CMS code highlights exactly like the MDX did.
 */
const shikiLanguages: Record<string, string> = {
  typescript: "ts",
  javascript: "js",
  shell: "sh",
};

/** The theme rehype-pretty-code uses by default, as in the MDX pipeline (vite.config.ts). */
const theme = "github-dark-dimmed";

/**
 * Only the grammars and theme the CMS needs, with Shiki's JavaScript regex engine (no WebAssembly).
 * Much smaller and cheaper to start than Shiki's full bundle on Workers.
 */
const getHighlighter = (() => {
  let highlighter: Promise<Highlighter> | undefined;
  return (_options: BundledHighlighterOptions<string, string>) => {
    highlighter ??= createHighlighterCore({
      themes: [import("shiki/themes/github-dark-dimmed.mjs")],
      langs: [
        import("shiki/langs/typescript.mjs"),
        import("shiki/langs/tsx.mjs"),
        import("shiki/langs/javascript.mjs"),
        import("shiki/langs/jsx.mjs"),
        import("shiki/langs/json.mjs"),
        import("shiki/langs/shellscript.mjs"),
        import("shiki/langs/css.mjs"),
        import("shiki/langs/html.mjs"),
        import("shiki/langs/yaml.mjs"),
        import("shiki/langs/sql.mjs"),
        import("shiki/langs/csharp.mjs"),
        import("shiki/langs/markdown.mjs"),
      ],
      engine: createJavaScriptRegexEngine(),
    }) as Promise<Highlighter>;
    return highlighter;
  };
})();

const prettyCodeOptions: Options = { theme, getHighlighter };

const processor = unified()
  .use(rehypeParse, { fragment: true })
  .use(rehypePrettyCode, prettyCodeOptions)
  .use(addMdxClasses)
  .use(rehypeStringify);

/** Gives <pre> and <code> the classes the MDX components give them. */
function addMdxClasses() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "pre") {
        node.properties.className = codeBlockClassName.split(" ");
      } else if (node.tagName === "code") {
        node.properties.className = inlineCodeClassName.split(" ");
      }
    });
  };
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
