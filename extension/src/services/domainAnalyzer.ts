export function analyzeDomain(hostname: string) {
  let score = 0;
  const findings: string[] = [];

  // Excessive hyphens
  const hyphenCount = (hostname.match(/-/g) || []).length;

  if (hyphenCount >= 2) {
    score += 15;
    findings.push("Contains excessive hyphens");
  }

  // Numbers inside domain
  if (/\d/.test(hostname)) {
    score += 10;
    findings.push("Contains numbers");
  }

  // Very long domain
  if (hostname.length > 25) {
    score += 10;
    findings.push("Unusually long domain");
  }

  return {
    score,
    findings,
  };
}