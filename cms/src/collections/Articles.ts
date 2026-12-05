import type { CollectionConfig } from "payload";

import { draftContent, drafts, pendingChangesGuard } from "../access";
import { previewsOn } from "../preview";
import { slugField } from "../fields/slug";

export const Articles: CollectionConfig = {
  slug: "articles",
  admin: {
    components: { edit: pendingChangesGuard },
    ...previewsOn((doc) => (typeof doc.slug === "string" && doc.slug ? `/blog/${doc.slug}` : null)),
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "publishedAt"],
  },
  defaultSort: "-publishedAt",
  access: draftContent,
  versions: drafts,
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    slugField(),
    { name: "description", type: "textarea", localized: true },
    {
      name: "publishedAt",
      type: "date",
      required: true,
      index: true,
      admin: {
        date: { pickerAppearance: "dayOnly" },
        position: "sidebar",
      },
    },
    {
      name: "lastUpdatedAt",
      type: "date",
      admin: {
        date: { pickerAppearance: "dayOnly" },
        position: "sidebar",
        description: "Shown as 'Updated' when different from the published date",
      },
    },
    {
      name: "tags",
      type: "text",
      hasMany: true,
      localized: true,
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: { description: "Cover image" },
    },
    { name: "content", type: "richText", required: true, localized: true },
  ],
};
