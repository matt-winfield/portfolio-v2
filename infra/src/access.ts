import * as cloudflare from "@pulumi/cloudflare";
import * as pulumi from "@pulumi/pulumi";

import type { Shared } from "./shared";

/**
 * Cloudflare Access in front of the CMS admin: sign in with GitHub (or the one-time PIN as a
 * fallback), allowed by infrastructure's shared "Allow internal users" policy. The Worker verifies
 * the JWT Access adds (cms/src/auth/cloudflareAccess.ts) against this app's AUD tag.
 *
 * Only /admin is behind Access: the site reads the public REST API anonymously.
 */
export function createAdminAccess(
  shared: Shared,
  cmsHostname: string,
): cloudflare.ZeroTrustAccessApplication {
  const domain = `${cmsHostname}/admin`;

  return new cloudflare.ZeroTrustAccessApplication("access-app-portfolio-cms", {
    accountId: shared.accountId,
    type: "self_hosted",
    name: "Portfolio CMS admin",
    domain,
    destinations: [{ type: "public", uri: domain }],
    allowedIdps: pulumi
      .output(shared.access)
      .apply((access) => [
        access.identityProviderIds.github,
        access.identityProviderIds.oneTimePin,
      ]),
    appLauncherVisible: true,
    sessionDuration: "24h",
    autoRedirectToIdentity: false,
    enableBindingCookie: false,
    httpOnlyCookieAttribute: true,
    optionsPreflightBypass: false,
    policies: [
      {
        id: pulumi.output(shared.access).apply((access) => access.policyIds.allowInternalUsers),
        precedence: 1,
      },
    ],
  });
}
