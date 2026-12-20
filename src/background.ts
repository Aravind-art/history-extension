import browser from "webextension-polyfill";

console.log("Video History background loaded");
browser.action.onClicked.addListener(async () => {
  console.log("1. Video History icon clicked");

  const url = browser.runtime.getURL("index.html");
  console.log("2. Extension URL:", url);

  try {
    const tab = await browser.tabs.create({ url });

    console.log("3. Tab created:", tab.id);
    console.log("4. Tab URL:", tab.url);
  } catch (error) {
    console.error("Failed to create tab:", error);
  }
});