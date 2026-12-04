import type { GlobalConfig } from "payload";

import { authenticated, globalDrafts, pendingChangesGuard } from "../access";
import { previewsOn, publishedOrPreview } from "../preview";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  admin: { components: { elements: pendingChangesGuard }, ...previewsOn(() => "/about") },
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
