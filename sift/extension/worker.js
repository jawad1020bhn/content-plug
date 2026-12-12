// The action also works when the user chooses to hide the on-page button.
chrome.action.onClicked.addListener(async tab => {
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'sift:toggle' });
  } catch {
    // Outside X (or a tab that predates the installation), no receiver exists.
    await chrome.tabs.create({ url: 'https://x.com/home#sift' });
  }
});
