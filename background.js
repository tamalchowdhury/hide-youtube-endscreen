// Copyright 2026 Tamal A. Chowdhury
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0

// Classic script on purpose: Chrome runs it as the service worker, and Firefox
// runs it as a background script. Keep this check in sync with shouldOpenWelcome.
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason !== "install") return;
  chrome.tabs.create({
    url: chrome.runtime.getURL("pages/installed.html"),
  });
});
