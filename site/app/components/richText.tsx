import type { ComponentType, ReactNode } from "react";

import type { RichTextNode } from "@/features/content/types";

import { mdxComponents } from "./mdx";

/**
 * Renders CMS rich text (Lexical JSON prepared by cmsRichText.server.ts) with the same components
 * the MDX articles use, so CMS content looks the same as the hardcoded content.
 */
export function RichText({ root }: { root: RichTextNode }) {
  return <>{renderChildren(root)}</>;
}

// Lexical text format flags
const formatFlags = {
  bold: 1,
  italic: 2,
  strikethrough: 4,
  underline: 8,
  code: 16,
  subscript: 32,
  superscript: 64,
} as const;

const components = mdxComponents as Record<string, ComponentType<Record<string, unknown>>>;

function renderChildren(node: RichTextNode): ReactNode[] {
  return (node.children ?? []).map((child, index) => renderNode(child, index));
}

function renderNode(node: RichTextNode, key: number): ReactNode {
  switch (node.type) {
    case "paragraph":
      return element("p", key, renderChildren(node));
    case "heading":
      // Plain-text headings get a single string child, like MDX, so the linkable header IDs match
      return element(node.tag ?? "h2", key, textOnly(node) ?? renderChildren(node));
    case "quote":
      return element("blockquote", key, renderQuoteParagraphs(node));
    case "list":
      return element(node.listType === "number" ? "ol" : "ul", key, renderListItems(node));
    case "listitem":
      return element("li", key, renderChildren(node));
    case "link":
    case "autolink":
      return element(
        "a",
        key,
        renderChildren(node),
        node.newTab ? { href: node.url, target: "_blank", rel: "noreferrer" } : { href: node.url },
      );
    case "text":
      return <FormattedText key={key} node={node} />;
    case "linebreak":
      return <br key={key} />;
    case "horizontalrule":
      return <hr key={key} />;
    case "upload":
      // MDX images sit inside a paragraph, so CMS ones do too, to get the same spacing
      return node.image
        ? element(
            "p",
            key,
            element("img", 0, undefined, { src: node.image.url, alt: node.image.altText }),
          )
        : null;
    case "code":
      // Highlighted on the server (highlight.server.ts) from the CMS's own code block content
      return (
        <div key={key} className="contents" dangerouslySetInnerHTML={{ __html: node.html ?? "" }} />
      );
    default:
      return node.children ? <span key={key}>{renderChildren(node)}</span> : null;
  }
}

/**
 * A Lexical quote holds inline content only, so paragraph breaks are stored as two line breaks
 * (cms/src/seed/markdown.ts). Render each part as a paragraph, like the MDX quotes.
 */
function renderQuoteParagraphs(quote: RichTextNode): ReactNode[] {
  const paragraphs: RichTextNode[][] = [[]];
  const children = quote.children ?? [];
  for (let i = 0; i < children.length; i++) {
    const child = children[i]!;
    if (child.type === "linebreak" && children[i + 1]?.type === "linebreak") {
      paragraphs.push([]);
      i++;
    } else {
      paragraphs.at(-1)!.push(child);
    }
  }
  return paragraphs.map((nodes, index) =>
    element("p", index, renderChildren({ type: "paragraph", children: nodes })),
  );
}

/**
 * Lexical stores a nested list as its own list item after the parent item; MDX (and HTML) put it
 * inside the parent item. Render it the MDX way, so nested lists look the same.
 */
function renderListItems(list: RichTextNode): ReactNode[] {
  const items: { node: RichTextNode; nested: RichTextNode[] }[] = [];
  for (const item of list.children ?? []) {
    const onlyChild = item.children?.length === 1 ? item.children[0] : undefined;
    const previous = items.at(-1);
    if (onlyChild?.type === "list" && previous) {
      previous.nested.push(onlyChild);
    } else {
      items.push({ node: item, nested: [] });
    }
  }
  return items.map(({ node, nested }, index) =>
    element("li", index, [
      ...renderChildren(node),
      ...nested.map((child, nestedIndex) =>
        renderNode(child, (node.children?.length ?? 0) + nestedIndex),
      ),
    ]),
  );
}

function FormattedText({ node }: { node: RichTextNode }) {
  const format = typeof node.format === "number" ? node.format : 0;
  let content: ReactNode = node.text ?? "";
  if (format & formatFlags.code) {
    content = element("code", 0, content);
  }
  if (format & formatFlags.bold) {
    content = <strong>{content}</strong>;
  }
  if (format & formatFlags.italic) {
    content = <em>{content}</em>;
  }
  if (format & formatFlags.strikethrough) {
    content = <s>{content}</s>;
  }
  if (format & formatFlags.underline) {
    content = <u>{content}</u>;
  }
  if (format & formatFlags.subscript) {
    content = <sub>{content}</sub>;
  }
  if (format & formatFlags.superscript) {
    content = <sup>{content}</sup>;
  }
  return <>{content}</>;
}

/** An element, rendered with the MDX component for its tag when there is one. */
function element(
  tag: string,
  key: number,
  children: ReactNode,
  props: Record<string, unknown> = {},
): ReactNode {
  const Component = components[tag];
  if (Component) {
    return (
      <Component key={key} {...props}>
        {children}
      </Component>
    );
  }
  const Tag = tag as "div";
  return (
    <Tag key={key} {...props}>
      {children}
    </Tag>
  );
}

/** The node's text if it's only unformatted text, else undefined. */
function textOnly(node: RichTextNode): string | undefined {
  const children = node.children ?? [];
  const allPlainText = children.every(
    (child) => child.type === "text" && (child.format === 0 || child.format === undefined),
  );
  return allPlainText ? children.map((child) => child.text ?? "").join("") : undefined;
}
