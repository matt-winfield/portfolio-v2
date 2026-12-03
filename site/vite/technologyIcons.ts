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
 * Copies the icons unless the same, complete set is already there (dev restarts, multiple builds).
 * Each run fills a folder of its own and then swaps it in, so a run never sees, or marks as done,
 * a folder another run is still filling.
 */
function copyTechnologyIcons(destination: string): void {
  const icons = listTechnologyIcons();
  const overrides = fs
    .readdirSync(overridesDir)
    .map((name) => `${name}:${fs.statSync(path.join(overridesDir, name)).mtimeMs}`);
  const stamp = JSON.stringify({ simpleIcons: simpleIconsVersion(), overrides });
  // Kept outside the public folder, so it isn't deployed
  const stampFile = path.join(cacheDir, "technology-icons.json");
  const upToDate =
    fs.existsSync(stampFile) &&
    fs.readFileSync(stampFile, "utf8") === stamp &&
    icons.every((icon) => fs.existsSync(path.join(destination, `${icon.key}.svg`)));
  if (upToDate) return;

  // In node_modules/.cache, on the same disk as public/ so renaming is instant
  const staging = path.join(cacheDir, `technology-icons-${process.pid}-${Date.now()}`);
  fs.mkdirSync(staging, { recursive: true });
  for (const icon of icons) {
    fs.copyFileSync(icon.file, path.join(staging, `${icon.key}.svg`));
  }

  const retired = `${staging}-old`;
  try {
    fs.renameSync(destination, retired);
  } catch {
    // Not there yet, or another run just moved it
  }
  try {
    fs.renameSync(staging, destination);
  } catch {
    // Another run published its complete copy first; that one is just as good
    fs.rmSync(staging, { recursive: true, force: true });
  }
  fs.rmSync(retired, { recursive: true, force: true });
  fs.writeFileSync(stampFile, stamp);
}
