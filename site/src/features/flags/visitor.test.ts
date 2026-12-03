import {
  parseBetaOptIns,
  parseFlagOverrides,
  posthogDistinctId,
  resolveDistinctId,
} from "./visitor";

describe("resolveDistinctId", () => {
  it("prefers posthog-js's ID", () => {
    expect(
      resolveDistinctId({ posthog: JSON.stringify({ distinct_id: "ph" }), distinctId: "ours" }),
    ).toEqual({ distinctId: "ph", isNew: false });
  });

  it("then the one the server set", () => {
    expect(resolveDistinctId({ posthog: undefined, distinctId: "ours" })).toEqual({
      distinctId: "ours",
      isNew: false,
    });
  });

  it("gives a first-time visitor a new ID, to be set as a cookie", () => {
    const first = resolveDistinctId({ posthog: undefined, distinctId: undefined });
    const second = resolveDistinctId({ posthog: undefined, distinctId: undefined });
    expect(first.isNew).toBe(true);
    expect(first.distinctId).toMatch(/^[0-9a-f-]{36}$/);
    expect(first.distinctId).not.toBe(second.distinctId);
  });
});

describe("posthogDistinctId", () => {
  it("ignores a malformed cookie", () => {
    expect(posthogDistinctId("not json")).toBeUndefined();
    expect(posthogDistinctId(JSON.stringify({}))).toBeUndefined();
  });
});

describe("parseBetaOptIns", () => {
  it("keeps only flags that can be previewed", () => {
    expect(parseBetaOptIns("cms-content, unknown-flag")).toEqual(["cms-content"]);
    expect(parseBetaOptIns(undefined)).toEqual([]);
  });
});

describe("parseFlagOverrides", () => {
  it("forces flags when set, and is undefined otherwise", () => {
    expect(parseFlagOverrides("cms-content=true")).toEqual({ "cms-content": true });
    expect(parseFlagOverrides("cms-content=false")).toEqual({ "cms-content": false });
    expect(parseFlagOverrides(undefined)).toBeUndefined();
  });
});
