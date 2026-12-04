import type { CollectionConfig } from "payload";

import { draftContent, drafts, pendingChangesGuard } from "../access";
import { previewsOn } from "../preview";
import { slugField } from "../fields/slug";

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    components: { edit: pendingChangesGuard },
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "order"],
    // No preview (or Live Preview) until it has a slug: /projects alone would show the first project
    ...previewsOn((doc) =>
      typeof doc.slug === "string" && doc.slug
        ? `/projects?${new URLSearchParams({ project: doc.slug })}`
        : null,
    ),
  },
  defaultSort: "order",
  access: draftContent,
  versions: drafts,
  fields: [
    { name: "name", type: "text", required: true },
    slugField(),
    { name: "codeUrl", type: "text", required: true, label: "Code URL" },
    { name: "demoUrl", type: "text", label: "Demo URL" },
    {
      name: "images",
      type: "array",
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
        },
        { name: "altText", type: "text", required: true, localized: true },
      ],
    },
    { name: "content", type: "richText", required: true, localized: true },
    {
      name: "technologies",
      type: "relationship",
      relationTo: "technologies",
      hasMany: true,
      admin: { description: "Shown in this order" },
    },
    {
      name: "order",
      type: "number",
      required: true,
      defaultValue: 0,
      index: true,
    },
  ],
};
