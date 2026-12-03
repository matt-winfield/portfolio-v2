import { RichText } from "@/components/richText";

import { mdxBodies } from "./mdxBodies";
import type { Body as BodyContent } from "./types";

/** An article or project body: a built-in MDX document, or CMS rich text. */
export function Body({ body }: { body: BodyContent }) {
  if (body.kind === "richText") {
    return <RichText nodes={body.nodes} />;
  }
  const Mdx = mdxBodies[body.key];
  return Mdx ? <Mdx /> : null;
}
