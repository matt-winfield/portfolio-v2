import { betaFlags, type FlagKey, type Flags, flagDefaults } from "./config";

/** Who is visiting, and the flags they get. Set per request by visitor.middleware.ts. */
export interface Visitor {
  /** PostHog distinct ID */
  distinctId: string;
  flags: Flags;
  /** Flags this visitor opted in to at /beta */
  betaOptIns: FlagKey[];
  /** Previewing drafts from the CMS: opened a Preview link from the CMS admin (features/preview) */
  preview: boolean;
}

/**
 * The visitor's PostHog distinct ID: posthog-js's own (once it has run in their browser), else
 * the one the server gave them on a previous response, else a new one. `isNew` means the server
 * must set it as a cookie, so the next request (and posthog-js) uses the same ID.
 */
export function resolveDistinctId(cookies: {
  posthog: string | undefined;
  distinctId: string | undefined;
}): { distinctId: string; isNew: boolean } {
  const fromPosthog = posthogDistinctId(cookies.posthog);
  if (fromPosthog) {
    return { distinctId: fromPosthog, isNew: false };
  }
  if (cookies.distinctId) {
    return { distinctId: cookies.distinctId, isNew: false };
  }
  return { distinctId: crypto.randomUUID(), isNew: true };
}

/** The distinct ID in posthog-js's cookie (JSON with `distinct_id`), if any. */
export function posthogDistinctId(cookieValue: string | undefined): string | undefined {
  if (!cookieValue) {
    return undefined;
  }
  try {
    const value = JSON.parse(cookieValue) as { distinct_id?: unknown };
    return typeof value.distinct_id === "string" && value.distinct_id
      ? value.distinct_id
      : undefined;
  } catch {
    return undefined;
  }
}

/** Flags named in the /beta opt-in cookie (comma separated), ignoring anything that isn't one. */
export function parseBetaOptIns(value: string | undefined): FlagKey[] {
  return (value ?? "")
    .split(",")
    .map((key) => key.trim())
    .filter((key): key is FlagKey => key in betaFlags);
}

/**
 * Flags forced by the FLAG_OVERRIDES Worker var (e.g. "cms-content=true"), which only the e2e
 * test environments set (wrangler.jsonc). Undefined when it isn't set.
 */
export function parseFlagOverrides(value: string | undefined): Flags | undefined {
  if (!value) {
    return undefined;
  }
  const overrides = Object.fromEntries(
    value
      .split(",")
      .map((pair) => pair.split("=").map((part) => part.trim()))
      .filter(([key]) => !!key && key in flagDefaults)
      .map(([key, flag]) => [key, flag === "true"]),
  );
  return { ...flagDefaults, ...overrides };
}
