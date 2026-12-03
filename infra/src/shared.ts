import * as pulumi from "@pulumi/pulumi";

import { sharedStack } from "./config";

/**
 * Account-wide values owned by matt-winfield/infrastructure's cloudflare-dns stack. This repo is
 * public, so the account ID and Access IDs come from there rather than living here.
 */
export interface Shared {
  accountId: pulumi.Output<string>;
  access: pulumi.Output<SharedAccess>;
}

export interface SharedAccess {
  teamDomain: string;
  identityProviderIds: { oneTimePin: string; github: string };
  policyIds: { allowInternalUsers: string };
}

export function sharedInfrastructure(): Shared {
  const stack = new pulumi.StackReference(sharedStack);
  return {
    accountId: stack.requireOutput("cloudflareAccountId") as pulumi.Output<string>,
    access: stack.requireOutput("access") as pulumi.Output<SharedAccess>,
  };
}
