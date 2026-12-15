import * as pulumi from "@pulumi/pulumi";

const config = new pulumi.Config();

/** Hostname of the CMS Worker's custom domain (also set in cms/wrangler.jsonc). */
export const cmsHostname = config.get("cmsHostname") ?? "cms.matt-winfield.com";

/** PostHog project (numeric ID) that holds the site's analytics, and any feature flags' resources. */
export const posthogProjectId = config.require("posthogProjectId");

/** Sentry organization and team that own the site's project. */
export const sentryOrganization = config.require("sentryOrganization");
export const sentryTeam = config.require("sentryTeam");

/**
 * Cloudflare resource names. They must match cms/wrangler.jsonc, because wrangler binds by name;
 * scripts/apply-outputs-to-wrangler.ts checks they do.
 */
export const names = {
  worker: "portfolio-cms",
  d1: "portfolio-cms-weur",
  r2: "portfolio-cms-media",
} as const;

/** The stack in matt-winfield/infrastructure that owns the account-wide Cloudflare setup. */
export const sharedStack = "matt-winfield-org/cloudflare-dns/prod";
