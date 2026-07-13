import { getWebsiteInfo } from './websiteInfo';
import { checkHttps } from './httpchecker';
import { analyzeDomain } from './domainAnalyzer';
import { detectTyposquatting } from './typoDetector';
import { analyzeCookies } from './cookieAnalyzer';
import { analyzeRedirects } from './redirectAnalyzer';
import { analyzeCertificate } from './certAnalyzer';
import { calculateTrustScore } from './trustScore';
import { generateExplanation } from './aiExplainer';
import { getRiskTier } from '../utils/riskTier';
import type { AnalysisResult } from '../types';

export async function runAnalysis(): Promise<AnalysisResult> {
  const site = getWebsiteInfo();
  const isSecure = checkHttps(site.protocol);
  const domain = analyzeDomain(site.hostname);
  const typo = detectTyposquatting(site.hostname);
  const cookies = analyzeCookies();
  const redirects = analyzeRedirects();
  const certInfo = await analyzeCertificate(isSecure);

  const trustScore = calculateTrustScore(
    isSecure,
    domain.score,
    typo.riskScore,
    cookies.riskScore,
    redirects.redirectRiskScore
  );

  return {
    site,
    trustScore,
    tier: getRiskTier(trustScore),
    isSecure,
    domainRiskScore: domain.score,
    typoRiskScore: typo.riskScore,
    cookieRiskScore: cookies.riskScore,
    cookieCount: cookies.cookieCount,
    domainFindings: domain.findings,
    typoFindings: typo.findings,
    cookieFindings: cookies.findings,
    redirectRiskScore: redirects.redirectRiskScore,
    redirectFindings: redirects.redirectFindings,
    metaRefreshPresent: redirects.metaRefreshPresent,
    jsRedirectPresent: redirects.jsRedirectPresent,
    crossDomainRedirect: redirects.crossDomainRedirect,
    urlShortenerDetected: redirects.urlShortenerDetected,
    certInfo,
    aiExplanation: generateExplanation(
      isSecure,
      domain.score,
      typo.riskScore,
      cookies.riskScore,
      redirects.redirectRiskScore,
      redirects.redirectFindings,
      certInfo.hstsPresent
    ),
  };
}
