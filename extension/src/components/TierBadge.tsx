import { TIER_CONFIG } from '../utils/riskTier';
import type { RiskTier } from '../types';

interface Props {
  tier: RiskTier;
  size?: 'sm' | 'md';
}

export default function TierBadge({ tier, size = 'md' }: Props) {
  const { label, color, glow } = TIER_CONFIG[tier];
  const isSmall = size === 'sm';

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: isSmall ? '3px 10px' : '5px 14px',
      borderRadius: 999,
      border: `1px solid ${color}55`,
      background: `${color}18`,
      color,
      fontSize: isSmall ? 11 : 13,
      fontWeight: 600,
      letterSpacing: '0.04em',
      boxShadow: `0 0 10px ${glow}`,
      whiteSpace: 'nowrap',
    }}>
      <span style={{
        width: isSmall ? 6 : 7, height: isSmall ? 6 : 7,
        borderRadius: '50%', background: color,
        boxShadow: `0 0 6px ${color}`,
        flexShrink: 0,
      }} />
      {label}
    </span>
  );
}
