import * as cloudflare from "@pulumi/cloudflare";
import type * as pulumi from "@pulumi/pulumi";

import { names } from "./config";

/**
 * The CMS's D1 database. Payload's migrations (cms/src/migrations, run by CI) own its schema.
 * Protected: it holds the site's content. D1 Time Travel gives 30 days of point-in-time restore.
 */
export function createDatabase(accountId: pulumi.Input<string>): cloudflare.D1Database {
  return new cloudflare.D1Database(
    "d1-portfolio-cms",
    { accountId, name: names.d1, readReplication: { mode: "disabled" } },
    { protect: true },
  );
}
