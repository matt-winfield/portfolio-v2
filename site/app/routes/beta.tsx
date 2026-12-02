import {
  type ActionFunctionArgs,
  json,
  type LoaderFunctionArgs,
  type MetaFunction,
  redirect,
} from "@remix-run/node";
import { Form, useLoaderData } from "@remix-run/react";
import { parse, serialize } from "cookie";
import { posthog } from "posthog-js";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { getContent } from "@/features/content/source.server";
import { betaCookieName, betaFlags, type FlagKey } from "@/features/flags/config";
import { parseBetaOptIns } from "@/features/flags/flags.server";

/**
 * Opt in to (or out of) features that are being previewed behind a flag, e.g. the CMS content.
 * Unlinked and not indexed. Opting in only works while the flag's beta release condition exists
 * in PostHog; the content shown is public either way.
 */
export const meta: MetaFunction = () => [
  { title: "Beta features | Matt Winfield" },
  { name: "robots", content: "noindex" },
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { content, evaluation, headers } = await getContent(request);
  const features = (Object.keys(betaFlags) as FlagKey[]).map((key) => ({
    key,
    description: betaFlags[key]?.description ?? key,
    property: betaFlags[key]?.property ?? "",
    optedIn: evaluation.betaOptIns.includes(key),
    on: evaluation.flags[key],
  }));
  return json({ features, contentSource: content.name }, { headers });
};

/** Sets the opt-in cookie, which the server passes to PostHog as a person property. */
export const action = async ({ request }: ActionFunctionArgs) => {
  const form = await request.formData();
  const key = String(form.get("flag")) as FlagKey;
  const optIn = form.get("intent") === "opt-in";
  if (!(key in betaFlags)) {
    throw new Response("Unknown flag", { status: 400 });
  }

  const current = parseBetaOptIns(parse(request.headers.get("cookie") ?? "")[betaCookieName]);
  const next = optIn ? [...new Set([...current, key])] : current.filter((k) => k !== key);
  const cookie = serialize(betaCookieName, next.join(","), {
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: next.length > 0 ? 30 * 24 * 60 * 60 : 0,
  });
  return redirect("/beta", { headers: { "Set-Cookie": cookie } });
};

export default function Beta() {
  const { features, contentSource } = useLoaderData<typeof loader>();

  // Mirror the opt-ins as PostHog person properties too, so they show up on the person in PostHog
  useEffect(() => {
    if (posthog.__loaded) {
      posthog.setPersonProperties(
        Object.fromEntries(features.map((feature) => [feature.property, feature.optedIn])),
      );
    }
  }, [features]);

  return (
    <div className="container flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="mb-2 text-4xl font-bold">Beta features</h1>
        <p className="text-muted-foreground">
          Preview features before they&apos;re turned on for everyone. Content is currently served
          from{" "}
          <strong>{contentSource === "cms" ? "the CMS" : "the site's built-in content"}</strong>.
        </p>
      </div>
      {features.map((feature) => (
        <div key={feature.key} className="flex flex-col gap-3 rounded-md bg-card px-4 py-3">
          <div>
            <div className="text-xl">{feature.description}</div>
            <div className="text-sm text-muted-foreground">
              Flag <code>{feature.key}</code> is <strong>{feature.on ? "on" : "off"}</strong> for
              you
              {feature.optedIn ? " (opted in)" : ""}.
            </div>
          </div>
          <Form method="post">
            <input type="hidden" name="flag" value={feature.key} />
            <Button type="submit" name="intent" value={feature.optedIn ? "opt-out" : "opt-in"}>
              {feature.optedIn ? "Stop previewing" : "Preview"}
            </Button>
          </Form>
        </div>
      ))}
    </div>
  );
}
