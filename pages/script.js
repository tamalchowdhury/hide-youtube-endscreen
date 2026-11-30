document.querySelector("#go-to-options").addEventListener("click", function (event) {
  event.preventDefault();
  const url = chrome.runtime.getURL("pages/installed.html");
  chrome.tabs.create({ url });
});
