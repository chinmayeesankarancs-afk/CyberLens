import { useState } from 'react';
import CyberLensCard from '../components/CyberLensCard';
import { MOCK_SAFE, MOCK_CAUTION, MOCK_RISKY, MOCK_DANGEROUS } from './mockResults';
import type { AnalysisResult } from '../types';

type DemoTier = 'safe' | 'caution' | 'risky' | 'dangerous';

const TIERS: { id: DemoTier; label: string; emoji: string; color: string; result: AnalysisResult }[] = [
  { id: 'safe',      label: 'Safe Website',      emoji: '🟢', color: '#22c55e', result: MOCK_SAFE      },
  { id: 'caution',   label: 'Use Caution',        emoji: '🟡', color: '#eab308', result: MOCK_CAUTION   },
  { id: 'risky',     label: 'Proceed Carefully',  emoji: '🟠', color: '#f97316', result: MOCK_RISKY     },
  { id: 'dangerous', label: 'Dangerous Website',  emoji: '🔴', color: '#ef4444', result: MOCK_DANGEROUS },
];

// Each tier switch remounts CyberLensCard so state resets cleanly.
// key={active} achieves this without any extra logic.
export default function DemoPage() {
  const [active, setActive] = useState<DemoTier>('safe');
  const tier = TIERS.find(t => t.id === active)!;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 50% 0%, rgba(30,20,60,0.9) 0%, #080a16 60%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif",
    }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{ textAlign: 'center', padding: '48px 24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
          <svg width={28} height={28} viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 6v6c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V6L12 2z"
              fill="rgba(139,92,246,0.2)" stroke="#a78bfa" strokeWidth="1.8" strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 6px #a78bfa88)' }} />
          </svg>
          <span style={{ fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            CyberLens
          </span>
          <span style={{
            fontSize: 10, fontWeight: 700, color: '#a78bfa',
            background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)',
            borderRadius: 4, padding: '2px 7px', letterSpacing: '0.08em',
          }}>
            DEMO
          </span>
        </div>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', margin: 0, letterSpacing: '0.04em' }}>
          UI PREVIEW — development only, never injected into websites
        </p>
      </div>

      {/* ── Tier selector ──────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center',
        padding: '0 24px 40px',
      }}>
        {TIERS.map(t => {
          const isActive = t.id === active;
          return (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 20px',
                background: isActive ? `${t.color}18` : 'rgba(255,255,255,0.04)',
                border: `1.5px solid ${isActive ? t.color + '80' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 10,
                color: isActive ? t.color : 'rgba(255,255,255,0.5)',
                fontSize: 13, fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.15s',
                boxShadow: isActive ? `0 0 16px ${t.color}30` : 'none',
              }}
            >
              <span style={{ fontSize: 15 }}>{t.emoji}</span>
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ── Info strip ─────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', gap: 24, marginBottom: 32, flexWrap: 'wrap', justifyContent: 'center',
        padding: '0 24px',
      }}>
        {[
          { label: 'Trust Score', value: `${tier.result.trustScore} / 100` },
          { label: 'Tier', value: tier.label },
          { label: 'HTTPS', value: tier.result.isSecure ? '✓ Secure' : '✗ Insecure' },
          { label: 'Redirect Risk', value: tier.result.redirectRiskScore <= 20 ? 'Low' : tier.result.redirectRiskScore <= 50 ? 'Moderate' : 'High' },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, padding: '8px 16px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: tier.color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* ── Live preview note ──────────────────────────────────────────────── */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', marginBottom: 16, letterSpacing: '0.03em' }}>
        ↓ Live CyberLens UI — fully interactive
      </p>

      {/* ── CyberLensCard preview ──────────────────────────────────────────── */}
      {/* key={active} remounts the component on tier switch, resetting internal
          view state so each tier always starts from its correct initial state. */}
      <div style={{ position: 'relative', width: '100%', flex: 1, minHeight: 520 }}>
        <CyberLensCard key={active} result={tier.result} />
      </div>

    </div>
  );
}
