// Copyright 2026 Tamal A. Chowdhury
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0

/**
 * Hide YouTube end cards and the suggestion overlay that covers the end of a video.
 *
 * The player still builds creator end cards as `.ytp-ce-element` (video, playlist,
 * channel, website) and adds `.ytp-ce-element-show` when they appear. The separate
 * end-screen module builds `.html5-endscreen`, `.ytp-suggestion-set` tiles, and the
 * fullscreen suggestions grid. Store build 3.0.1 clicked
 * `button[aria-label="Hide end screen cards"]`, and that label is not in the
 * current player, so the click never happened.
 *
 * A stylesheet hides matching elements as soon as they exist. A MutationObserver
 * repeats the hide when YouTube inserts a new card or toggles its class, which
 * replaces the old 5-second poll.
 */
(function (root, factory) {
  const api = factory();
  root.MindfullyEndCards = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const STYLE_ID = "mindfully-hide-end-cards";

  // Classes taken from player b485e332 (base.js, endscreen.js, annotations_module.js)
  // and from a watch-page player captured on 2026-11-30.
  const SELECTORS = [
    ".ytp-ce-element",
    ".ytp-ce-hide-button-container",
    ".html5-endscreen",
    ".ytp-endscreen-content",
    ".ytp-modern-endscreen-content",
    ".ytp-videowall-still",
    ".ytp-modern-videowall-still",
    ".ytp-suggestion-set",
    ".ytp-fullscreen-grid",
    ".ytp-upnext",
    ".ytp-autonav-endscreen-countdown-container",
    ".ytp-autonav-endscreen-countdown-overlay",
    // The up-next card is the end-screen suggestion. With the player flag
    // web_post_play_autonav_embiggening, a "Cancel autoplay" button is placed
    // inside this card, and another Cancel sits beside it in .html5-endscreen.
    // Both go away with the overlay. The control-bar switch .ytp-autonav-toggle
    // is not listed here, so autoplay itself keeps working.
    ".ytp-autonav-endscreen-upnext-container",
  ];

  const SELECTOR = SELECTORS.join(",");
  const CSS = `${SELECTORS.join(",\n")} {\n  display: none !important;\n  visibility: hidden !important;\n}\n`;

  let observer = null;
  let activeDoc = null;

  function pageKind(href) {
    let url;
    try {
      url = new URL(href);
    } catch {
      return "ignore";
    }
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (host === "studio.youtube.com") return "studio";
    const youtube =
      host === "youtube.com" ||
      host.endsWith(".youtube.com") ||
      host === "youtu.be" ||
      host.endsWith(".youtu.be");
    if (!youtube) return "ignore";
    const path = url.pathname;
    if (path === "/shorts" || path.startsWith("/shorts/")) return "shorts";
    if (path === "/watch" || path.startsWith("/watch/")) {
      return url.searchParams.has("list") ? "playlist" : "watch";
    }
    if (host === "youtu.be" || host.endsWith(".youtu.be")) return "watch";
    return "other";
  }

  function shouldRun(href) {
    const kind = pageKind(href);
    return kind !== "ignore" && kind !== "studio";
  }

  function playerRoots(doc) {
    if (!doc.querySelectorAll) return [];
    return [...doc.querySelectorAll("#movie_player, #shorts-player, .html5-video-player")];
  }

  function hideEndScreens(doc) {
    const hidden = [];
    for (const player of playerRoots(doc)) {
      if (player.matches && player.matches(SELECTOR)) hidden.push(mark(player));
      for (const el of player.querySelectorAll(SELECTOR)) hidden.push(mark(el));
    }
    return hidden;
  }

  function mark(el) {
    el.style.setProperty("display", "none", "important");
    el.style.setProperty("visibility", "hidden", "important");
    el.setAttribute("data-mindfully-hidden", "");
    return el;
  }

  function ensureStyle(doc) {
    let style = doc.getElementById(STYLE_ID);
    if (!style) {
      style = doc.createElement("style");
      style.id = STYLE_ID;
      const parent = doc.head || doc.documentElement || doc;
      parent.appendChild(style);
    }
    if (style.textContent !== CSS) style.textContent = CSS;
    return style;
  }

  function refresh(doc) {
    ensureStyle(doc);
    return hideEndScreens(doc);
  }

  function stop() {
    if (observer) observer.disconnect();
    observer = null;
    if (activeDoc) {
      activeDoc.getElementById(STYLE_ID)?.remove();
      activeDoc = null;
    }
  }

  function watch(doc) {
    activeDoc = doc;
    refresh(doc);
    let pending = false;
    observer = new MutationObserver(() => {
      if (pending) return;
      pending = true;
      const schedule = doc.defaultView?.queueMicrotask || queueMicrotask;
      schedule(() => {
        pending = false;
        if (activeDoc === doc) refresh(doc);
      });
    });
    const target = doc.documentElement || doc;
    observer.observe(target, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    return observer;
  }

  function start(doc, href) {
    stop();
    const url = href || doc.defaultView?.location?.href || "";
    if (!shouldRun(url)) return null;
    return watch(doc);
  }

  return {
    STYLE_ID,
    SELECTORS,
    CSS,
    pageKind,
    shouldRun,
    hideEndScreens,
    start,
    stop,
  };
});
