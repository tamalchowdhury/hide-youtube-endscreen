// Builds the Chrome and Firefox packages for Mindfully.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Existing add-on id from addons.mozilla.org/addon/hide-youtube-end-cards/
export const FIREFOX_EXTENSION_ID = "{603bd233-1f0d-4378-bbc4-e7f96bf0f82f}";

const PACKAGE_FILES = [
  "background.js",
  "content.js",
  "LICENSE",
  "src/end-cards.js",
  "pages/installed.html",
  "pages/pagestyle.css",
  "pages/popup.html",
  "pages/script.js",
  "pages/style.css",
  "images/active_ss.png",
  "images/icon16.png",
  "images/icon32.png",
  "images/icon48.png",
  "images/icon128.png",
  "images/logo.png",
  "images/pin_ss.png",
  "images/yt_demo_ss.jpg",
];

export function firefoxManifest(chromeManifest) {
  return {
    ...chromeManifest,
    browser_specific_settings: {
      gecko: {
        id: FIREFOX_EXTENSION_ID,
        strict_min_version: "128.0",
        data_collection_permissions: {
          required: ["none"],
        },
      },
    },
  };
}

export function zipNames(version) {
  return {
    chrome: `mindfully-hide-youtube-end-cards-${version}-chrome.zip`,
    firefox: `mindfully-hide-youtube-end-cards-${version}-firefox.zip`,
  };
}

function copyPackage(dest, manifest) {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  for (const file of PACKAGE_FILES) {
    const target = join(dest, file);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(join(root, file), target);
  }
  writeFileSync(join(dest, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

function zipDirectory(dir, zipPath) {
  rmSync(zipPath, { force: true });
  execFileSync("zip", ["-r", "-X", zipPath, "."], { cwd: dir, stdio: "inherit" });
}

export function build() {
  const chromeManifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
  const dist = join(root, "dist");
  mkdirSync(dist, { recursive: true });
  const chromeDir = join(dist, "chrome");
  const firefoxDir = join(dist, "firefox");
  copyPackage(chromeDir, chromeManifest);
  copyPackage(firefoxDir, firefoxManifest(chromeManifest));
  const names = zipNames(chromeManifest.version);
  const chromeZip = join(dist, names.chrome);
  const firefoxZip = join(dist, names.firefox);
  zipDirectory(chromeDir, chromeZip);
  zipDirectory(firefoxDir, firefoxZip);
  return { chromeDir, firefoxDir, chromeZip, firefoxZip };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const built = build();
  console.log(built.chromeZip);
  console.log(built.firefoxZip);
}
