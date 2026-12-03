import { highlightCode } from "./highlight.server";
import type * as Cms from "./payload-types";
import type { Image, RichTextNode, TextFormat } from "./types";

/**
 * The Lexical JSON the CMS stores for rich text (cms/src/fields/richText.ts), as far as the site
 * reads it. Nodes of any other type are dropped (and logged) when preparing.
 */
export type LexicalNode =
  | { type: "root" | "paragraph" | "quote" | "listitem"; children: LexicalNode[] }
  | { type: "heading"; tag: "h1" | "h2" | "h3" | "h4"; children: LexicalNode[] }
  | { type: "text"; text: string; format: number }
  | { type: "linebreak" | "horizontalrule" }
  | {
      type: "link" | "autolink";
      fields: { url?: string; newTab?: boolean };
      children: LexicalNode[];
    }
  | { type: "list"; listType: "bullet" | "number" | "check"; children: LexicalNode[] }
  | { type: "upload"; value: Cms.Media | number }
  | { type: "block"; fields: CodeBlockFields };

interface CodeBlockFields {
  blockType: "Code";
  code: string;
  language?: string;
  /** Line numbers to highlight (cms/src/components/HighlightLinesField.tsx) */
  highlightLines?: number[] | null;
}

/**
 * Turns a CMS rich text document into render-ready nodes (types.ts): uploads become image URLs on
 * the CMS, code blocks are highlighted, and nested lists and quote paragraphs are restructured the
 * way the MDX bodies have them.
 */
export async function prepareRichText(root: LexicalNode, cmsUrl: string): Promise<RichTextNode[]> {
  return prepareChildren(root, cmsUrl);
}

/** Resolves a CMS media URL (Payload returns paths like /api/media/file/x.png) against the CMS. */
export function absoluteMediaUrl(url: string, cmsUrl: string): string {
  return new URL(url, cmsUrl).toString();
}

/** Lexical's text format bitmask, decoded. */
export function textFormats(format: number): TextFormat[] {
  return formatBits.filter(([, bit]) => format & bit).map(([name]) => name);
}

const formatBits: [TextFormat, number][] = [
  ["bold", 1],
  ["italic", 2],
  ["strikethrough", 4],
  ["underline", 8],
  ["code", 16],
  ["subscript", 32],
  ["superscript", 64],
];

async function prepareChildren(node: LexicalNode, cmsUrl: string): Promise<RichTextNode[]> {
  const children = "children" in node ? node.children : [];
  const prepared = await Promise.all(children.map((child) => prepare(child, cmsUrl)));
  return prepared.filter((child) => child !== undefined);
}

async function prepare(node: LexicalNode, cmsUrl: string): Promise<RichTextNode | undefined> {
  switch (node.type) {
    case "paragraph":
      return { type: "paragraph", children: await prepareChildren(node, cmsUrl) };
    case "heading":
      return {
        type: "heading",
        level: headingLevels[node.tag],
        children: await prepareChildren(node, cmsUrl),
      };
    case "text":
      return { type: "text", text: node.text, formats: textFormats(node.format) };
    case "linebreak":
    case "horizontalrule":
      return { type: node.type };
    case "link":
    case "autolink":
      return {
        type: "link",
        url: node.fields.url ?? "",
        newTab: node.fields.newTab ?? false,
        children: await prepareChildren(node, cmsUrl),
      };
    case "list":
      return {
        type: "list",
        ordered: node.listType === "number",
        items: await listItems(node, cmsUrl),
      };
    case "quote":
      return { type: "quote", paragraphs: splitParagraphs(await prepareChildren(node, cmsUrl)) };
    case "upload":
      return uploadImage(node.value, cmsUrl);
    case "block":
      return {
        type: "code",
        html: await highlightCode(
          node.fields.code,
          node.fields.language,
          node.fields.highlightLines ?? [],
        ),
      };
    case "root":
    case "listitem":
      // Only reached through their parents
      return undefined;
    default:
      console.warn(`Rich text: skipping unsupported node "${(node as { type: string }).type}"`);
      return undefined;
  }
}

const headingLevels = { h1: 1, h2: 2, h3: 3, h4: 4 } as const;

/**
 * A list's items. Lexical stores a nested list as its own item after its parent item; MDX (and
 * HTML) put it inside the parent item, so it's moved there.
 */
async function listItems(list: LexicalNode, cmsUrl: string): Promise<RichTextNode[][]> {
  const items: RichTextNode[][] = [];
  for (const item of "children" in list ? list.children : []) {
    const children = await prepareChildren(item, cmsUrl);
    const previous = items.at(-1);
    if (children.length === 1 && children[0]?.type === "list" && previous) {
      previous.push(children[0]);
    } else {
      items.push(children);
    }
  }
  return items;
}

/**
 * A Lexical quote holds inline content only, so the CMS stores a paragraph break inside a quote
 * as two line breaks (cms/src/seed/markdown.ts). Split there, into the quote's paragraphs.
 */
export function splitParagraphs(nodes: RichTextNode[]): RichTextNode[][] {
  const paragraphs: RichTextNode[][] = [[]];
  nodes.forEach((node, index) => {
    const previous = nodes[index - 1];
    if (node.type === "linebreak" && previous?.type === "linebreak") {
      paragraphs.at(-1)?.pop();
      paragraphs.push([]);
    } else {
      paragraphs.at(-1)?.push(node);
    }
  });
  return paragraphs.filter((paragraph) => paragraph.length > 0);
}

function uploadImage(media: Cms.Media | number, cmsUrl: string): RichTextNode | undefined {
  if (typeof media === "number" || !media.url) {
    return undefined;
  }
  const image: Image = { url: absoluteMediaUrl(media.url, cmsUrl), altText: media.alt };
  return { type: "image", image };
}
