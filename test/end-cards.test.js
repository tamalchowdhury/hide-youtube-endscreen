import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

await import("../src/end-cards.js");
const api = globalThis.MindfullyEndCards;

const watchUrl = "https://www.youtube.com/watch?v=hTx5fJWumWY";
const playlistUrl =
  "https://www.youtube.com/watch?v=hTx5fJWumWY&list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI";
const shortsUrl = "https://www.youtube.com/shorts/aWmJ5DgyWPI";
const studioUrl = "https://studio.youtube.com/video/hTx5fJWumWY/edit";

function readFixture(name) {
  return readFileSync(join(root, "test/fixtures", name), "utf8");
}

function mount(html) {
  api.stop();
  document.body.innerHTML = html;
  document.getElementById(api.STYLE_ID)?.remove();
}

function isHidden(el) {
  return (
    el.getAttribute("data-mindfully-hidden") === "" &&
    el.style.display === "none" &&
    el.style.getPropertyPriority("display") === "important"
  );
}

describe("where the extension runs", () => {
  it("runs on a watch page", () => {
    expect(api.pageKind(watchUrl)).toBe("watch");
    expect(api.shouldRun(watchUrl)).toBe(true);
  });

  it("runs on a playlist watch page", () => {
    expect(api.pageKind(playlistUrl)).toBe("playlist");
    expect(api.shouldRun(playlistUrl)).toBe(true);
  });

  it("runs on Shorts", () => {
    expect(api.pageKind(shortsUrl)).toBe("shorts");
    expect(api.shouldRun("https://www.youtube.com/shorts/abc_def-123?feature=share")).toBe(true);
  });

  it("does not run on YouTube Studio", () => {
    expect(api.pageKind(studioUrl)).toBe("studio");
    expect(api.shouldRun(studioUrl)).toBe(false);
    expect(api.shouldRun("https://studio.youtube.com/")).toBe(false);
  });

  it("does not run on other sites, including lookalike hosts", () => {
    expect(api.shouldRun("https://example.com/watch?v=hTx5fJWumWY")).toBe(false);
    expect(api.shouldRun("https://studio.youtube.com.evil.example/")).toBe(false);
    expect(api.shouldRun("https://notyoutube.com/watch?v=1")).toBe(false);
  });
});

describe("welcome tab", () => {
  it("opens on first install only", async () => {
    const { shouldOpenWelcome } = await import("../src/install.js");
    expect(shouldOpenWelcome("install")).toBe(true);
    expect(shouldOpenWelcome("update")).toBe(false);
    expect(shouldOpenWelcome("chrome_update")).toBe(false);
    expect(shouldOpenWelcome("shared_module_update")).toBe(false);
  });
});

describe("hiding end screens", () => {
  beforeEach(() => {
    mount(readFixture("watch-end.html"));
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("hides creator end cards and end-screen suggestions on a watch video", () => {
    api.start(document, watchUrl);

    for (const selector of [
      ".ytp-ce-element.ytp-ce-video",
      ".ytp-ce-element.ytp-ce-playlist",
      ".ytp-ce-hide-button-container",
      ".html5-endscreen",
      ".ytp-modern-endscreen-content",
      ".ytp-upnext",
      ".ytp-fullscreen-grid",
      ".ytp-autonav-endscreen-countdown-overlay",
      "a.ytp-suggestion-set",
    ]) {
      const nodes = document.querySelectorAll(selector);
      expect(nodes.length, selector).toBeGreaterThan(0);
      for (const node of nodes) {
        expect(isHidden(node), selector).toBe(true);
      }
    }

    const style = document.getElementById(api.STYLE_ID);
    expect(style).not.toBeNull();
    expect(style.textContent).toContain(".ytp-ce-element");
    expect(style.textContent).toContain(".ytp-suggestion-set");
    expect(style.textContent).toContain("display: none !important");
  });

  it("hides the same end screen on a playlist video", () => {
    api.start(document, playlistUrl);
    expect(isHidden(document.querySelector(".ytp-ce-element"))).toBe(true);
    expect(isHidden(document.querySelector("a.ytp-suggestion-set"))).toBe(true);
    const panel = document.querySelector("ytd-playlist-panel-renderer");
    expect(panel.hasAttribute("data-mindfully-hidden")).toBe(false);
    expect(panel.textContent).toContain("Next in playlist");
  });

  it("hides the up-next card and its cancel button, and leaves the autoplay switch", () => {
    const card = document.createElement("div");
    card.className = "ytp-autonav-endscreen-upnext-container";
    const cancel = document.createElement("button");
    cancel.className = "ytp-autonav-endscreen-upnext-header-close-button";
    cancel.setAttribute("aria-label", "Cancel autoplay");
    cancel.textContent = "Cancel autoplay";
    card.appendChild(cancel);
    document.querySelector("#movie_player").appendChild(card);

    api.start(document, watchUrl);

    expect(isHidden(card)).toBe(true);
    expect(cancel.closest("[data-mindfully-hidden]")).toBe(card);
    expect(document.querySelector(".ytp-autonav-toggle").hasAttribute("data-mindfully-hidden")).toBe(
      false
    );
  });

  it("does not hide playback controls, captions, autoplay, or info-card teasers", () => {
    api.start(document, watchUrl);
    for (const selector of [
      ".ytp-play-button",
      ".ytp-settings-button",
      ".ytp-subtitles-button",
      ".ytp-fullscreen-button",
      ".ytp-autonav-toggle",
      ".ytp-progress-bar",
      ".ytp-chrome-controls",
      ".ytp-caption-window-container",
      ".caption-window",
      ".ytp-cards-teaser",
      "video",
    ]) {
      const node = document.querySelector(selector);
      expect(node, selector).not.toBeNull();
      expect(node.hasAttribute("data-mindfully-hidden"), selector).toBe(false);
      expect(node.style.getPropertyPriority("display"), selector).not.toBe("important");
    }
  });

  it("hides an end card YouTube inserts after the page has loaded", async () => {
    api.start(document, watchUrl);
    const card = document.createElement("div");
    card.className = "ytp-ce-element ytp-ce-channel ytp-ce-element-show";
    card.textContent = "Subscribe card";
    card.style.display = "block";
    document.querySelector("#movie_player").appendChild(card);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(isHidden(card)).toBe(true);
    expect(document.querySelector(".ytp-play-button").hasAttribute("data-mindfully-hidden")).toBe(
      false
    );
  });

  it("hides again when YouTube adds the show class after setting a visible inline style", async () => {
    api.start(document, watchUrl);
    const style = document.getElementById(api.STYLE_ID);
    expect(style.textContent).toMatch(/\.ytp-ce-element[\s\S]*display:\s*none\s*!important/);

    const card = document.querySelector(".ytp-ce-element");
    card.classList.remove("ytp-ce-element-show");
    card.style.setProperty("display", "block");
    card.classList.add("ytp-ce-element-show");

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(isHidden(card)).toBe(true);
  });
});

describe("captured YouTube player", () => {
  it("hides suggestion tiles from the live player and leaves the real controls alone", () => {
    mount(readFixture("watch-player.captured.html"));
    // YouTube's serialized player includes SVGs that an HTML parser closes early,
    // so controls and the suggestions grid come out as siblings of #movie_player.
    // In the live player they are inside it. Move them back before asserting.
    const player = document.querySelector("#movie_player");
    for (const node of [...document.body.children]) {
      if (node !== player) player.appendChild(node);
    }
    api.start(document, watchUrl);

    const suggestions = document.querySelectorAll("a.ytp-suggestion-set");
    expect(suggestions.length).toBeGreaterThan(0);
    for (const tile of suggestions) {
      expect(isHidden(tile)).toBe(true);
    }
    expect(document.querySelector(".ytp-fullscreen-grid").hasAttribute("data-mindfully-hidden")).toBe(
      true
    );

    for (const selector of [
      ".ytp-play-button",
      ".ytp-settings-button",
      ".ytp-subtitles-button",
      ".ytp-fullscreen-button",
      ".ytp-autonav-toggle",
      ".ytp-progress-bar",
    ]) {
      const node = document.querySelector(selector);
      expect(node, selector).not.toBeNull();
      expect(node.hasAttribute("data-mindfully-hidden"), selector).toBe(false);
    }
  });
});

describe("Shorts", () => {
  it("hides the Shorts end-screen overlay and end card without hiding Shorts controls", () => {
    mount(readFixture("shorts-end.html"));
    api.start(document, shortsUrl);

    expect(isHidden(document.querySelector(".html5-endscreen"))).toBe(true);
    expect(isHidden(document.querySelector(".ytp-ce-element"))).toBe(true);
    expect(isHidden(document.querySelector("a.ytp-suggestion-set"))).toBe(true);

    for (const selector of [
      ".ytp-play-button",
      ".caption-window",
      "#like-button",
      "#navigation-button-down",
      "video",
    ]) {
      const node = document.querySelector(selector);
      expect(node.hasAttribute("data-mindfully-hidden"), selector).toBe(false);
    }
  });
});

describe("YouTube Studio", () => {
  it("does nothing, including in the end-screen editor", () => {
    mount(readFixture("studio-editor.html"));
    const started = api.start(document, studioUrl);
    expect(started).toBeNull();
    expect(document.getElementById(api.STYLE_ID)).toBeNull();
    const card = document.querySelector(".ytp-ce-element");
    expect(card.hasAttribute("data-mindfully-hidden")).toBe(false);
    expect(card.style.display).toBe("block");
    expect(document.querySelector("a.ytp-suggestion-set").hasAttribute("data-mindfully-hidden")).toBe(
      false
    );
    expect(document.querySelector(".ytp-play-button").hasAttribute("data-mindfully-hidden")).toBe(
      false
    );
  });
});

describe("extension package", () => {
  it("is version 3.1.0, skips Studio, and does not collect data or open an options page", () => {
    const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.version).toBe("3.1.0");
    expect(manifest.permissions ?? []).not.toContain("declarativeContent");
    expect(manifest.options_page).toBeUndefined();
    expect(manifest.content_scripts[0].exclude_matches).toContain("*://studio.youtube.com/*");
    expect(manifest.content_scripts[0].js).toEqual(["src/end-cards.js", "content.js"]);
    expect(manifest.background.service_worker).toBe("background.js");
    expect(manifest.background.scripts).toBeUndefined();

    const content = readFileSync(join(root, "content.js"), "utf8");
    const background = readFileSync(join(root, "background.js"), "utf8");
    const hiding = readFileSync(join(root, "src/end-cards.js"), "utf8");
    expect(content).not.toMatch(/setInterval/);
    expect(background).not.toMatch(/declarativeContent/);
    expect(background).not.toMatch(/options_page|openOptionsPage/);
    expect(background).toMatch(/reason !== "install"/);
    expect(hiding).not.toMatch(/setInterval/);
    expect(hiding).toMatch(/MutationObserver/);
  });
});
