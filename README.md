# Mindfully. Hide YouTube End Cards

Hides YouTube end cards and the suggested videos that cover the last moments of a video. Playback controls, captions, settings, and autoplay are left alone. The extension does not collect any data.

This is a free portfolio project by [Tamal Chowdhury](https://tamalchowdhury.com). It is not monetized.

- [Chrome Web Store](https://chromewebstore.google.com/detail/mindfully-hide-youtube-en/ifmbbceocmponbpifmpkkhnidmgopmmf) (published build is still 3.0.1 until 3.1.0 is submitted)
- [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/hide-youtube-end-cards/) (published build is still 1.2.0 from 2021)

## Install from source

Requires Node.js 22. `npm run build` writes the zip files itself. Load the Chrome package in Chrome 120 or newer, and the Firefox package in Firefox 128 or newer. The Firefox package adds `background.scripts`, which Firefox runs in place of a service worker. Chrome 120 rejects a manifest that contains both, so that key is only in the Firefox package.

```bash
npm install
npm run build
```

The build writes two folders and two zip files:

- `dist/chrome/` and `dist/mindfully-hide-youtube-end-cards-3.1.0-chrome.zip`
- `dist/firefox/` and `dist/mindfully-hide-youtube-end-cards-3.1.0-firefox.zip`

### Chrome

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click "Load unpacked" and choose `dist/chrome`.

The first time the extension is installed it opens a short details page. Updating the extension does not open that page again.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click "Load Temporary Add-on".
3. Choose `dist/firefox/manifest.json`.

Temporary add-ons are removed when Firefox quits. A signed package from the Firefox zip is what you submit to addons.mozilla.org. The Firefox manifest keeps the existing add-on id `{603bd233-1f0d-4378-bbc4-e7f96bf0f82f}` so it can update the 2021 listing.

## Tests

```bash
npm test
```

Vitest runs the suite in jsdom. The tests cover:

- a single watch-page video
- the same video inside a playlist
- a Short
- YouTube Studio, including an end-screen editor preview, where the extension does nothing
- player controls, captions, the autoplay switch, and info-card teasers, which stay visible

`test/fixtures/watch-player.captured.html` is the `#movie_player` markup captured from YouTube on 30 Nov 2026 (player `b485e332`) while a watch page was open. Creator end cards are not in that capture: YouTube asked this environment to sign in before the video would play, so the end card markup in `test/fixtures/watch-end.html` follows the structure `annotations_module.js` builds in that same player. Suggestion tiles in the captured file are the live ones, including `a.ytp-modern-videowall-still.ytp-suggestion-set`.

GitHub Actions runs `npm test` on pull requests (`.github/workflows/test.yml`).

## How hiding works

`src/end-cards.js` injects a stylesheet and watches the page with a `MutationObserver`. It hides creator end cards (`.ytp-ce-element`) and the end-screen suggestion UI (`.html5-endscreen`, `.ytp-suggestion-set`, `.ytp-fullscreen-grid`, and the up-next overlay). It does not poll.

The content script matches `youtube.com` and excludes `studio.youtube.com`. `background.js` opens the details page only when the install reason is `install`.

## Privacy

The extension does not collect, store, or send any data. It only changes the YouTube player on your device. The Chrome listing's privacy policy is the same one linked from the details page: it collects none.

## License

[Apache License 2.0](LICENSE).
