import type { MDXComponents } from "mdx/types";

import {
  BulletList,
  CodeBlock,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Image,
  InlineCode,
  ListItem,
  NumberedList,
  Paragraph,
  Quote,
  TextLink,
} from "./elements";

/** The element for each Markdown tag in MDX bodies (provided by MDXProvider in __root.tsx). */
export const mdxComponents: MDXComponents = {
  h1: Heading1,
  h2: Heading2,
  h3: Heading3,
  h4: Heading4,
  h5: Heading5,
  h6: Heading6,
  p: Paragraph,
  a: TextLink,
  ul: BulletList,
  ol: NumberedList,
  li: ListItem,
  blockquote: Quote,
  pre: CodeBlock,
  code: InlineCode,
  img: Image,
};
