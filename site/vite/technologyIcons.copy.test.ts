// @vitest-environment node
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { listTechnologyIcons } from "./technologyIcons";

const moduleUrl = new URL("./technologyIcons.ts", import.meta.url).href;

describe("copying technology icons", () => {
  let publicDir: string;
  beforeEach(() => {
    publicDir = fs.mkdtempSync(path.join(os.tmpdir(), "technology-icons-"));
  });
  afterEach(() => {
    // This run's stamp, named as copyTechnologyIcons names it
    const id = createHash("sha256")
      .update(path.join(publicDir, "technology-icons"))
      .digest("hex")
      .slice(0, 12);
    fs.rmSync(new URL(`../node_modules/.cache/technology-icons-${id}.json`, import.meta.url), {
      force: true,
    });
    fs.rmSync(publicDir, { recursive: true, force: true });
  });

  it("leaves one complete folder when several runs copy at once", async () => {
    const destination = path.join(publicDir, "technology-icons");
    // Separate processes, like a dev server and a build starting together
    await Promise.all(Array.from({ length: 6 }, () => copyInChildProcess(destination)));

    const expected = listTechnologyIcons().map((icon) => `${icon.key}.svg`);
    expect(fs.readdirSync(destination).toSorted()).toEqual(expected.toSorted());
    expect(fs.readdirSync(publicDir)).toEqual(["technology-icons"]);
  }, 60_000);

  it("copies again when an icon is missing", async () => {
    const destination = path.join(publicDir, "technology-icons");
    await copyInChildProcess(destination);
    fs.rmSync(path.join(destination, "cloudflare.svg"));
    await copyInChildProcess(destination);
    expect(fs.existsSync(path.join(destination, "cloudflare.svg"))).toBe(true);
  }, 60_000);
});

function copyInChildProcess(destination: string): Promise<void> {
  const script = `const { copyTechnologyIcons } = await import(${JSON.stringify(moduleUrl)}); copyTechnologyIcons(${JSON.stringify(destination)});`;
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--input-type=module", "-e", script], {
      stdio: ["ignore", "ignore", "pipe"],
    });
    let stderr = "";
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(stderr))));
  });
}
