/** Shared (server and browser) Sentry settings. */

/**
 * The site's Sentry DSN (project `portfolio-site` in `winfield-tech`), which the deploy reads from
 * infra/'s stack output `sentryDsn` at build time. Public: the browser sends events with it anyway.
 * Sentry is off in builds without it (local, PRs, end-to-end tests).
 */
export const sentryDsn: string | undefined = import.meta.env.VITE_SENTRY_DSN || undefined;

export const sentryOrganization = "winfield-tech";

/** A DSN ends in its project's numeric ID: https://<key>@<host>/<project ID>. */
export function sentryProjectId(dsn: string): number | undefined {
  const id = Number(new URL(dsn).pathname.slice(1));
  return Number.isInteger(id) && id > 0 ? id : undefined;
}
