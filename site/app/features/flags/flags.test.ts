// @vitest-environment node
import { posthogProjectKey } from "./config";
import { evaluateFlags, parseBetaOptIns, posthogDistinctId } from "./flags.server";

describe("parseBetaOptIns", () => {
  it("keeps only flags that can be previewed", () => {
    expect(parseBetaOptIns("cms-content, unknown-flag")).toEqual(["cms-content"]);
    expect(parseBetaOptIns(undefined)).toEqual([]);
  });
});

describe("posthogDistinctId", () => {
  const name = `ph_${posthogProjectKey}_posthog`;

  it("reads posthog-js's cookie", () => {
    expect(posthogDistinctId({ [name]: JSON.stringify({ distinct_id: "abc" }) })).toBe("abc");
  });

  it("ignores a missing or malformed cookie", () => {
    expect(posthogDistinctId({})).toBeUndefined();
    expect(posthogDistinctId({ [name]: "not json" })).toBeUndefined();
  });
});

describe("evaluateFlags with FLAG_OVERRIDES", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the overrides outside production, without calling PostHog", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("FLAG_OVERRIDES", "cms-content=true");
    const result = await evaluateFlags(
      new Request("http://localhost/", { headers: { cookie: "ff_beta=cms-content" } }),
    );
    expect(result.flags["cms-content"]).toBe(true);
    expect(result.distinctId).toBe("anonymous");
    expect(result.betaOptIns).toEqual(["cms-content"]);
  });

  it("ignores the overrides in production unless explicitly allowed", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("FLAG_OVERRIDES", "cms-content=true");
    vi.stubEnv("ALLOW_FLAG_OVERRIDES", "1");
    const allowed = await evaluateFlags(new Request("http://localhost/"));
    expect(allowed.flags["cms-content"]).toBe(true);
  });
});
