import * as pulumi from "@pulumi/pulumi";

const config = new pulumi.Config();

/** Hostname of the CMS Worker's custom domain (also set in cms/wrangler.jsonc). */
export const cmsHostname = config.get("cmsHostname") ?? "cms.matt-winfield.com";

/** PostHog project (numeric ID) that holds the site's analytics and feature flags. */
export const posthogProjectId = config.require("posthogProjectId");

/**
 * Cloudflare resource names. They must match cms/wrangler.jsonc, because wrangler binds by name;
 * scripts/apply-outputs-to-wrangler.ts checks they do.
 */
/**
 * Which D1 database the CMS Worker uses: the one in Western Europe, or the previous one (North
 * America) to roll back. Both stay declared, so switching never deletes either. To switch, change
 * this and `database_name` in cms/wrangler.jsonc together (CI checks they match), then deploy.
 */
export const activeDatabase: "weur" | "previous" = "weur";

export const names = {
  worker: "portfolio-cms",
  d1: "portfolio-cms-weur",
  /** The database before it moved to Western Europe (database.ts), kept as a fallback for now */
  previousD1: "portfolio-cms",
  r2: "portfolio-cms-media",
} as const;

/** The stack in matt-winfield/infrastructure that owns the account-wide Cloudflare setup. */
export const sharedStack = "matt-winfield-org/cloudflare-dns/prod";
