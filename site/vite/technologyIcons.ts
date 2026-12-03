import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import type { Plugin } from "vite";

/** The public folder the icons are copied to, and the URL path they're served from */
export const technologyIconsFolder = "technology-icons";

export interface TechnologyIcon {
  /** The file name without `.svg`, used as the key in the CMS and the content */
  key: string;
  title: string;
  file: string;
}

/**
 * Copies every technology icon into public/technology-icons, where the site serves each as its own
 * static file. Icons are drawn with a CSS mask (TechnologyIcon), so they're never in the JS bundle
 * and the browser only downloads the ones a page shows.
 */
export function technologyIcons(): Plugin {
  return {
    name: "technology-icons",
    configResolved(config) {
      copyTechnologyIcons(path.join(config.publicDir, technologyIconsFolder));
    },
  };
}

/**
 * Every icon: all of Simple Icons, plus src/icons/technologies for brands Simple Icons has dropped
 * (these replace a Simple Icons icon with the same key).
 */
export function listTechnologyIcons(): TechnologyIcon[] {
  const icons = new Map<string, TechnologyIcon>();
  const data = JSON.parse(
    fs.readFileSync(path.join(simpleIconsDir, "data/simple-icons.json"), "utf8"),
  ) as { slug: string; title: string }[];
  for (const { slug, title } of data) {
    icons.set(slug, { key: slug, title, file: path.join(simpleIconsDir, "icons", `${slug}.svg`) });
  }
  for (const name of fs.readdirSync(overridesDir).filter((file) => file.endsWith(".svg"))) {
    if (!overrideFileName.test(name)) {
      throw new Error(
        `src/icons/technologies/${name}: icon file names may only use a-z, 0-9, "_" and "-"`,
      );
    }
    const file = path.join(overridesDir, name);
    const title = /<title>(.*?)<\/title>/.exec(fs.readFileSync(file, "utf8"))?.[1] ?? name;
    const key = name.replace(/\.svg$/, "");
    icons.set(key, { key, title, file });
  }
  return [...icons.values()].toSorted((a, b) => a.key.localeCompare(b.key));
}

/** The installed Simple Icons version */
export function simpleIconsVersion(): string {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(simpleIconsDir, "package.json"), "utf8"),
  ) as { version: string };
  return manifest.version;
}

const siteDir = path.resolve(import.meta.dirname, "..");
const simpleIconsDir = path.join(siteDir, "node_modules/simple-icons");
const overridesDir = path.join(siteDir, "src/icons/technologies");
/** Matches TechnologyIcon's key check (src/features/technologyIcon.tsx) */
const overrideFileName = /^[a-z0-9_-]+\.svg$/;
const cacheDir = path.join(siteDir, "node_modules/.cache");

/**
 * Copies the icons into `destination` unless the same set is already there (dev restarts, multiple
 * builds). Runs that overlap (a dev server and a build, say) take turns through a lock file, so
 * only one fills and swaps in a folder at a time; the others then find it up to date.
 */
export function copyTechnologyIcons(destination: string): void {
  const icons = listTechnologyIcons();
  const overrides = fs
    .readdirSync(overridesDir)
    .map((name) => `${name}:${fs.statSync(path.join(overridesDir, name)).mtimeMs}`);
  const stamp = JSON.stringify({ simpleIcons: simpleIconsVersion(), overrides });
  // In node_modules/.cache, so neither is deployed; one pair per destination
  const id = createHash("sha256").update(destination).digest("hex").slice(0, 12);
  const stampFile = path.join(cacheDir, `technology-icons-${id}.json`);
  const lockFile = path.join(cacheDir, `technology-icons-${id}.lock`);
  const upToDate = () =>
    fs.existsSync(stampFile) &&
    fs.readFileSync(stampFile, "utf8") === stamp &&
    holdsTheseIcons(destination, icons);

  if (upToDate()) return;
  withLock(lockFile, () => {
    // Another run may have copied them while this one waited
    if (upToDate()) return;
    // Beside the destination, on the same disk, so the rename is instant
    const staging = `${destination}.staging-${process.pid}`;
    fs.rmSync(staging, { recursive: true, force: true });
    fs.mkdirSync(staging, { recursive: true });
    for (const icon of icons) {
      fs.copyFileSync(icon.file, path.join(staging, `${icon.key}.svg`));
    }
    fs.rmSync(destination, { recursive: true, force: true });
    fs.renameSync(staging, destination);
    fs.writeFileSync(stampFile, stamp);
  });
}

/** Lock files older than this are left over from a run that crashed */
const staleLockMs = 2 * 60 * 1000;

/** Runs `task` while holding `lockFile`, waiting for any other run that holds it. */
function withLock(lockFile: string, task: () => void): void {
  fs.mkdirSync(path.dirname(lockFile), { recursive: true });
  const giveUpAt = Date.now() + staleLockMs * 2;
  for (;;) {
    try {
      // "wx" fails if the file exists: only one run can create it
      fs.closeSync(fs.openSync(lockFile, "wx"));
      break;
    } catch (error) {
      if (errorCode(error) !== "EEXIST") throw error;
      if (Date.now() - lockCreatedAt(lockFile) > staleLockMs) {
        fs.rmSync(lockFile, { force: true });
        continue;
      }
      if (Date.now() > giveUpAt) {
        throw new Error(`Timed out waiting for ${lockFile}`, { cause: error });
      }
      // Config loading is synchronous, so wait without an event loop
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
  try {
    task();
  } finally {
    fs.rmSync(lockFile, { force: true });
  }
}

/** When the lock file was created, or now if it has just gone */
function lockCreatedAt(lockFile: string): number {
  try {
    return fs.statSync(lockFile).mtimeMs;
  } catch {
    return Date.now();
  }
}

/**
 * Whether `folder` has every icon, with the current contents for the overrides (which can change
 * between runs). Simple Icons files only change with its version, which the stamp covers.
 */
function holdsTheseIcons(folder: string, icons: TechnologyIcon[]): boolean {
  return icons.every((icon) => {
    const copy = path.join(folder, `${icon.key}.svg`);
    if (!fs.existsSync(copy)) return false;
    if (!icon.file.startsWith(overridesDir)) return true;
    return fs.readFileSync(copy, "utf8") === fs.readFileSync(icon.file, "utf8");
  });
}

function errorCode(error: unknown): string | undefined {
  return error instanceof Error && "code" in error ? String(error.code) : undefined;
}
