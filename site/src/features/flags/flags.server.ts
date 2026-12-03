import { PostHog } from "posthog-node";

import {
  betaFlags,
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
