import { highlightCode } from "./highlight.server";
import type { Image, RichTextNode } from "./types";

/**
 * Prepares a CMS rich text document (Lexical JSON) for rendering: uploads become resolved images
 * (absolute URLs) and code blocks become highlighted HTML. Everything else passes through.
 */
export async function prepareRichText(
  root: LexicalNode,
  options: { cmsUrl: string; highlight?: typeof highlightCode },
): Promise<RichTextNode> {
  const highlight = options.highlight ?? highlightCode;
  return prepareNode(root, options.cmsUrl, highlight);
}

/** Resolves a CMS media URL (Payload returns paths like /api/media/file/x.png) against the CMS. */
export function absoluteMediaUrl(url: string, cmsUrl: string): string {
  return new URL(url, cmsUrl).toString();
}

export interface LexicalNode {
  type: string;
  children?: LexicalNode[];
  [key: string]: unknown;
}

async function prepareNode(
  node: LexicalNode,
  cmsUrl: string,
  highlight: typeof highlightCode,
): Promise<RichTextNode> {
  if (node.type === "upload") {
    return { type: "upload", image: uploadImage(node, cmsUrl) };
  }
  if (node.type === "block") {
    const fields = node.fields as
      | { blockType?: string; code?: string; language?: string; highlightLines?: string | null }
      | undefined;
    if (fields?.blockType === "Code") {
      const highlightLines = fields.highlightLines ?? undefined;
      return {
        type: "code",
        html: await highlight(fields.code ?? "", fields.language, highlightLines),
      };
    }
    return { type: "unsupported" };
  }

  const prepared: RichTextNode = {
    type: node.type,
    text: node.text as string | undefined,
    format: node.format as number | string | undefined,
    tag: node.tag as string | undefined,
    listType: node.listType as string | undefined,
  };
  if (node.type === "link" || node.type === "autolink") {
    const fields = node.fields as { url?: string; newTab?: boolean } | undefined;
    prepared.url = fields?.url;
    prepared.newTab = fields?.newTab;
  }
  if (node.children) {
    prepared.children = await Promise.all(
      node.children.map((child) => prepareNode(child, cmsUrl, highlight)),
    );
  }
  return prepared;
}

function uploadImage(node: LexicalNode, cmsUrl: string): Image | undefined {
  const value = node.value as { url?: string | null; alt?: string } | number | undefined;
  if (!value || typeof value !== "object" || !value.url) {
    return undefined;
  }
  return { url: absoluteMediaUrl(value.url, cmsUrl), altText: value.alt ?? "" };
}
