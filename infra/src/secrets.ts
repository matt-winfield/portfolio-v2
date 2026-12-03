import * as pulumi from "@pulumi/pulumi";
import * as random from "@pulumi/random";

/**
 * The CMS Worker's secrets, as the JSON `wrangler secret bulk` reads. CI uploads them from this
 * stack output on every deploy; don't set them in the Cloudflare dashboard.
 */
export function createWorkerSecrets(): pulumi.Output<string> {
  // Payload signs and encrypts with it. Replacing it signs everyone out.
  const payloadSecret = new random.RandomPassword("payload-secret", {
    length: 48,
    special: false,
  });
  return pulumi.secret(
    payloadSecret.result.apply((value) => JSON.stringify({ PAYLOAD_SECRET: value })),
  );
}
