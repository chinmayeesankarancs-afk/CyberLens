import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AnalysisResult } from '../types';

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
      padding: '7px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      gap: 16,
    }}>
      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', flexShrink: 0, lineHeight: 1.5 }}>
        {label}
      </span>
      <span style={{
        fontSize: 11, color: 'rgba(255,255,255,0.7)',
        textAlign: 'right', wordBreak: 'break-all', lineHeight: 1.5,
      }}>
        {value}
      </span>
    </div>
  );
}

interface Props {
  result: AnalysisResult;
  accentColor: string;
}

export default function TechnicalDetailsAccordion({ result, accentColor }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          padding: '11px 16px',
          background: open ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)',
          border: `1px solid rgba(255,255,255,0.1)`,
          borderRadius: open ? '10px 10px 0 0' : 10,
          color: 'rgba(255,255,255,0.65)',
          fontSize: 13,
          fontWeight: 500,
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'background 0.2s',
          fontFamily: 'inherit',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
        onMouseLeave={e => (e.currentTarget.style.background = open ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)')}
      >
        <span>See Technical Data</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.22 }}
          style={{ display: 'inline-block', fontSize: 10, opacity: 0.45, color: accentColor }}
        >
          ▼
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="tech-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              background: 'rgba(0,0,0,0.25)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderTop: 'none',
              borderRadius: '0 0 10px 10px',
              padding: '4px 14px 6px',
            }}>
              <Row label="URL" value={result.site.url} />
              <Row label="Domain" value={result.site.hostname} />
              <Row label="Protocol" value={result.site.protocol} />
              <Row label="HTTPS Status" value={result.isSecure ? '✓ Encrypted' : '✗ Not Encrypted'} />
              <Row label="Domain Risk Score" value={`${result.domainRiskScore} pts`} />
              <Row label="Domain Findings" value={result.domainFindings.length ? result.domainFindings.join('; ') : 'None'} />
              <Row label="Typosquatting Score" value={`${result.typoRiskScore} pts`} />
              <Row label="Typosquatting Findings" value={result.typoFindings.length ? result.typoFindings.join('; ') : 'None'} />
              <Row label="Cookie Count" value={result.cookieCount} />
              <Row label="Cookie Risk Score" value={`${result.cookieRiskScore} pts`} />
              <Row label="Cookie Findings" value={result.cookieFindings.length ? result.cookieFindings.join('; ') : 'None'} />

              {/* ── Redirect Analysis ───────────────────────────────────── */}
              <div style={{ margin: '10px 0 4px', fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Redirect Analysis
              </div>
              <Row label="Redirect Risk Score" value={`${result.redirectRiskScore} / 100`} />
              <Row label="Risk Level" value={
                result.redirectRiskScore <= 20 ? 'Low' :
                result.redirectRiskScore <= 50 ? 'Moderate' : 'High'
              } />
              <Row label="Meta Refresh" value={result.metaRefreshPresent ? '⚠ Detected' : '✓ None'} />
              <Row label="JS Redirect" value={result.jsRedirectPresent ? '⚠ Detected' : '✓ None'} />
              <Row label="Cross-Domain Redirect" value={result.crossDomainRedirect ? '⚠ Detected' : '✓ None'} />
              <Row label="URL Shortener" value={result.urlShortenerDetected ? '⚠ Detected' : '✓ None'} />
              <Row label="Redirect Findings" value={result.redirectFindings.length ? result.redirectFindings.join('; ') : 'None'} />

              {/* ── Certificate Information ───────────────────────────── */}
              <div style={{ margin: '10px 0 4px', fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Certificate Information
              </div>
              <Row label="Certificate Status" value={result.certInfo.httpsPresent ? '✓ Present' : '✗ Not Present'} />
              <Row label="Certificate Type" value={result.certInfo.httpsPresent ? 'SSL / TLS' : 'N/A'} />
              <Row label="Issuer" value="Unavailable — browser security boundary" />
              <Row label="Common Name (CN)" value="Unavailable — browser security boundary" />
              <Row label="Valid From" value="Unavailable — browser security boundary" />
              <Row label="Expires On" value="Unavailable — browser security boundary" />
              <Row label="HSTS Enforced" value={result.certInfo.hstsPresent ? '✓ Yes' : '✗ No'} />
              {result.certInfo.hstsPresent && (
                <>
                  <Row label="HSTS Max-Age" value={
                    result.certInfo.hstsMaxAge !== null
                      ? `${result.certInfo.hstsMaxAge.toLocaleString()} seconds`
                      : 'Present (unparsed)'
                  } />
                  <Row label="HSTS includeSubDomains" value={result.certInfo.hstsIncludeSubDomains ? 'Yes' : 'No'} />
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
