import { createServerFn } from "@tanstack/react-start";
import { setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

import { contentSourceFor } from "@/features/content/contentSource.server";

import { betaCookieName, betaFlags, type FlagKey } from "./config";

/** The flags that can be previewed, and whether this visitor has opted in and has them on. */
export const getBetaStatus = createServerFn().handler(({ context: { visitor } }) => ({
  contentSource: contentSourceFor(visitor).name,
  features: (Object.keys(betaFlags) as FlagKey[]).map((key) => ({
    key,
    description: betaFlags[key]?.description ?? key,
    property: betaFlags[key]?.property ?? "",
    optedIn: visitor.betaOptIns.includes(key),
    on: visitor.flags[key],
  })),
}));

/**
 * Opts this visitor in to (or out of) previewing a flag. The opt-in cookie is passed to PostHog
 * as a person property on every request (visitor.middleware.ts), so it applies straight away.
 */
export const setBetaOptIn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      flag: z.enum(Object.keys(betaFlags) as [FlagKey, ...FlagKey[]]),
      optIn: z.boolean(),
    }),
  )
  .handler(({ data, context: { visitor } }) => {
    const optIns = new Set(visitor.betaOptIns);
    if (data.optIn) {
      optIns.add(data.flag);
    } else {
      optIns.delete(data.flag);
    }
    setCookie(betaCookieName, [...optIns].join(","), {
      path: "/",
      sameSite: "lax",
      secure: true,
      httpOnly: true,
      maxAge: optIns.size > 0 ? 30 * 24 * 60 * 60 : 0,
    });
  });
