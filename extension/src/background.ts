chrome.runtime.onInstalled.addListener(() => {
  console.log('CyberLens installed');
});

// Allow content scripts to discover their own tab ID.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'GET_TAB_ID') {
    sendResponse({ tabId: sender.tab?.id ?? null });
  }
  return false;
});

// ── Certificate / HSTS header capture ────────────────────────────────────────
//
// Chrome Extension APIs cannot expose TLS certificate issuer, CN, or validity
// dates to extensions. The only API that can is the Chrome DevTools Protocol
// via chrome.debugger, which requires the "debugger" permission and attaches a
// visible debugger bar to the tab — entirely inappropriate for a passive
// security extension.
//
// What IS accessible: response headers on the main document request.
// The Strict-Transport-Security (HSTS) header, when present, proves the site
// actively enforces HTTPS beyond the current connection. We capture it here
// in the background service worker (the only context with webRequest access)
// and store it in chrome.storage.session keyed by tabId so the content script
// can read it synchronously after mount.
//
chrome.webRequest.onHeadersReceived.addListener(
  (details) => {
    if (details.type !== 'main_frame') return;
    const headers = details.responseHeaders ?? [];
    const hsts = headers.find(
      h => h.name.toLowerCase() === 'strict-transport-security'
    );
    const entry = {
      hstsPresent: !!hsts,
      hstsValue: hsts?.value ?? null,
      capturedAt: Date.now(),
    };
    chrome.storage.session.set({ [`cert_${details.tabId}`]: entry });
  },
  { urls: ['<all_urls>'], types: ['main_frame'] },
  ['responseHeaders']
);
