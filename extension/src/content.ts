import React from 'react';
import { createRoot } from 'react-dom/client';
import { runAnalysis } from './services/analyzer';
import CyberLensCard from './components/CyberLensCard';

const HOST_ID = 'cyberlens-host';

async function mount() {
  if (document.getElementById(HOST_ID)) return;

  const result = await runAnalysis();
  console.log('[CyberLens] Mounting | Tier:', result.tier, '| Score:', result.trustScore);

  // ── Shadow DOM architecture ───────────────────────────────────────────────
  //
  // WHY SHADOW DOM:
  // Gmail, YouTube, LinkedIn attach document-level capture listeners that call
  // stopImmediatePropagation() on unrecognised click targets. A plain div
  // appended to document.body is fully exposed to these listeners — clicks on
  // the CyberLens badge are swallowed before React ever sees them.
  //
  // Shadow DOM creates an isolated event scope. Events originating inside the
  // shadow root are retargeted at the boundary — the page's document-level
  // capture listeners see only the shadow host as the target, and their
  // stopImmediatePropagation() does not affect dispatch inside the shadow tree.
  //
  // This is the same architecture used by Grammarly, 1Password, Bitwarden,
  // and every other production Chrome extension that injects interactive UI.
  //
  // WHY React works inside Shadow DOM:
  // React 18 attaches its delegated listener to the createRoot() container,
  // NOT to document. The container lives inside the shadow root. Events from
  // React elements bubble to the container within the shadow tree — React's
  // listener fires correctly, completely isolated from the page's event system.
  //
  // ── Host: zero-size anchor on <html>, survives SPA body replacement ───────
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = [
    'position:fixed',
    'top:0',
    'left:0',
    'width:0',
    'height:0',
    'overflow:visible',
    'z-index:2147483647',
    'pointer-events:none',  // host itself is pass-through; children override inline
  ].join(';');

  // Append to <html> not <body> — YouTube and Gmail replace <body> on SPA
  // navigation which would remove a body-appended host.
  document.documentElement.appendChild(host);

  // ── Shadow root: CSS + event isolation ────────────────────────────────────
  const shadow = host.attachShadow({ mode: 'open' });

  // Minimal reset inside shadow — only what's needed, no all:revert that
  // fights with our inline styles.
  const style = document.createElement('style');
  style.textContent = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :host { all: initial; }
  `;
  shadow.appendChild(style);

  // ── React container inside shadow root ────────────────────────────────────
  // Must cover the full viewport so React's delegated listener (attached here)
  // receives bubbled events from fixed-position children anywhere on screen.
  // pointer-events:none on the container itself — interactive children set
  // pointer-events:auto via their own inline styles, so pass-through is safe.
  const container = document.createElement('div');
  container.style.cssText = [
    'position:fixed',
    'top:0',
    'left:0',
    'width:100vw',
    'height:100vh',
    'pointer-events:none',  // pass-through; React children override with auto
    'z-index:2147483647',
    'overflow:visible',
  ].join(';');
  shadow.appendChild(container);

  createRoot(container).render(
    React.createElement(CyberLensCard, { result })
  );

  // ── Keep host as last child of <html> ─────────────────────────────────────
  // Google SPA pages (Gmail, YouTube) append new overlay divs to <html> after
  // mount. At equal z-index, DOM order determines paint order — a later sibling
  // is painted on top. Re-appending the host moves it to last position (no
  // re-mount, no flicker) so it always wins the paint order race.
  new MutationObserver(() => {
    if (document.documentElement.lastElementChild !== host) {
      document.documentElement.appendChild(host);
    }
  }).observe(document.documentElement, { childList: true });

  console.log('[CyberLens] Mounted inside Shadow DOM.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true });
} else {
  mount();
}
