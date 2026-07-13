// ─── Redirect & Hidden Navigation Risk Analyzer ───────────────────────────────
//
// Signals analyzed (all DOM/JS-accessible, zero network requests):
//   1. Meta refresh redirect
//   2. JavaScript redirect patterns in inline scripts
//   3. Cross-domain redirect (referrer vs current hostname)
//   4. URL shortener detection
//   5. Suspicious download-page heuristic
//
// Redirect chain depth is approximated from performance.navigation (deprecated
// but still widely supported) and performance.getEntriesByType('navigation').
//
// Score weights (deducted from 100, capped at 100):
//   Meta refresh present          → +30
//   JS redirect logic present     → +20
//   Cross-domain redirect         → +25
//   URL shortener                 → +15
//   Suspicious download page      → +20
//   Redirect chain depth ≥ 2      → +10 per extra hop (max +20)
//
// Final redirectRiskScore is clamped 0–100.

const URL_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'shorturl.at',
  'is.gd', 'buff.ly', 'adf.ly', 'tiny.cc', 'rb.gy', 'cutt.ly',
  'shorte.st', 'clck.ru', 'qps.ru',
];

const JS_REDIRECT_PATTERNS = [
  /window\.location\s*=/,
  /location\.href\s*=/,
  /location\.replace\s*\(/,
  /location\.assign\s*\(/,
];

export interface RedirectAnalysisResult {
  redirectRiskScore: number;
  redirectFindings: string[];
  metaRefreshPresent: boolean;
  jsRedirectPresent: boolean;
  crossDomainRedirect: boolean;
  urlShortenerDetected: boolean;
}

export function analyzeRedirects(): RedirectAnalysisResult {
  let score = 0;
  const findings: string[] = [];

  // ── 1. Meta refresh ────────────────────────────────────────────────────────
  const metaRefresh = !!document.querySelector('meta[http-equiv="refresh" i]');
  if (metaRefresh) {
    score += 30;
    findings.push('Meta refresh redirect detected');
  }

  // ── 2. JavaScript redirect patterns in inline scripts ─────────────────────
  let jsRedirect = false;
  const scripts = document.querySelectorAll('script:not([src])');
  outer: for (const script of scripts) {
    const src = script.textContent ?? '';
    for (const pattern of JS_REDIRECT_PATTERNS) {
      if (pattern.test(src)) {
        jsRedirect = true;
        break outer;
      }
    }
  }
  if (jsRedirect) {
    score += 20;
    findings.push('JavaScript redirect logic detected');
  }

  // ── 3. Cross-domain redirect (referrer vs current host) ───────────────────
  let crossDomain = false;
  try {
    if (document.referrer) {
      const referrerHost = new URL(document.referrer).hostname.replace(/^www\./, '');
      const currentHost = location.hostname.replace(/^www\./, '');
      // Only flag if the eTLD+1 differs (simple check: last two labels)
      const etld = (h: string) => h.split('.').slice(-2).join('.');
      if (etld(referrerHost) !== etld(currentHost)) {
        crossDomain = true;
        score += 25;
        findings.push('Cross-domain redirect observed');
      }
    }
  } catch { /* malformed referrer — ignore */ }

  // ── 4. URL shortener ──────────────────────────────────────────────────────
  const currentHost = location.hostname.replace(/^www\./, '');
  const isShortener = URL_SHORTENERS.some(s => currentHost === s || currentHost.endsWith('.' + s));
  if (isShortener) {
    score += 15;
    findings.push('URL shortener detected — destination may be hidden');
  }

  // ── 5. Suspicious download-page heuristic ─────────────────────────────────
  const suspiciousDownload = detectSuspiciousDownloadPage();
  if (suspiciousDownload) {
    score += 20;
    findings.push('Suspicious download-page pattern detected');
  }

  // ── 6. Redirect chain depth (performance API) ─────────────────────────────
  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries.length > 0) {
      const redirectCount = navEntries[0].redirectCount ?? 0;
      if (redirectCount >= 2) {
        const extra = Math.min(redirectCount - 1, 2); // cap at 2 extra hops
        score += extra * 10;
        findings.push(`Redirect chain detected (${redirectCount} hops)`);
      }
    }
  } catch { /* API unavailable */ }

  return {
    redirectRiskScore: Math.min(score, 100),
    redirectFindings: findings,
    metaRefreshPresent: metaRefresh,
    jsRedirectPresent: jsRedirect,
    crossDomainRedirect: crossDomain,
    urlShortenerDetected: isShortener,
  };
}

// ─── Download-page heuristic ──────────────────────────────────────────────────
// Flags pages that look like fake/suspicious download pages:
//   - Very little text content
//   - Multiple elements with download-related text
//   - No navigation links (nav, header with links)
function detectSuspiciousDownloadPage(): boolean {
  const bodyText = (document.body?.innerText ?? '').toLowerCase();
  const wordCount = bodyText.split(/\s+/).filter(Boolean).length;

  // Must be a sparse page to avoid flagging legitimate software sites
  if (wordCount > 400) return false;

  const downloadKeywords = ['download', 'click here to download', 'free download', 'download now', 'start download'];
  const keywordHits = downloadKeywords.filter(k => bodyText.includes(k)).length;

  // Sparse page + multiple download CTAs = suspicious
  return keywordHits >= 2;
}
