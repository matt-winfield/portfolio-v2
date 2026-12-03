import { readFileSync } from "node:fs";
import * as path from "node:path";

import { parse } from "jsonc-parser";
import { describe, expect, it } from "vitest";

import { applyOutputs, type StackOutputs } from "./apply-outputs-to-wrangler";

const wranglerText = readFileSync(path.join(__dirname, "../../cms/wrangler.jsonc"), "utf8");

const outputs: StackOutputs = {
  workerName: "portfolio-cms",
  d1DatabaseId: "11111111-2222-3333-4444-555555555555",
  d1DatabaseName: "portfolio-cms-weur",
  r2BucketName: "portfolio-cms-media",
  accessTeamDomain: "team.cloudflareaccess.com",
  accessAud: "aud-tag",
};

describe("applyOutputs", () => {
  it("fills in the D1 database ID and Access settings in the real cms/wrangler.jsonc", () => {
    const result = parse(applyOutputs(wranglerText, outputs));
    expect(result.d1_databases[0].database_id).toBe(outputs.d1DatabaseId);
    expect(result.vars.CF_ACCESS_TEAM_DOMAIN).toBe(outputs.accessTeamDomain);
    expect(result.vars.CF_ACCESS_AUD).toBe(outputs.accessAud);
    expect(result.r2_buckets[0].bucket_name).toBe("portfolio-cms-media");
    expect(result.d1_databases[0].remote).toBe(true);
    expect(result.r2_buckets[0].remote).toBe(true);
  });

  it("keeps comments", () => {
    expect(applyOutputs(wranglerText, outputs)).toContain("// Created by Pulumi");
  });

  it("leaves the committed file local-only", () => {
    const committed = parse(wranglerText);
    expect(committed.d1_databases[0].remote).toBeUndefined();
    expect(committed.r2_buckets[0].remote).toBeUndefined();
  });

  it("refuses when a name in wrangler.jsonc doesn't match the stack", () => {
    expect(() => applyOutputs(wranglerText, { ...outputs, r2BucketName: "other-bucket" })).toThrow(
      /r2_buckets\[0\]\.bucket_name/,
    );
  });
});
