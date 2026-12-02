/**
 * Writes this stack's outputs into cms/wrangler.jsonc, so the Worker binds to the resources
 * Pulumi created. Runs in CI only; the patched file is never committed.
 *
 *   pulumi stack output --json --stack prod | pnpm apply-outputs ../cms/wrangler.jsonc
 */
import { readFileSync, writeFileSync } from "node:fs";

import { applyEdits, type ModificationOptions, modify, parse } from "jsonc-parser";

export interface StackOutputs {
  workerName: string;
  d1DatabaseId: string;
  d1DatabaseName: string;
  r2BucketName: string;
  accessTeamDomain: string;
  accessAud: string;
}

/**
 * Returns the wrangler.jsonc text with the D1 database ID and Access settings filled in, and the
 * D1 and R2 bindings marked remote, keeping comments and formatting. Throws if the names in wrangler.jsonc don't match the stack's
 * resources, since wrangler binds by name.
 */
export function applyOutputs(wranglerText: string, outputs: StackOutputs): string {
  assertNamesMatch(parse(wranglerText) as WranglerConfig, outputs);

  const edits: [path: (string | number)[], value: string | boolean][] = [
    [["d1_databases", 0, "database_id"], outputs.d1DatabaseId],
    [["vars", "CF_ACCESS_TEAM_DOMAIN"], outputs.accessTeamDomain],
    [["vars", "CF_ACCESS_AUD"], outputs.accessAud],
    // Lets `payload migrate` and the seed (PAYLOAD_REMOTE_BINDINGS=true) reach the real D1 and R2.
    // Kept out of the committed file because builds would then need Cloudflare credentials.
    [["d1_databases", 0, "remote"], true],
    [["r2_buckets", 0, "remote"], true],
  ];
  const options: ModificationOptions = { formattingOptions: { insertSpaces: true, tabSize: 2 } };
  return edits.reduce(
    (text, [path, value]) => applyEdits(text, modify(text, path, value, options)),
    wranglerText,
  );
}

interface WranglerConfig {
  name?: string;
  d1_databases?: { database_name?: string }[];
  r2_buckets?: { bucket_name?: string }[];
}

function assertNamesMatch(config: WranglerConfig, outputs: StackOutputs): void {
  const mismatches = [
    ["name", config.name, outputs.workerName],
    [
      "d1_databases[0].database_name",
      config.d1_databases?.[0]?.database_name,
      outputs.d1DatabaseName,
    ],
    ["r2_buckets[0].bucket_name", config.r2_buckets?.[0]?.bucket_name, outputs.r2BucketName],
  ].filter(([, actual, expected]) => actual !== expected);

  if (mismatches.length > 0) {
    throw new Error(
      `cms/wrangler.jsonc doesn't match the Pulumi stack:\n${mismatches
        .map(([key, actual, expected]) => `  ${key}: "${actual}", stack has "${expected}"`)
        .join("\n")}`,
    );
  }
}

function readOutputs(json: string): StackOutputs {
  const outputs = JSON.parse(json) as Partial<StackOutputs>;
  const required: (keyof StackOutputs)[] = [
    "workerName",
    "d1DatabaseId",
    "d1DatabaseName",
    "r2BucketName",
    "accessTeamDomain",
    "accessAud",
  ];
  const missing = required.filter((key) => !outputs[key]);
  if (missing.length > 0) {
    throw new Error(`Stack outputs are missing: ${missing.join(", ")}`);
  }
  return outputs as StackOutputs;
}

if (require.main === module) {
  const [wranglerPath] = process.argv.slice(2);
  if (!wranglerPath) {
    throw new Error("Usage: apply-outputs-to-wrangler.ts <path to wrangler.jsonc> < outputs.json");
  }
  const outputs = readOutputs(readFileSync(0, "utf8"));
  writeFileSync(wranglerPath, applyOutputs(readFileSync(wranglerPath, "utf8"), outputs));
  console.log(`Wrote the D1 database ID, Access settings and remote bindings into ${wranglerPath}`);
}
