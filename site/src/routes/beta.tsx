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
import { m } from "@/paraglide/messages.js";

/**
 * Opt in to (or out of) features that are being previewed behind a flag (betaFlags in
 * features/flags/config.ts). Unlinked and not indexed. Opting in only works while the flag's beta release condition exists
 * in PostHog; the content shown is public either way.
 */
const betaStatusQuery = () =>
  queryOptions({ queryKey: [...contentQueries.all, "beta"], queryFn: () => getBetaStatus() });

export const Route = createFileRoute("/beta")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(betaStatusQuery()),
  head: () => ({
    meta: [{ title: m.beta_head_title() }, { name: "robots", content: "noindex" }],
  }),
  component: Beta,
});

function Beta() {
  const {
    data: { features },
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
      <PageHeader title={m.beta_title()}>
        <p>{m.beta_intro()}</p>
      </PageHeader>
      {features.length === 0 && <p>{m.beta_none()}</p>}
      {features.map((feature) => (
        <div key={feature.key} className="flex flex-col items-start gap-4 border-y py-6">
          <div>
            <div className="text-xl font-semibold">{describe(feature.key)}</div>
            <div className="text-sm text-muted-foreground">
              <code>{feature.key}</code>:{" "}
              <strong>{feature.on ? m.beta_flag_on() : m.beta_flag_off()}</strong>
              {feature.optedIn && ` ${m.beta_opted_in()}`}
            </div>
          </div>
          {feature.optedIn && !feature.on && (
            <p className="text-sm text-foreground-danger">{m.beta_opted_in_but_off()}</p>
          )}
          <Button onClick={() => toggle(feature.key, !feature.optedIn)}>
            {feature.optedIn ? m.beta_opt_out() : m.beta_opt_in()}
          </Button>
        </div>
      ))}
    </Page>
  );
}

/** Each beta flag's description, in the page's language. A new beta flag is a type error here. */
const featureDescriptions: Record<FlagKey, () => string> = {};

function describe(key: FlagKey): string {
  // Looked up by string, which still type-checks while there are no flags (FlagKey is never)
  return (featureDescriptions as Record<string, () => string>)[key]?.() ?? key;
}
