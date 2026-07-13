export function analyzeCookies() {
  const cookies = document.cookie
    .split(";")
    .map(cookie => cookie.trim())
    .filter(cookie => cookie.length > 0);

  let riskScore = 0;
  const findings: string[] = [];

  if (cookies.length > 10) {
    riskScore += 10;
    findings.push("Large number of cookies detected");
  }

  if (cookies.length > 20) {
    riskScore += 15;
    findings.push("Very high cookie count");
  }

  return {
    cookieCount: cookies.length,
    riskScore,
    findings,
  };
}