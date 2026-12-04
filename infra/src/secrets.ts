import * as pulumi from "@pulumi/pulumi";
import * as random from "@pulumi/random";

/**
 * The CMS and site Workers' secrets, each as the JSON `wrangler secret bulk` and `wrangler deploy
 * --secrets-file` read. CI uploads them from these stack outputs with every deploy; don't set them
 * in the Cloudflare dashboard.
 */
export function createWorkerSecrets(): {
  cms: pulumi.Output<string>;
  site: pulumi.Output<string>;
} {
  // Payload signs and encrypts with it. Replacing it signs everyone out.
  const payloadSecret = new random.RandomPassword("payload-secret", {
    length: 48,
    special: false,
  });
  // Shared by both Workers for draft previews: the CMS signs Preview links with it and gives drafts
  // to requests carrying it; the site checks the links and sends it (cms/src/preview.ts). Replacing
  // it ends any preview in progress.
  const previewSecret = new random.RandomPassword("preview-secret", {
    length: 48,
    special: false,
  });
  return {
    cms: pulumi.secret(
      pulumi
        .all([payloadSecret.result, previewSecret.result])
        .apply(([payload, preview]) =>
          JSON.stringify({ PAYLOAD_SECRET: payload, PREVIEW_SECRET: preview }),
        ),
    ),
    site: pulumi.secret(
      previewSecret.result.apply((preview) => JSON.stringify({ PREVIEW_SECRET: preview })),
    ),
  };
}
