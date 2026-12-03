import * as cloudflare from "@pulumi/cloudflare";
import type * as pulumi from "@pulumi/pulumi";

import { names } from "./config";

/**
 * The CMS's D1 database, in Western Europe (`weur`), near the site's visitors: every Payload query
 * waits on the primary, so its location sets the CMS's speed. Payload's migrations
 * (cms/src/migrations, run by CI) own its schema. Protected: it holds the site's content. D1 Time
 * Travel gives 30 days of point-in-time restore.
 *
 * A database's location is fixed when it's created, so moving it meant a new database. Until the
 * CMS Worker uses it, every deploy copies the content over afresh from the previous one
 * (cms/scripts/copy-d1.sh, run by master.yml).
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

/**
 * The previous database, created without a location hint, which put it in North America. Kept,
 * unused, as a fallback until the move is confirmed. To roll back, switch `activeDatabase`
 * (config.ts) rather than reverting: both databases stay declared, so neither is deleted. To remove
 * it once it's no longer needed, set `protect: false` and deploy, then delete this function and the
 * copy steps in master.yml.
 */
export function createPreviousDatabase(accountId: pulumi.Input<string>): cloudflare.D1Database {
  return new cloudflare.D1Database(
    "d1-portfolio-cms",
    { accountId, name: names.previousD1, readReplication: { mode: "disabled" } },
    { protect: true },
  );
}
