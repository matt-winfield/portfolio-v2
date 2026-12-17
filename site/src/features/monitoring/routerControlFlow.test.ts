import type { ErrorEvent } from "@sentry/cloudflare";
import { notFound, redirect } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { dropRouterControlFlow } from "./routerControlFlow";

const event: ErrorEvent = { type: undefined, event_id: "d649844c38754f44b6c8e391b925acfb" };

describe("dropRouterControlFlow", () => {
  it("drops a notFound() thrown for an unknown page", () => {
    expect(dropRouterControlFlow(event, { originalException: notFound() })).toBeNull();
  });

  it("drops a redirect()", () => {
    expect(dropRouterControlFlow(event, { originalException: redirect({ to: "/" }) })).toBeNull();
  });

  it("keeps real errors", () => {
    expect(dropRouterControlFlow(event, { originalException: new Error("CMS down") })).toBe(event);
  });
});
