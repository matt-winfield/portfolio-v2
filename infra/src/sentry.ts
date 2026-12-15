import * as pulumi from "@pulumi/pulumi";
import * as sentry from "@pulumi/sentry";

import { sentryOrganization, sentryTeam } from "./config";

/**
 * The site's Sentry project, for errors, traces and logs from the browser and the Worker, and the
 * public DSN of the key Sentry creates with it. The project is `protect`ed: deleting it would
 * delete its events. Its default alert rule (email on a new issue) comes with it and stays in
 * Sentry's UI. Keys are read, not managed: deleting one needs `project:admin`, which the CI token
 * doesn't have.
 */
export function createSentryProject(): { project: sentry.Project; dsn: pulumi.Output<string> } {
  const project = new sentry.Project(
    "site",
    {
      organization: sentryOrganization,
      teams: [sentryTeam],
      name: "portfolio-site",
      slug: "portfolio-site",
      platform: "javascript-react",
    },
    {
      protect: true,
      // The first apply created the project in Sentry, then failed before recording it in state
      import: `${sentryOrganization}/portfolio-site`,
    },
  );
  const key = sentry.getKeyOutput({
    organization: sentryOrganization,
    project: project.slug,
    first: true,
  });
  // The SDK sends the public DSN from the browser anyway; the provider marks the map secret
  const dsn = pulumi.unsecret(key.dsn.apply((dsns) => dsns["public"]!));
  return { project, dsn };
}
