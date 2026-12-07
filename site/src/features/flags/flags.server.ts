import { PostHog } from "posthog-node";

import {
  betaProperty,
  type FlagKey,
  type Flags,
  flagDefaults,
  posthogProjectKey,
  posthogServerHost,
} from "./config";

/**
 * The visitor's flags, from PostHog. /beta opt-ins are passed as person properties, so the beta
 * release condition matches on the very request that follows the opt-in. Fails closed: if PostHog
 * errors or is slow, every flag is off.
 */
export async function evaluateFlags(distinctId: string, betaOptIns: FlagKey[]): Promise<Flags> {
  // Nothing to ask PostHog
  if (Object.keys(flagDefaults).length === 0) {
    return { ...flagDefaults };
  }
  const personProperties = Object.fromEntries(
    betaOptIns.flatMap((key) => {
      const property = betaProperty(key);
      return property ? [[property, "true"]] : [];
    }),
  );
  try {
    const values = await client().getAllFlags(distinctId, { personProperties });
    warnAboutMissingFlags(values);
    return Object.fromEntries(
      (Object.keys(flagDefaults) as FlagKey[]).map((key) => [key, values[key] === true]),
    ) as Flags;
  } catch (error) {
    console.error("Feature flag evaluation failed; using defaults", error);
    return { ...flagDefaults };
  }
}

/**
 * PostHog leaves out flags that don't exist or are disabled, which reads as "off". That's the
 * right fallback but it shouldn't be silent: a missing flag means nobody, opted in or not, gets it.
 */
export function warnAboutMissingFlags(values: Record<string, unknown>): FlagKey[] {
  const missing = (Object.keys(flagDefaults) as FlagKey[]).filter((key) => !(key in values));
  if (missing.length > 0) {
    console.warn(
      `PostHog returned no value for ${missing.join(", ")} (flag missing or disabled), so it's off for everyone`,
    );
  }
  return missing;
}

let posthog: PostHog | undefined;

/** One client per Worker isolate. It holds no request state; flags are evaluated remotely. */
function client(): PostHog {
  posthog ??= new PostHog(posthogProjectKey, {
    host: posthogServerHost,
    featureFlagsRequestTimeoutMs: 1_500,
    // Nothing is captured server-side, so nothing needs flushing
    flushAt: 1,
    flushInterval: 0,
  });
  return posthog;
}
