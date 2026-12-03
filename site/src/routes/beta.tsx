import { useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { posthog } from "posthog-js";
import { useEffect } from "react";

import { Page, PageHeader } from "@/components/page";
import { Button } from "@/components/ui/button";
import { contentQueries } from "@/features/content/queries";
import type { FlagKey } from "@/features/flags/config";
import { getBetaStatus, setBetaOptIn } from "@/features/flags/beta.functions";

/**
 * Opt in to (or out of) features that are being previewed behind a flag, e.g. the CMS content.
 * Unlinked and not indexed. Opting in only works while the flag's beta release condition exists
 * in PostHog; the content shown is public either way.
 */
const betaStatusQuery = () =>
  queryOptions({ queryKey: [...contentQueries.all, "beta"], queryFn: () => getBetaStatus() });

export const Route = createFileRoute("/beta")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(betaStatusQuery()),
  head: () => ({
    meta: [{ title: "Beta features | Matt Winfield" }, { name: "robots", content: "noindex" }],
  }),
  component: Beta,
});

function Beta() {
  const {
    data: { features, contentSource },
  } = useSuspenseQuery(betaStatusQuery());
  const queryClient = useQueryClient();
  const router = useRouter();
  const setOptIn = useServerFn(setBetaOptIn);

  // Mirror the opt-ins as PostHog person properties too, so they show up on the person in PostHog
  useEffect(() => {
    if (posthog.__loaded) {
      posthog.setPersonProperties(
        Object.fromEntries(features.map((feature) => [feature.property, feature.optedIn])),
      );
    }
  }, [features]);

  const toggle = async (flag: FlagKey, optIn: boolean) => {
    await setOptIn({ data: { flag, optIn } });
    // Flags (root loader) and content both depend on the opt-in
    await queryClient.invalidateQueries({ queryKey: contentQueries.all });
    await router.invalidate();
  };

  return (
    <Page>
      <PageHeader title="Beta features">
        <p>
          Preview features before they&apos;re turned on for everyone. Content is currently served
          from{" "}
          <strong className="text-foreground">
            {contentSource === "cms" ? "the CMS" : "the site's built-in content"}
          </strong>
          .
        </p>
      </PageHeader>
      {features.map((feature) => (
        <div key={feature.key} className="flex flex-col items-start gap-4 border-y py-6">
          <div>
            <div className="text-xl font-semibold">{feature.description}</div>
            <div className="text-sm text-muted-foreground">
              Flag <code>{feature.key}</code> is <strong>{feature.on ? "on" : "off"}</strong> for
              you
              {feature.optedIn ? " (opted in)" : ""}.
            </div>
          </div>
          {feature.optedIn && !feature.on && (
            <p className="text-sm text-foreground-danger">
              You&apos;re opted in, but the flag isn&apos;t on for you, so you&apos;re not
              previewing anything. Its beta condition in PostHog is missing or disabled.
            </p>
          )}
          <Button onClick={() => toggle(feature.key, !feature.optedIn)}>
            {feature.optedIn ? "Opt out" : "Opt in"}
          </Button>
        </div>
      ))}
    </Page>
  );
}
