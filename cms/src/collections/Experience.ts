import type { CollectionConfig } from "payload";

import { draftContent, drafts } from "../access";
import { previewOn } from "../preview";

export const Experience: CollectionConfig = {
  slug: "experience",
  labels: { singular: "Role", plural: "Experience" },
  admin: {
    preview: previewOn(() => "/about"),
    useAsTitle: "title",
    defaultColumns: ["title", "company", "startDate", "endDate"],
  },
  defaultSort: "-startDate",
  access: draftContent,
  versions: drafts,
  fields: [
    { name: "title", type: "text", required: true },
    { name: "company", type: "text", required: true },
    { name: "startDate", type: "date", required: true, index: true },
    {
      name: "endDate",
      type: "date",
      admin: { description: "Leave empty for a current role" },
    },
  ],
};
