// Builds the Chrome and Firefox packages for Mindfully.
import { deflateRawSync } from "node:zlib";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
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
    // Firefox ignores service_worker and runs background.scripts.
    // Chrome 120 rejects a manifest that has both, so scripts is Firefox-only.
    background: {
      ...chromeManifest.background,
      scripts: ["background.js"],
    },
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

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function listFiles(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...listFiles(path));
    else files.push(path);
  }
  return files.sort();
}

// Writes a zip with Node, so the build does not need a system zip binary.
export function zipDirectory(dir, zipPath) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const path of listFiles(dir)) {
    const name = Buffer.from(relative(dir, path).split("\\").join("/"));
    const data = readFileSync(path);
    const compressed = deflateRawSync(data);
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    const localRecord = Buffer.concat([local, name, compressed]);
    locals.push(localRecord);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(Buffer.concat([central, name]));
    offset += localRecord.length;
  }
  const centralDir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(centrals.length, 8);
  end.writeUInt16LE(centrals.length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);
  rmSync(zipPath, { force: true });
  writeFileSync(zipPath, Buffer.concat([...locals, centralDir, end]));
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
