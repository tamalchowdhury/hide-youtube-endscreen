# Store listing text for 3.1.0

Do not publish this for me. Paste it into the Chrome Web Store and Firefox Add-ons dashboards when you submit.

The extension collects no data. Leave every data-collection category off. On Firefox, the manifest already declares `data_collection_permissions.required: ["none"]`.

The source license is Apache 2.0. The 2021 Firefox listing was filed as MPL 2.0. Set the Firefox license to Apache 2.0 on submission so it matches this repository.

## Chrome Web Store

Listing: https://chromewebstore.google.com/detail/mindfully-hide-youtube-en/ifmbbceocmponbpifmpkkhnidmgopmmf

**Name**

Mindfully. Hide YouTube End Cards

**Summary** (96 characters)

Hides YouTube end cards and end-screen suggestions so the last moments of a video stay visible.

**Description**

Mindfully hides the end cards a creator places over the last seconds of a YouTube video, and the suggested videos YouTube lays on top of the picture when a video ends.

The video keeps playing. Play, pause, the seek bar, captions, settings, fullscreen, and the autoplay switch all stay where they are. The extension does not turn autoplay off and it does not block ads.

It does nothing on YouTube Studio, so you can still edit and preview your own end screen.

Mindfully runs only on youtube.com. It does not collect, store, or send any data. There is no account and no analytics.

This is a free project by Tamal Chowdhury. It is not monetized.

**What's new in 3.1.0**

End cards and the suggested videos at the end of a video are hidden again. The April 2026 update tried to press YouTube's hide button, and that button is no longer labeled the way it was, so the cards had come back. This version hides them directly and leaves the rest of the player alone. It also stays out of YouTube Studio, and it no longer opens a tab when the extension updates.

## Firefox Add-ons

Listing: https://addons.mozilla.org/en-US/firefox/addon/hide-youtube-end-cards/

**Name**

Mindfully. Hide YouTube End Cards

**Summary** (same 96-character line as Chrome)

Hides YouTube end cards and end-screen suggestions so the last moments of a video stay visible.

**Description**

Use the Chrome description above.

Add this line at the end: Requires Firefox 128 or newer.

**What's new / release notes for 3.1.0**

Rebuilt for Manifest V3. Hides end cards and the suggested videos at the end of a video, and leaves playback controls, captions, and autoplay alone. Does not run on YouTube Studio. Opens a details page on first install only. Collects no data.

The Firefox package id is `{603bd233-1f0d-4378-bbc4-e7f96bf0f82f}`, the id already on this listing, so 3.1.0 can replace 1.2.0.
