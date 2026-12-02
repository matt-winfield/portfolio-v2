import { parse } from "cookie";
import { PostHog } from "posthog-node";

import {
  betaCookieName,
  betaFlags,
  type FlagKey,
  type Flags,
  flagDefaults,
  posthogApiHost,
  posthogProjectKey,
} from "./config";

export interface FlagEvaluation {
  flags: Flags;
  /** PostHog distinct ID the flags were evaluated for ("anonymous" before posthog-js has run). */
  distinctId: string;
  /** Flags this person opted in to at /beta. */
  betaOptIns: FlagKey[];
}

/**
 * Evaluates the site's feature flags for a request, on the server (content is chosen in loaders).
 *
 * - The person is posthog-js's distinct ID from its cookie. First-time visitors have none yet, so
 *   they're evaluated as "anonymous": fine for this site's rollouts, which target opted-in people
 *   or everyone, but a percentage rollout would treat all first-time visitors alike.
 * - Opting in at /beta sets a cookie that's passed as a person property, so the beta release
 *   condition matches straight away instead of waiting for PostHog to ingest the property.
 * - Results are cached for a minute, and evaluation **fails closed**: if PostHog is slow or down,
 *   every flag is off.
 * - FLAG_OVERRIDES (e.g. "cms-content=true") skips PostHog entirely, for e2e tests and local dev.
 *   It's ignored in production unless ALLOW_FLAG_OVERRIDES=1 (only set in CI's e2e job).
 */
export async function evaluateFlags(request: Request): Promise<FlagEvaluation> {
  const cookies = parse(request.headers.get("cookie") ?? "");
  const distinctId = posthogDistinctId(cookies) ?? "anonymous";
  const betaOptIns = parseBetaOptIns(cookies[betaCookieName]);

  const overrides = flagOverrides();
  if (overrides) {
    return { flags: { ...flagDefaults, ...overrides }, distinctId, betaOptIns };
  }

  const cacheKey = `${distinctId}|${betaOptIns.join(",")}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.evaluatedAt < cacheTtlMs) {
    return { flags: cached.flags, distinctId, betaOptIns };
  }

  const flags = await fetchFlags(distinctId, betaOptIns);
  remember(cacheKey, flags);
  return { flags, distinctId, betaOptIns };
}

/** Sends a server-side event to PostHog (e.g. `cms_fetch_failed`). Never throws. */
export function captureServerEvent(
  distinctId: string,
  event: string,
  properties: Record<string, unknown>,
): void {
  try {
    client().capture({ distinctId, event, properties });
  } catch (error) {
    console.error(`Failed to capture ${event}`, error);
  }
}

/** Flags named in a /beta opt-in cookie value, ignoring anything that isn't a beta flag. */
export function parseBetaOptIns(value: string | undefined): FlagKey[] {
  return (value ?? "")
    .split(",")
    .map((key) => key.trim())
    .filter((key): key is FlagKey => key in betaFlags);
}

/** posthog-js's distinct ID, from its `ph_<project key>_posthog` cookie. */
export function posthogDistinctId(cookies: Record<string, string | undefined>): string | undefined {
  const raw = cookies[`ph_${posthogProjectKey}_posthog`];
  if (!raw) {
    return undefined;
  }
  try {
    const value = JSON.parse(raw) as { distinct_id?: unknown };
    return typeof value.distinct_id === "string" && value.distinct_id
      ? value.distinct_id
      : undefined;
  } catch {
    return undefined;
  }
}

const cacheTtlMs = 60_000;
const maxCacheEntries = 1_000;
const cache = new Map<string, { flags: Flags; evaluatedAt: number }>();

let posthog: PostHog | undefined;

function client(): PostHog {
  posthog ??= new PostHog(posthogProjectKey, {
    host: posthogApiHost,
    featureFlagsRequestTimeoutMs: 1_500,
    flushAt: 1,
    flushInterval: 0,
  });
  return posthog;
}

async function fetchFlags(distinctId: string, betaOptIns: FlagKey[]): Promise<Flags> {
  const personProperties = Object.fromEntries(
    betaOptIns.flatMap((key) => {
      const beta = betaFlags[key];
      return beta ? [[beta.property, "true"]] : [];
    }),
  );
  try {
    const values = await client().getAllFlags(distinctId, { personProperties });
    return Object.fromEntries(
      (Object.keys(flagDefaults) as FlagKey[]).map((key) => [key, values[key] === true]),
    ) as Flags;
  } catch (error) {
    console.error("Feature flag evaluation failed; using defaults", error);
    return { ...flagDefaults };
  }
}

function remember(key: string, flags: Flags): void {
  if (cache.size >= maxCacheEntries) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) {
      cache.delete(oldest);
    }
  }
  cache.set(key, { flags, evaluatedAt: Date.now() });
}

function flagOverrides(): Partial<Flags> | undefined {
  const raw = process.env.FLAG_OVERRIDES;
  const allowed = process.env.NODE_ENV !== "production" || process.env.ALLOW_FLAG_OVERRIDES === "1";
  if (!raw || !allowed) {
    return undefined;
  }
  return Object.fromEntries(
    raw
      .split(",")
      .map((pair) => pair.split("=").map((part) => part.trim()))
      .filter(([key]) => !!key && key in flagDefaults)
      .map(([key, value]) => [key, value === "true"]),
  ) as Partial<Flags>;
}
