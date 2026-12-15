/** Shared (server and browser) feature flag and PostHog settings. */

/** The site's PostHog project key. Public: posthog-js sends it from the browser anyway. */
export const posthogProjectKey = "phc_Bqs0AaEVFhy17YJL7TTcuHQbdQGZxRNc4VFV3YUBcMk";

/**
 * posthog-js sends to the shared PostHog proxy Worker (matt-winfield/infrastructure posthog-proxy/),
 * routed to this path on the site's domain. The prefix is meaningless on purpose: ad-block lists
 * match the well-known ones on any domain (EasyPrivacy has `/ingest/i/v0/*`).
 */
export const posthogApiHost = "/k4r";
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

/**
 * Flags the site evaluates, and the value each falls back to if PostHog can't be reached. None at
 * the moment; a flag's PostHog resource goes in infra/ (see infra/README.md).
 */
export const flagDefaults = {} as const satisfies Record<string, boolean>;

export type FlagKey = keyof typeof flagDefaults;
export type Flags = Record<FlagKey, boolean>;

/**
 * Flags people can opt in to at /beta, and the PostHog person property each one's beta release
 * condition targets (the flag's resource in infra/ creates that condition). Their descriptions are
 * messages (featureDescriptions in routes/beta.tsx).
 */
export const betaFlags: Partial<Record<FlagKey, { property: string }>> = {};

/** The person property a flag's beta release condition targets, if it can be previewed. */
export function betaProperty(key: FlagKey): string | undefined {
  // Looked up by string, which still type-checks while there are no flags (FlagKey is never)
  return (betaFlags as Partial<Record<string, { property: string }>>)[key]?.property;
}

/** Cookie holding the flags someone opted in to at /beta, comma separated. */
export const betaCookieName = "ff_beta";
