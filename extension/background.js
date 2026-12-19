// LinkSaves Extension - Background Service Worker
// Downloads direct media URLs from the user's own browser session

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.action !== 'download') return false;

  const url = typeof message.url === 'string' ? message.url.trim() : '';
  if (!/^https?:\/\//i.test(url)) {
    sendResponse({ ok: false, error: 'Invalid media URL' });
    return false;
  }

  const rawName = typeof message.filename === 'string' ? message.filename : 'linksave-video.mp4';
  const filename = rawName.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 120) || 'linksave-video.mp4';

  chrome.downloads.download({ url, filename, saveAs: false }, (downloadId) => {
    if (chrome.runtime.lastError || !downloadId) {
      sendResponse({ ok: false, error: chrome.runtime.lastError?.message || 'Download blocked' });
      return;
    }
    sendResponse({ ok: true, downloadId });
  });

  return true;
});
