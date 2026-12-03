import * as cloudflare from "@pulumi/cloudflare";
import type * as pulumi from "@pulumi/pulumi";

import { names } from "./config";

/**
 * The CMS's D1 database, in Western Europe (`weur`), near the site's visitors: every Payload query
 * waits on the primary, so its location sets the CMS's speed. Payload's migrations
 * (cms/src/migrations, run by CI) own its schema. Protected: it holds the site's content. D1 Time
 * Travel gives 30 days of point-in-time restore. A database's location is fixed when it's created,
 * so the hint must stay: changing it would replace the database.
 */
export function createDatabase(accountId: pulumi.Input<string>): cloudflare.D1Database {
  return new cloudflare.D1Database(
    "d1-portfolio-cms-weur",
    {
      accountId,
      name: names.d1,
      primaryLocationHint: "weur",
      readReplication: { mode: "disabled" },
    },
    { protect: true },
  );
}
