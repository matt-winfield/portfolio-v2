import * as cloudflare from "@pulumi/cloudflare";
import type * as pulumi from "@pulumi/pulumi";

import { names } from "./config";

/** The CMS's media (uploads), served through the Worker. Protected: it holds the site's images. */
export function createMediaBucket(accountId: pulumi.Input<string>): cloudflare.R2Bucket {
  return new cloudflare.R2Bucket(
    "r2-portfolio-cms-media",
    { accountId, name: names.r2, location: "weur" },
    { protect: true },
  );
}
