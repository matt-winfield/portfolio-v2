import type { CollectionConfig } from "payload";

import { draftContent, drafts } from "../access";
import { previewsOn } from "../preview";

export const Qualifications: CollectionConfig = {
  slug: "qualifications",
  admin: {
    ...previewsOn(() => "/about"),
    useAsTitle: "title",
    defaultColumns: ["title", "institution", "grade", "order"],
  },
  defaultSort: "order",
  access: draftContent,
  versions: drafts,
  fields: [
    { name: "title", type: "text", required: true },
    { name: "institution", type: "text", required: true },
    { name: "grade", type: "text", required: true },
    {
      name: "order",
      type: "number",
      required: true,
      defaultValue: 0,
      index: true,
    },
  ],
};
