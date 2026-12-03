import type { ComponentProps } from "react";

import {
  LinkableH1,
  LinkableH2,
  LinkableH3,
  LinkableH4,
  LinkableH5,
  LinkableH6,
} from "./linkableHeaders";

/**
 * The styled elements article and project bodies are made of. MDX bodies get them through
 * `mdxComponents` (./index.tsx); CMS rich text uses them directly (components/richText.tsx), so
 * both look the same.
 */

export const Heading1 = (props: ComponentProps<"h1">) => (
  <LinkableH1 className="mb-4 mt-10 text-4xl font-bold" {...props} />
);
export const Heading2 = (props: ComponentProps<"h2">) => (
  <LinkableH2 className="mb-4 mt-10 text-3xl font-bold" {...props} />
);
export const Heading3 = (props: ComponentProps<"h3">) => (
  <LinkableH3 className="mb-4 mt-8 text-2xl font-bold" {...props} />
);
export const Heading4 = (props: ComponentProps<"h4">) => (
  <LinkableH4 className="mb-3 mt-6 text-xl font-bold" {...props} />
);
export const Heading5 = (props: ComponentProps<"h5">) => (
  <LinkableH5 className="mb-2 mt-6 font-bold" {...props} />
);
export const Heading6 = (props: ComponentProps<"h6">) => (
  <LinkableH6 className="mb-1 mt-6 font-semibold" {...props} />
);

export const Paragraph = (props: ComponentProps<"p">) => <p className="my-2" {...props} />;

export const TextLink = (props: ComponentProps<"a">) => (
  // oxlint-disable-next-line jsx-a11y/anchor-has-content -- content comes through props.children
  <a className="text-accent-foreground hover:underline" {...props} />
);

export const BulletList = (props: ComponentProps<"ul">) => (
  <ul className="list-inside list-disc pl-10" {...props} />
);

export const NumberedList = (props: ComponentProps<"ol">) => (
  <ol className="list-inside list-decimal pl-10" {...props} />
);

export const ListItem = (props: ComponentProps<"li">) => <li className="my-2" {...props} />;

export const Quote = (props: ComponentProps<"blockquote">) => (
  <blockquote className="mx-4 my-8 border-l-4 border-gray-300 pl-2" {...props} />
);

export const CodeBlock = (props: ComponentProps<"pre">) => (
  <pre className="max-w-full overflow-x-auto rounded-lg bg-card text-foreground" {...props} />
);

export const InlineCode = (props: ComponentProps<"code">) => (
  <code className="w-fit rounded-lg bg-card p-1 text-foreground" {...props} />
);

export const Image = (props: ComponentProps<"img">) => (
  <div className="m-2 flex w-full items-center justify-center">
    {/* oxlint-disable-next-line jsx-a11y/alt-text -- alt comes through props */}
    <img className="max-h-[500px] w-auto" {...props} />
  </div>
);

/** Class names for highlighted code markup that's rendered as HTML (CMS code blocks). */
export const codeBlockClassName = "max-w-full overflow-x-auto rounded-lg bg-card text-foreground";
export const inlineCodeClassName = "w-fit rounded-lg bg-card p-1 text-foreground";
