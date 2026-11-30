import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { FIREFOX_EXTENSION_ID, firefoxManifest, zipNames } from "../scripts/build.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("store packages", () => {
  it("keeps the Firefox add-on id and declares that no data is collected", () => {
    const chrome = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
    const firefox = firefoxManifest(chrome);

    expect(chrome.version).toBe("3.1.0");
    expect(chrome.browser_specific_settings).toBeUndefined();
    expect(chrome.background.scripts).toBeUndefined();
    expect(chrome.background.service_worker).toBe("background.js");
    expect(firefox.background.scripts).toEqual(["background.js"]);
    expect(firefox.background.service_worker).toBe("background.js");
    expect(firefox.version).toBe("3.1.0");
    expect(firefox.browser_specific_settings.gecko.id).toBe(FIREFOX_EXTENSION_ID);
    expect(firefox.browser_specific_settings.gecko.strict_min_version).toBe("128.0");
    expect(firefox.browser_specific_settings.gecko.data_collection_permissions.required).toEqual([
      "none",
    ]);
    expect(firefox.content_scripts[0].exclude_matches).toContain("*://studio.youtube.com/*");
    expect(zipNames("3.1.0")).toEqual({
      chrome: "mindfully-hide-youtube-end-cards-3.1.0-chrome.zip",
      firefox: "mindfully-hide-youtube-end-cards-3.1.0-firefox.zip",
    });
  });
});
