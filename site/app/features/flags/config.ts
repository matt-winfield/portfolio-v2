/** Shared (server and browser) feature flag and PostHog settings. */

/** The site's PostHog project key. Public: posthog-js sends it from the browser anyway. */
export const posthogProjectKey = "phc_Bqs0AaEVFhy17YJL7TTcuHQbdQGZxRNc4VFV3YUBcMk";

/** First-party proxy to PostHog (EU). */
export const posthogApiHost = "https://ph.matt-winfield.com";
export const posthogUiHost = "https://eu.i.posthog.com";

/** Flags the site evaluates, and the value each falls back to if PostHog can't be reached. */
export const flagDefaults = {
  /** Serve content from the CMS instead of the hardcoded content (docs/plans/payload-cms-d1.md §9). */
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
