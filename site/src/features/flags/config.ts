/** Shared (server and browser) feature flag and PostHog settings. */

/** The site's PostHog project key. Public: posthog-js sends it from the browser anyway. */
export const posthogProjectKey = "phc_Bqs0AaEVFhy17YJL7TTcuHQbdQGZxRNc4VFV3YUBcMk";

/** posthog-js sends to the site's own proxy (routes/ingest.$.ts), PostHog's recommended setup. */
export const posthogApiHost = "/ingest";
/** Links from the toolbar and surveys go to PostHog's app. */
export const posthogUiHost = "https://eu.posthog.com";
/** The server evaluates flags against PostHog EU directly; it needs no proxy. */
export const posthogServerHost = "https://eu.i.posthog.com";

/** posthog-js's cookie, holding the visitor's distinct ID once posthog-js has run. */
export const posthogCookieName = `ph_${posthogProjectKey}_posthog`;
/**
 * The visitor's distinct ID, set by the server on the first response (visitor.middleware.ts), so
 * flags are evaluated for the same ID from the very first request. posthog-js adopts it.
 */
export const distinctIdCookieName = "ph_distinct_id";

/** Flags the site evaluates, and the value each falls back to if PostHog can't be reached. */
export const flagDefaults = {
  /** Serve content from the CMS instead of the built-in content (docs/plans/payload-cms-d1.md §9). */
  "cms-content": false,
} as const;

export type FlagKey = keyof typeof flagDefaults;
export type Flags = Record<FlagKey, boolean>;

/**
 * Flags people can opt in to at /beta, and the PostHog person property each one's beta release
 * condition targets (infra/src/feature-flags.ts creates that condition).
 */
export const betaFlags: Partial<Record<FlagKey, { property: string; description: string }>> = {
  "cms-content": {
    property: "beta_cms_content",
    description: "Content (articles, projects, experience) served from the new CMS",
  },
};

/** Cookie holding the flags someone opted in to at /beta, comma separated. */
export const betaCookieName = "ff_beta";
