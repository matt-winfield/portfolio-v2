import * as posthog from "@pulumi/posthog";

/** Person property set by the site's /beta page when someone opts in to the CMS preview. */
export const betaProperty = "beta_cms_content";

/**
 * Feature flag `cms-content`: when on, the site serves content from the CMS instead of the
 * hardcoded content (docs/plans/payload-cms-d1.md §9).
 *
 * Pulumi creates the flag and owns its key and description. **Rollout is changed in the PostHog
 * UI**, so the release conditions and active state are ignored after creation and never reverted.
 * It starts as: people who opted in at /beta → 100%, everyone else → 0%.
 */
export function createCmsContentFlag(projectId: string): posthog.FeatureFlag {
  return new posthog.FeatureFlag(
    "posthog-flag-cms-content",
    {
      projectId,
      key: "cms-content",
      name: "Serve site content from Payload CMS (portfolio-v2). Rollout is managed in PostHog, not Pulumi",
      active: true,
      filters: JSON.stringify({
        groups: [
          {
            properties: [{ key: betaProperty, type: "person", value: ["true"], operator: "exact" }],
            rollout_percentage: 100,
          },
          { properties: [], rollout_percentage: 0 },
        ],
      }),
      tags: ["portfolio-v2"],
    },
    {
      ignoreChanges: ["filters", "active", "rolloutPercentage"],
      // Removing the resource leaves the flag (and its history) in PostHog; archive it there
      retainOnDelete: true,
    },
  );
}
