import type { CollectionConfig } from "payload";

import { draftContent, drafts, pendingChangesGuard } from "../access";
import { previewsOn } from "../preview";

export const Experience: CollectionConfig = {
  slug: "experience",
  labels: { singular: "Role", plural: "Experience" },
  admin: {
    components: { edit: pendingChangesGuard },
    ...previewsOn(() => "/about"),
    useAsTitle: "title",
    defaultColumns: ["title", "company", "startDate", "endDate"],
  },
  defaultSort: "-startDate",
  access: draftContent,
  versions: drafts,
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "company", type: "text", required: true },
    { name: "startDate", type: "date", required: true, index: true },
    {
      name: "endDate",
      type: "date",
      admin: { description: "Leave empty for a current role" },
    },
  ],
};
