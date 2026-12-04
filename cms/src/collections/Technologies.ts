import type { CollectionConfig } from "payload";

import { draftContent, drafts, pendingChangesGuard } from "../access";
import { previewsOn } from "../preview";
import { technologyIconOptions } from "./technologyIconOptions";

export const Technologies: CollectionConfig = {
  slug: "technologies",
  admin: {
    components: { edit: pendingChangesGuard },
    ...previewsOn(() => "/skills"),
    useAsTitle: "name",
    defaultColumns: ["name", "showOnSkillsPage", "order"],
  },
  defaultSort: "order",
  access: draftContent,
  versions: drafts,
  fields: [
    { name: "name", type: "text", required: true, unique: true },
    {
      name: "iconKeys",
      type: "select",
      hasMany: true,
      required: true,
      admin: {
        description:
          "Icons shown for this technology, in order. Any brand on simpleicons.org; search by name",
      },
      // Generated from the icons the site serves (site/scripts/generate-cms-icon-options.ts)
      options: technologyIconOptions,
      // A plain string[], not a union of thousands of keys, in the generated types
      typescriptSchema: [() => ({ type: "array", items: { type: "string" } })],
    },
    {
      name: "showOnSkillsPage",
      type: "checkbox",
      defaultValue: true,
      admin: { description: "List this on the skills page" },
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
