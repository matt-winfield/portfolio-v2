import type { ReactNode } from "react";

import type { RichTextNode, TextFormat } from "@/features/content/types";

import {
  BulletList,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Image,
  InlineCode,
  ListItem,
  NumberedList,
  Paragraph,
  Quote,
  TextLink,
} from "./mdx/elements";

/**
 * Renders CMS rich text with the same elements as the MDX bodies, so both look the same. The
 * server has already prepared the nodes (cmsRichText.server.ts), so this is a direct mapping.
 */
export function RichText({ nodes }: { nodes: RichTextNode[] }) {
  return <Nodes nodes={nodes} />;
}

function Nodes({ nodes }: { nodes: RichTextNode[] }) {
  return nodes.map((node, index) => <Node key={index} node={node} />);
}

function Node({ node }: { node: RichTextNode }): ReactNode {
  switch (node.type) {
    case "paragraph":
      return (
        <Paragraph>
          <Nodes nodes={node.children} />
        </Paragraph>
      );
    case "heading":
      return <Heading level={node.level} nodes={node.children} />;
    case "text":
      return <FormattedText text={node.text} formats={node.formats} />;
    case "linebreak":
      return <br />;
    case "link":
      return (
        <TextLink href={node.url} {...(node.newTab ? { target: "_blank", rel: "noreferrer" } : {})}>
          <Nodes nodes={node.children} />
        </TextLink>
      );
    case "list":
      return <List ordered={node.ordered} items={node.items} />;
    case "quote":
      return (
        <Quote>
          {node.paragraphs.map((paragraph, index) => (
            <Paragraph key={index}>
              <Nodes nodes={paragraph} />
            </Paragraph>
          ))}
        </Quote>
      );
    case "horizontalrule":
      return <hr />;
    case "image":
      // In a paragraph, like an MDX image, so the spacing matches
      return (
        <Paragraph>
          <Image src={node.image.url} alt={node.image.altText} />
        </Paragraph>
      );
    case "code":
      // Highlighted on the server with the MDX pipeline's rehype-pretty-code setup
      return <div className="contents" dangerouslySetInnerHTML={{ __html: node.html }} />;
  }
}

/**
 * A heading. Plain-text headings get a single string child, like in MDX, so the linkable header
 * IDs match.
 */
function Heading({ level, nodes }: { level: 1 | 2 | 3 | 4; nodes: RichTextNode[] }) {
  const Element = headingElements[level];
  const plainText = nodes.every((node) => node.type === "text" && node.formats.length === 0)
    ? nodes.map((node) => (node.type === "text" ? node.text : "")).join("")
    : undefined;
  return <Element>{plainText ?? <Nodes nodes={nodes} />}</Element>;
}

const headingElements = { 1: Heading1, 2: Heading2, 3: Heading3, 4: Heading4 } as const;

function List({ ordered, items }: { ordered: boolean; items: RichTextNode[][] }) {
  const Element = ordered ? NumberedList : BulletList;
  return (
    <Element>
      {items.map((item, index) => (
        <ListItem key={index}>
          <Nodes nodes={item} />
        </ListItem>
      ))}
    </Element>
  );
}

/** Text with its formats applied, innermost first: code, then bold, italic and the rest. */
function FormattedText({ text, formats }: { text: string; formats: TextFormat[] }) {
  return formatOrder.reduce<ReactNode>(
    (content, format) => (formats.includes(format) ? wrap(format, content) : content),
    text,
  );
}

const formatOrder: TextFormat[] = [
  "code",
  "bold",
  "italic",
  "strikethrough",
  "underline",
  "subscript",
  "superscript",
];

function wrap(format: TextFormat, content: ReactNode): ReactNode {
  switch (format) {
    case "code":
      return <InlineCode>{content}</InlineCode>;
    case "bold":
      return <strong>{content}</strong>;
    case "italic":
      return <em>{content}</em>;
    case "strikethrough":
      return <s>{content}</s>;
    case "underline":
      return <u>{content}</u>;
    case "subscript":
      return <sub>{content}</sub>;
    case "superscript":
      return <sup>{content}</sup>;
  }
}
