import type { Config } from "../../site/src/features/content/payload-types";

// Types the Local API with the generated collections. The generated file lives in the site's tree
// (which has no `payload` package), so the augmentation is declared here instead of there.
declare module "payload" {
  export interface GeneratedTypes extends Config {}
}
