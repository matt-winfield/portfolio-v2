import { describe, expect, it } from "vitest";

import { rangeBetween } from "./lineRanges";

describe("rangeBetween", () => {
  it("includes both ends, in either order", () => {
    expect(rangeBetween(3, 5)).toEqual([3, 4, 5]);
    expect(rangeBetween(5, 3)).toEqual([3, 4, 5]);
    expect(rangeBetween(4, 4)).toEqual([4]);
  });
});
