const popularDomains = [
  "google.com",
  "amazon.com",
  "paypal.com",
  "microsoft.com",
  "apple.com",
];

export function detectTyposquatting(hostname: string) {
  const findings: string[] = [];

  const suspiciousPatterns = [
    "0", // o
    "1", // l or i
    "3", // e
    "5", // s
  ];

  let riskScore = 0;

  for (const char of suspiciousPatterns) {
    if (hostname.includes(char)) {
      riskScore += 10;
      findings.push(
        `Contains suspicious character substitution: "${char}"`
      );
    }
  }

  const matchesPopularDomain = popularDomains.some((domain) => {
    const baseName = domain.split(".")[0];

    return (
      hostname.includes(baseName.slice(0, 3)) &&
      hostname !== domain
    );
  });

  if (matchesPopularDomain) {
    riskScore += 20;
    findings.push(
      "May be imitating a popular brand domain"
    );
  }

  return {
    riskScore,
    findings,
  };
}