// @vitest-environment node
import { apexRedirect } from "./apexRedirect";

describe("apexRedirect", () => {
  it("sends the bare domain to www, keeping the path and query", () => {
    const response = apexRedirect(new Request("https://matt-winfield.com/blog?x=1"));
    expect(response?.status).toBe(301);
    expect(response?.headers.get("location")).toBe("https://www.matt-winfield.com/blog?x=1");
  });

  it("leaves other hosts alone", () => {
    expect(apexRedirect(new Request("https://www.matt-winfield.com/blog"))).toBeUndefined();
  });
});
