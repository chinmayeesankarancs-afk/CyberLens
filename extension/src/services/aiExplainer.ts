export function generateExplanation(
  isSecure: boolean,
  domainRisk: number,
  typoRisk: number,
  cookieRisk: number,
  redirectRisk: number,
  redirectFindings: string[],
  hstsPresent: boolean
) {
  const messages: string[] = [];

  if (isSecure) {
    if (hstsPresent) {
      messages.push('The website uses HTTPS with HTTP Strict Transport Security (HSTS) enforced, meaning the connection is encrypted and the browser is instructed to always use HTTPS.');
    } else {
      messages.push('The website uses HTTPS, meaning the connection is encrypted.');
    }
  } else {
    messages.push('The website does not use HTTPS, so information sent may be exposed.');
  }

  if (domainRisk > 0) {
    messages.push('The domain contains characteristics often seen in suspicious websites.');
  }

  if (typoRisk > 0) {
    messages.push('The domain may be imitating a well-known brand.');
  }

  if (cookieRisk > 0) {
    messages.push('The website uses a notable number of cookies for tracking.');
  }

  if (redirectRisk > 50) {
    messages.push('Significant redirect or hidden navigation behavior was detected — exercise caution.');
  } else if (redirectRisk > 20) {
    messages.push('Automatic redirection behavior was detected and may warrant caution.');
  } else if (redirectFindings.length > 0) {
    messages.push('Minor redirect signals were detected but appear low risk.');
  }

  if (domainRisk === 0 && typoRisk === 0 && cookieRisk === 0 && redirectRisk === 0 && isSecure) {
    messages.push('No significant risks were detected.');
  }

  return `CyberLens Analysis: ${messages.join(' ')}`;
}