import { createFileRoute } from "@tanstack/react-router";
import { type ComponentType, lazy, Suspense } from "react";

import { Page } from "@/components/page";
import { getLocale, type Locale } from "@/features/i18n/locale";

export const Route = createFileRoute("/privacy-policy")({
  // Loads only the visitor's language, before rendering, so client navigation doesn't flash empty.
  // Returns nothing: the module (a component) can't go in the page's serialised loader data.
  loader: async () => {
    await policyText[getLocale()]();
  },
  component: PrivacyPolicy,
});

/** The policy's text in each language, each its own chunk */
const policyText: Record<Locale, () => Promise<{ default: ComponentType }>> = {
  en: () => import("./-privacyPolicy/en"),
  es: () => import("./-privacyPolicy/es"),
};

const policies: Record<Locale, ComponentType> = {
  en: lazy(policyText.en),
  es: lazy(policyText.es),
};

function PrivacyPolicy() {
  const Policy = policies[getLocale()];
  return (
    <Page className="leading-relaxed">
      {/* Hydration waits for the text's chunk; the server's HTML stays until then */}
      <Suspense>
        <Policy />
      </Suspense>
    </Page>
  );
}
