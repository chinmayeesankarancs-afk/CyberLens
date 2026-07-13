import type { RiskTier } from '../types';

export function getRiskTier(score: number): RiskTier {
  if (score >= 80) return 'safe';
  if (score >= 60) return 'caution';
  if (score >= 40) return 'risky';
  return 'dangerous';
}

export const TIER_CONFIG = {
  safe: {
    label: 'Safe',
    color: '#22c55e',
    glow: 'rgba(34, 197, 94, 0.4)',
    hex: '#22c55e',
  },
  caution: {
    label: 'Use Caution',
    color: '#eab308',
    glow: 'rgba(234, 179, 8, 0.4)',
    hex: '#eab308',
  },
  risky: {
    label: 'Elevated Risk',
    color: '#f97316',
    glow: 'rgba(249, 115, 22, 0.4)',
    hex: '#f97316',
  },
  dangerous: {
    label: 'Dangerous',
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.5)',
    hex: '#ef4444',
  },
} as const satisfies Record<RiskTier, { label: string; color: string; glow: string; hex: string }>;
