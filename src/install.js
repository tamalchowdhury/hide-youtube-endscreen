// Copyright 2026 Tamal A. Chowdhury
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0

/**
 * The details page is useful once, when someone installs the extension.
 * Opening it again on update was the "settings tab keeps appearing" complaint.
 * background.js repeats this check because it has to stay a classic script
 * for both Chrome's service worker and Firefox's background script.
 */
export function shouldOpenWelcome(reason) {
  return reason === "install";
}
