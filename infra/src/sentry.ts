import * as pulumi from "@pulumi/pulumi";
import * as sentry from "@pulumi/sentry";

import { sentryOrganization, sentryTeam } from "./config";

/**
 * The site's Sentry project, for errors, traces and logs from the browser and the Worker, and the
 * key its SDK sends with. The project is `protect`ed: deleting it would delete its events. Its
 * default alert rule (email on a new issue) comes with it and stays in Sentry's UI.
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
      // The key below replaces it, so the DSN comes from Pulumi
      defaultKey: false,
    },
    { protect: true },
  );
  const key = new sentry.Key("site", {
    organization: sentryOrganization,
    project: project.slug,
    name: "Site",
  });
  // The public DSN, which the SDK sends from the browser anyway; the provider marks the map secret
  const dsn = pulumi.unsecret(key.dsn.apply((dsns) => dsns["public"]!));
  return { project, dsn };
}
