// @vitest-environment node
import { vi } from "vitest";

vi.mock("@/features/flags/flags.server", () => ({
  captureServerEvent: vi.fn<[distinctId: string, event: string, properties: object], void>(),
  evaluateFlags: vi.fn<[], Promise<unknown>>(),
}));

import { captureServerEvent } from "@/features/flags/flags.server";

import { withFallback } from "./source.server";
import { staticSource } from "./staticSource.server";
import type { ContentSource } from "./types";

describe("withFallback", () => {
  const failing = Object.fromEntries(
    Object.keys(staticSource).map((key) => [
      key,
      key === "name" ? "cms" : () => Promise.reject(new Error("CMS down")),
    ]),
  ) as unknown as ContentSource;

  it("serves the fallback's content when the primary fails, and reports it", async () => {
    const source = withFallback(failing, staticSource, "person-1");

    expect(await source.getQualifications()).toEqual(await staticSource.getQualifications());
    expect(await source.getArticle("full-stack-testing")).toEqual(
      await staticSource.getArticle("full-stack-testing"),
    );
    expect(captureServerEvent).toHaveBeenCalledWith("person-1", "cms_fetch_failed", {
      method: "getQualifications",
      error: "CMS down",
    });
  });

  it("uses the primary when it works", async () => {
    const primary = { ...staticSource, name: "cms" as const, getStartOfCareer: async () => "x" };
    expect(await withFallback(primary, staticSource, "p").getStartOfCareer()).toBe("x");
  });
});
