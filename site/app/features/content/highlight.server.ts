import type { Element, Root } from "hast";
import rehypeParse from "rehype-parse";
import rehypePrettyCode, { type Options } from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import { unified } from "unified";
import { visit } from "unist-util-visit";

/**
 * Highlights a CMS code block into the same markup the MDX articles get, so the same styles apply:
 * the same rehype-pretty-code options as vite.config.ts, plus the classes the MDX components give
 * <pre> and <code> (app/components/mdx/index.tsx).
 */
export async function highlightCode(
  code: string,
  cmsLanguage: string | undefined,
  highlightLines?: string,
): Promise<string> {
  const language = shikiLanguages[cmsLanguage ?? ""] ?? cmsLanguage;
  const key = `${language}\0${highlightLines ?? ""}\0${code}`;
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }

  const languageClass = language && language !== "plaintext" ? ` class="language-${language}"` : "";
  // rehype-pretty-code reads fence metadata (line highlights such as "{11}") from `metastring`
  const meta = highlightLines ? ` metastring="${escapeHtml(highlightLines)}"` : "";
  const file = await processor.process(
    `<pre><code${languageClass}${meta}>${escapeHtml(code)}</code></pre>`,
  );
  const html = String(file);
  cache.set(key, html);
  return html;
}

/** Same options as the MDX pipeline in vite.config.ts. */
const prettyCodeOptions: Options = {};

/**
 * CMS code block languages (cms/src/fields/richText.ts) → the Shiki grammars the original MDX
 * fences used (`ts`, `tsx`, `sh`, ...), so CMS code highlights exactly like the MDX did.
 */
const shikiLanguages: Record<string, string> = {
  typescript: "ts",
  javascript: "js",
  shell: "sh",
};

const preClassName = "max-w-full overflow-x-auto rounded-lg bg-card text-foreground";
const codeClassName = "w-fit rounded-lg bg-card p-1 text-foreground";

/** Highlighted HTML by language and code. Content rarely changes, so this stays small. */
const cache = new Map<string, string>();

const processor = unified()
  .use(rehypeParse, { fragment: true })
  .use(rehypePrettyCode, prettyCodeOptions)
  .use(addMdxClasses)
  .use(rehypeStringify);

function addMdxClasses() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "pre") {
        node.properties.className = preClassName.split(" ");
      } else if (node.tagName === "code") {
        node.properties.className = codeClassName.split(" ");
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
