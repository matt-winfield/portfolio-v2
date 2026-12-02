import { RichText } from "@/components/richText";

import { mdxBodies } from "./mdxBodies";
import type { Body as BodyContent } from "./types";

/** An article or project body: a hardcoded MDX document, or CMS rich text. */
export function Body({ body }: { body: BodyContent }) {
  if (body.kind === "richText") {
    return <RichText root={body.root} />;
  }
  const Mdx = mdxBodies[body.key];
  return Mdx ? <Mdx /> : null;
}
