import { TIER_CONFIG } from '../utils/riskTier';
import type { RiskTier } from '../types';

const CONTENT: Record<RiskTier, { headline: string; body: string }> = {
  safe: {
    headline: 'Secure Connection',
    body: 'This website uses HTTPS and appears safe to browse.',
  },
  caution: {
    headline: 'Use Caution',
    body: 'This website may expose your information to potential risks.',
  },
  risky: {
    headline: 'High Risk',
    body: 'This website does not use HTTPS and may expose your information to risks.',
  },
  dangerous: {
    headline: 'Unsafe Connection',
    body: 'This website does not use HTTPS and is likely unsafe. Your data may be at risk.',
  },
};

function LockIcon({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
      <rect x="5" y="11" width="14" height="10" rx="2"
        fill={`${color}20`} stroke={color} strokeWidth="1.5" />
      <path d="M8 11V7a4 4 0 018 0v4"
        stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

interface Props { tier: RiskTier }

export default function RiskBanner({ tier }: Props) {
  const { color } = TIER_CONFIG[tier];
  const { headline, body } = CONTENT[tier];

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      background: `${color}10`,
      border: `1px solid ${color}30`,
      borderRadius: 10,
      padding: '12px 14px',
    }}>
      <LockIcon color={color} />
      <div>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color, lineHeight: 1.3 }}>
          {headline}
        </p>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>
          {body}
        </p>
      </div>
    </div>
  );
}
