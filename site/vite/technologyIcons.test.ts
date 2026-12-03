// @vitest-environment node
import fs from "node:fs";

import { technologyIconOptions } from "../../cms/src/collections/technologyIconOptions";
import technologiesFixture from "../e2e/fixtures/cms/technologies.json";
import * as technologies from "../src/features/content/technologies";
import { iconKeyPattern } from "../src/features/technologyIcon";
import { listTechnologyIcons } from "./technologyIcons";

const icons = new Map(listTechnologyIcons().map((icon) => [icon.key, icon]));

describe("technology icons", () => {
  it("has a file for every icon", () => {
    const missing = [...icons.values()].filter((icon) => !fs.existsSync(icon.file));
    expect(missing).toEqual([]);
  });

  it("has keys the site will render", () => {
    expect([...icons.keys()].filter((key) => !iconKeyPattern.test(key))).toEqual([]);
  });

  // Regenerate with `pnpm generate:icon-options` if a Simple Icons update removed one
  it("has an icon for every choice the CMS offers", () => {
    const missing = technologyIconOptions.filter(({ value }) => !icons.has(value));
    expect(missing).toEqual([]);
  });

  it("has an icon for every key the content uses", () => {
    const keys = [
      ...Object.values(technologies).flatMap((value) =>
        Array.isArray(value) ? value.flatMap((technology) => technology.iconKeys) : value.iconKeys,
      ),
      ...technologiesFixture.docs.flatMap((technology) => technology.iconKeys),
    ];
    expect(keys.filter((key) => !icons.has(key))).toEqual([]);
  });
});
