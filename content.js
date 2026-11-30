/**
 * Mindfully - Auto-hide YouTube End Screen Cards
 * Uses MutationObserver to detect end screens and auto-click the Hide button
 */

// Track state
let observer = null
let userManuallyShowed = false
let currentVideoId = null

/**
 * Get current YouTube video ID from URL
 */
function getVideoId() {
  const urlParams = new URLSearchParams(window.location.search)
  return urlParams.get("v")
}

/**
 * Check if end screen container is visible
 */
function isEndScreenVisible() {
  const container = document.querySelector(".ytp-ce-hide-button-container")
  return container && container.classList.contains("ytp-ce-element-show")
}

/**
 * Find and click the Hide button
 */
function clickHideButton() {
  const hideButton = document.querySelector(
    'button[aria-label="Hide end screen cards"]'
  )
  if (hideButton && !hideButton.disabled) {
    hideButton.click()
    userManuallyShowed = false // Reset flag when we auto-hide
    return true
  }
  return false
}

/**
 * Handle end screen appearance
 */
function handleEndScreenAppearance() {
  // Only auto-hide if user hasn't manually shown the end cards
  if (!userManuallyShowed && isEndScreenVisible()) {
    clickHideButton()
  }
}

/**
 * Monitor for Show button clicks to track user interaction
 */
function setupShowButtonListener() {
  // Listen for clicks on the Show button
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target.closest("button")
      if (
        target &&
        target.getAttribute("aria-label")?.includes("Show end screen")
      ) {
        userManuallyShowed = true
      }
    },
    true
  ) // Use capture phase to catch events early
}

/**
 * Setup MutationObserver to watch for end screen appearance
 */
function setupEndScreenObserver() {
  // Clean up existing observer if any
  if (observer) {
    observer.disconnect()
  }

  // Find video player container (more reliable than watching entire body)
  const videoContainer =
    document.querySelector("#movie_player") || document.body

  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      // Check for added nodes
      if (mutation.type === "childList") {
        for (const node of mutation.addedNodes) {
          // Check if the added node is the end screen container or contains it
          if (
            node.nodeType === Node.ELEMENT_NODE &&
            (node.classList?.contains("ytp-ce-hide-button-container") ||
              node.querySelector?.(".ytp-ce-hide-button-container"))
          ) {
            // Small delay to ensure button is fully rendered
            setTimeout(handleEndScreenAppearance, 100)
            break
          }
        }
      }

      // Check for attribute changes (class changes when end screen becomes visible)
      if (
        mutation.type === "attributes" &&
        mutation.attributeName === "class"
      ) {
        const target = mutation.target
        if (
          target.classList?.contains("ytp-ce-hide-button-container") &&
          target.classList.contains("ytp-ce-element-show")
        ) {
          setTimeout(handleEndScreenAppearance, 100)
        }
      }
    }
  })

  // Start observing
  observer.observe(videoContainer, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
  })
}

/**
 * Handle video navigation (SPA)
 */
function handleVideoNavigation() {
  const newVideoId = getVideoId()

  // If video changed, reset state and reinitialize
  if (newVideoId && newVideoId !== currentVideoId) {
    currentVideoId = newVideoId
    userManuallyShowed = false
    setupEndScreenObserver()
  }
}

/**
 * Initialize the extension
 */
function init() {
  // Get initial video ID
  currentVideoId = getVideoId()

  // Setup Show button listener
  setupShowButtonListener()

  // Setup end screen observer
  setupEndScreenObserver()

  // Monitor for URL changes (YouTube SPA navigation)
  let lastUrl = location.href
  new MutationObserver(() => {
    const url = location.href
    if (url !== lastUrl) {
      lastUrl = url
      handleVideoNavigation()
    }
  }).observe(document, { subtree: true, childList: true })

  // Also listen for popstate events (back/forward navigation)
  window.addEventListener("popstate", () => {
    setTimeout(handleVideoNavigation, 500)
  })

  // Initial check in case end screen is already visible
  setTimeout(() => {
    if (isEndScreenVisible()) {
      handleEndScreenAppearance()
    }
  }, 1000)
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init)
} else {
  init()
}
