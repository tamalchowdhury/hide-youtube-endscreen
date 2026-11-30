# Changelog

## 3.1.0 - 2026-11-30

### Fixed

- End cards and end-screen suggestions are hidden again. Version 3.0.1 waited for YouTube's "Hide end screen cards" button and clicked it. That label is not in the current player (`b485e332`), so the click never happened and the cards stayed on screen.
- The extension does not run on `studio.youtube.com`, so the Studio end-screen editor and its preview are left alone.
- The details page opens on first install only. It does not open again when the extension is updated.

### Changed

- Hiding is a stylesheet plus a `MutationObserver`, instead of clicking a button or polling every 5 seconds.
- The `declarativeContent` permission is removed. The extension still only touches YouTube, and it does not collect any data.
- Chrome and Firefox packages are both Manifest V3, version 3.1.0. The Firefox package keeps the existing add-on id.

## 3.0.1 - 2026-04-01

Chrome Web Store package, synced into this repository. It watched for `.ytp-ce-hide-button-container` and clicked `button[aria-label="Hide end screen cards"]`.

## 2.0

Manifest V3. Hid `.ytp-ce-element` on a 5 second timer.

## 1.2.0 - 2021-10-14

Last version published on Firefox Add-ons.
