// ─── Certificate / TLS Information Analyzer ───────────────────────────────────
//
// IMPORTANT — why issuer/CN/validity dates are unavailable:
//
// Chrome Extension APIs do not expose TLS certificate details to extensions.
// The only mechanism that can read the full certificate chain is the Chrome
// DevTools Protocol (chrome.debugger), which requires the "debugger" permission
// and attaches a visible debugger bar to every inspected tab. This is
// inappropriate for a passive security extension and would alarm users.
//
// What this analyzer CAN provide:
//   - Whether the page is served over HTTPS (already in isSecure)
//   - Whether the server sends a Strict-Transport-Security (HSTS) header,
//     captured by the background service worker via chrome.webRequest and
//     stored in chrome.storage.session keyed by tab ID.
//   - HSTS max-age and includeSubDomains flag, parsed from the header value.
//
// Issuer, CN, and validity dates are displayed as "Unavailable" with an
// explanation rather than fabricated values.

export interface CertInfo {
  httpsPresent: boolean;
  hstsPresent: boolean;
  hstsMaxAge: number | null;       // seconds, null if not present/parseable
  hstsIncludeSubDomains: boolean;
  issuer: null;                    // always null — not accessible without debugger
  commonName: null;                // always null — not accessible without debugger
  validFrom: null;                 // always null — not accessible without debugger
  validTo: null;                   // always null — not accessible without debugger
}

export async function analyzeCertificate(isSecure: boolean): Promise<CertInfo> {
  let hstsPresent = false;
  let hstsMaxAge: number | null = null;
  let hstsIncludeSubDomains = false;

  if (isSecure) {
    try {
      const tabId = await getCurrentTabId();
      if (tabId !== null) {
        const key = `cert_${tabId}`;
        const data = await chrome.storage.session.get(key);
        const entry = data[key] as { hstsPresent: boolean; hstsValue: string | null } | undefined;
        if (entry) {
          hstsPresent = entry.hstsPresent;
          if (entry.hstsValue) {
            const maxAgeMatch = entry.hstsValue.match(/max-age=(\d+)/i);
            if (maxAgeMatch) hstsMaxAge = parseInt(maxAgeMatch[1], 10);
            hstsIncludeSubDomains = /includeSubDomains/i.test(entry.hstsValue);
          }
        }
      }
    } catch { /* storage unavailable or tab query failed */ }
  }

  return {
    httpsPresent: isSecure,
    hstsPresent,
    hstsMaxAge,
    hstsIncludeSubDomains,
    issuer: null,
    commonName: null,
    validFrom: null,
    validTo: null,
  };
}

// Content scripts cannot call chrome.tabs.getCurrent() — it returns null.
// Instead we send a message to the background and ask it for the current tab ID.
// If messaging fails (e.g. extension context invalidated) we return null.
function getCurrentTabId(): Promise<number | null> {
  return new Promise(resolve => {
    try {
      chrome.runtime.sendMessage({ type: 'GET_TAB_ID' }, (response) => {
        if (chrome.runtime.lastError || !response?.tabId) {
          resolve(null);
        } else {
          resolve(response.tabId as number);
        }
      });
    } catch {
      resolve(null);
    }
  });
}
