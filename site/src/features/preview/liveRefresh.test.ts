import { describe, expect, it } from "vitest";

import { isSaveMessage } from "./liveRefresh";

const cmsOrigin = "https://cms.example";

describe("isSaveMessage", () => {
  it("accepts the CMS's save message", () => {
    const event = { origin: cmsOrigin, data: { type: "payload-document-event" } };
    expect(isSaveMessage(event, cmsOrigin)).toBe(true);
  });

  it("ignores messages from other origins, and other messages", () => {
    const save = { type: "payload-document-event" };
    expect(isSaveMessage({ origin: "https://evil.example", data: save }, cmsOrigin)).toBe(false);
    expect(isSaveMessage({ origin: cmsOrigin, data: { type: "other" } }, cmsOrigin)).toBe(false);
    expect(isSaveMessage({ origin: cmsOrigin, data: null }, cmsOrigin)).toBe(false);
    expect(isSaveMessage({ origin: cmsOrigin, data: "payload-document-event" }, cmsOrigin)).toBe(
      false,
    );
  });
});
