import type { GlobalConfig } from "payload";

import { authenticated, globalDrafts } from "../access";
import { previewOn, publishedOrPreview } from "../preview";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  admin: { preview: previewOn(() => "/about") },
  access: { read: publishedOrPreview, update: authenticated },
  versions: globalDrafts,
  fields: [
    {
      name: "startOfCareer",
      type: "date",
      required: true,
      admin: {
        description: "Used for 'years of experience' on the site",
      },
    },
  ],
};
