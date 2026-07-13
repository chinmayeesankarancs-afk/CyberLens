export function calculateTrustScore(
  isSecure: boolean,
  domainRiskScore: number,
  typoRiskScore: number,
  cookieRiskScore: number,
  redirectRiskScore: number
): number {
  let score = 100;

  if (!isSecure) score -= 40;

  score -= domainRiskScore;
  score -= typoRiskScore;
  score -= cookieRiskScore;

  // Redirect risk contributes at 25% of its raw score, capped at 20 pts.
  // This keeps a single harmless redirect from tanking an otherwise clean site,
  // while still meaningfully penalising pages with multiple redirect signals.
  score -= Math.min(Math.round(redirectRiskScore * 0.25), 20);

  return Math.max(score, 0);
}