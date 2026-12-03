import { randomUUID } from "node:crypto";

/** Code fence languages in the original MDX, mapped to the CMS's code block languages. */
const fenceLanguages: Record<string, string> = {
  "": "plaintext",
  ts: "typescript",
  tsx: "tsx",
  js: "javascript",
  jsx: "javascript",
  sh: "shell",
  bash: "shell",
  json: "json",
};

/** `![alt](/images/file)` on a line of its own. */
const imageLine = /^!\[([^\]]*)\]\(\/images\/([^)\s]+)\)\s*$/;
const imagePlaceholder = /^@@image:([^|@]+)\|([^@]*)@@$/;
/** Stands in for a blank line inside a quote; see splitQuoteParagraphs. */
const quoteParagraphBreak = "@@paragraph@@";

/**
 * Prepares the original MDX for Payload's Markdown-to-Lexical converter:
 * - Code fence languages are normalised to the CMS's code block languages (bare fences become
 *   plaintext, `ts` becomes typescript, and so on). Fence metadata (rehype-pretty-code line
 *   highlights, e.g. "```ts {11}") is returned in `codeHighlights`, one entry per code block, for
 *   `applyCodeHighlights`.
 * - A blank `>` line inside a quote (a paragraph break) becomes a marker, because Lexical quotes
 *   can't hold paragraphs. `splitQuoteParagraphs` turns it into a double line break.
 * - Images (`![alt](/images/file)` lines) become placeholder paragraphs, because the converter
 *   doesn't create upload nodes. `replaceImagePlaceholders` swaps them for uploads afterwards.
 *
 * Returns the Markdown, the images it references (file name and alt text) and the code blocks'
 * line highlights.
 */
export function prepareMarkdown(source: string): {
  markdown: string;
  images: { file: string; alt: string }[];
  codeHighlights: string[];
} {
  const images: { file: string; alt: string }[] = [];
  const codeHighlights: string[] = [];
  let inFence = false;

  const lines = source.split("\n").map((line) => {
    // Opening fences can carry rehype-pretty-code metadata, e.g. "```ts {11}" highlights line 11
    const fence = /^(\s*)```(\w*)(?:\s+(.*))?$/.exec(line);
    if (fence) {
      const [, indent, language = "", meta = ""] = fence;
      if (inFence) {
        inFence = false;
        return line;
      }
      inFence = true;
      codeHighlights.push(meta.trim());
      return `${indent}\`\`\`${fenceLanguages[language] ?? language}`;
    }
    if (!inFence && /^>\s*$/.test(line)) {
      return `> ${quoteParagraphBreak}`;
    }
    const image = inFence ? null : imageLine.exec(line);
    if (image) {
      const [, alt = "", file = ""] = image;
      images.push({ file, alt });
      // Blank lines around it, so each image is a paragraph of its own
      return `\n@@image:${file}|${alt}@@\n`;
    }
    return line;
  });

  return { markdown: lines.join("\n"), images, codeHighlights };
}

/**
 * Sets each code block's `highlightLines` from `prepareMarkdown`'s `codeHighlights` (fence
 * metadata such as "{7-19,28-30}"), in document order, as line numbers.
 */
export function applyCodeHighlights<T extends { root: LexicalNode }>(
  state: T,
  codeHighlights: string[],
): T {
  let index = 0;
  const visit = (node: LexicalNode): LexicalNode => {
    if (
      node.type === "block" &&
      (node.fields as { blockType?: string } | undefined)?.blockType === "Code"
    ) {
      const highlightLines = parseLineHighlights(codeHighlights[index++] ?? "");
      return highlightLines.length > 0
        ? { ...node, fields: { ...(node.fields as object), highlightLines } }
        : node;
    }
    return node.children ? { ...node, children: node.children.map(visit) } : node;
  };
  return { ...state, root: visit(state.root) };
}

/** rehype-pretty-code line-highlight metadata as line numbers: "{7-9,12}" → [7, 8, 9, 12]. */
export function parseLineHighlights(meta: string): number[] {
  const ranges = /\{([\d,\s-]+)\}/.exec(meta)?.[1] ?? "";
  return ranges
    .split(",")
    .map((range) => range.trim())
    .filter(Boolean)
    .flatMap((range) => {
      const [start = 0, end = start] = range.split("-").map(Number);
      return Array.from({ length: end - start + 1 }, (_, offset) => start + offset);
    });
}

/**
 * Replaces the paragraph-break markers `prepareMarkdown` leaves in quotes with two line breaks.
 * The site renders a quote's double line breaks as separate paragraphs, like the original MDX.
 */
export function splitQuoteParagraphs<T extends { root: LexicalNode }>(state: T): T {
  const visit = (node: LexicalNode): LexicalNode => {
    if (!node.children) {
      return node;
    }
    const children = node.children.flatMap((child): LexicalNode[] => {
      if (child.type !== "text" || !child.text?.includes(quoteParagraphBreak)) {
        return [visit(child)];
      }
      return child.text
        .split(quoteParagraphBreak)
        .flatMap((part, i) => [
          ...(i > 0 ? [lineBreak(), lineBreak()] : []),
          ...(part ? [{ ...child, text: part }] : []),
        ]);
    });
    return { ...node, children };
  };
  return { ...state, root: visit(state.root) };
}

function lineBreak(): LexicalNode {
  return { type: "linebreak", version: 1 };
}

interface LexicalNode {
  type: string;
  children?: LexicalNode[];
  text?: string;
  [key: string]: unknown;
}

/**
 * Replaces the image placeholder paragraphs from `prepareMarkdown` with upload nodes pointing at
 * the media documents. `mediaIdFor` maps an image file name to its media document ID.
 */
export function replaceImagePlaceholders<T extends { root: LexicalNode }>(
  state: T,
  mediaIdFor: (file: string) => number | string,
): T {
  return { ...state, root: replaceInNode(state.root, mediaIdFor) };
}

function replaceInNode(
  node: LexicalNode,
  mediaIdFor: (file: string) => number | string,
): LexicalNode {
  if (!node.children) {
    return node;
  }
  return {
    ...node,
    children: node.children.map((child) => {
      const placeholder = placeholderIn(child);
      return placeholder
        ? uploadNode(mediaIdFor(placeholder.file))
        : replaceInNode(child, mediaIdFor);
    }),
  };
}

/** The image file, if this node is a paragraph holding only an image placeholder. */
function placeholderIn(node: LexicalNode): { file: string } | undefined {
  if (node.type !== "paragraph" || node.children?.length !== 1) {
    return undefined;
  }
  const [only] = node.children;
  const match = only?.type === "text" ? imagePlaceholder.exec(only.text?.trim() ?? "") : null;
  return match?.[1] ? { file: match[1] } : undefined;
}

function uploadNode(mediaId: number | string): LexicalNode {
  return {
    type: "upload",
    version: 3,
    format: "",
    id: randomUUID(),
    fields: {},
    relationTo: "media",
    value: mediaId,
  };
}
