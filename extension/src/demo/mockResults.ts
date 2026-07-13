import type { AnalysisResult } from '../types';

const CERT_SECURE = {
  httpsPresent: true,
  hstsPresent: true,
  hstsMaxAge: 31536000,
  hstsIncludeSubDomains: true,
  issuer: null,
  commonName: null,
  validFrom: null,
  validTo: null,
} as const;

const CERT_NONE = {
  httpsPresent: false,
  hstsPresent: false,
  hstsMaxAge: null,
  hstsIncludeSubDomains: false,
  issuer: null,
  commonName: null,
  validFrom: null,
  validTo: null,
} as const;

export const MOCK_SAFE: AnalysisResult = {
  site: { url: 'https://example-safe.com/', hostname: 'example-safe.com', protocol: 'https:' },
  trustScore: 92,
  tier: 'safe',
  isSecure: true,
  domainRiskScore: 0,
  typoRiskScore: 0,
  cookieRiskScore: 0,
  cookieCount: 2,
  domainFindings: [],
  typoFindings: [],
  cookieFindings: [],
  redirectRiskScore: 0,
  redirectFindings: [],
  metaRefreshPresent: false,
  jsRedirectPresent: false,
  crossDomainRedirect: false,
  urlShortenerDetected: false,
  certInfo: CERT_SECURE,
  aiExplanation:
    'CyberLens Analysis: The website uses HTTPS with HSTS enforced. No significant risks were detected. This website appears trustworthy.',
};

export const MOCK_CAUTION: AnalysisResult = {
  site: { url: 'https://example-caution.com/', hostname: 'example-caution.com', protocol: 'https:' },
  trustScore: 72,
  tier: 'caution',
  isSecure: true,
  domainRiskScore: 8,
  typoRiskScore: 0,
  cookieRiskScore: 10,
  cookieCount: 14,
  domainFindings: ['Subdomain depth is unusually high'],
  typoFindings: [],
  cookieFindings: ['High cookie count detected', 'Tracking cookies present'],
  redirectRiskScore: 35,
  redirectFindings: ['JavaScript redirect logic detected'],
  metaRefreshPresent: false,
  jsRedirectPresent: true,
  crossDomainRedirect: false,
  urlShortenerDetected: false,
  certInfo: CERT_SECURE,
  aiExplanation:
    'CyberLens Analysis: The website uses HTTPS. The domain contains characteristics often seen in suspicious websites. The website uses a notable number of cookies for tracking. Automatic redirection behavior was detected and may warrant caution. This website is generally safe but contains a few characteristics that deserve attention.',
};

export const MOCK_RISKY: AnalysisResult = {
  site: { url: 'https://free-download-now.xyz/', hostname: 'free-download-now.xyz', protocol: 'https:' },
  trustScore: 48,
  tier: 'risky',
  isSecure: true,
  domainRiskScore: 18,
  typoRiskScore: 5,
  cookieRiskScore: 8,
  cookieCount: 9,
  domainFindings: ['Uncommon TLD (.xyz)', 'Hyphenated domain pattern', 'Short domain age indicators'],
  typoFindings: ['Domain may be imitating a known brand'],
  cookieFindings: ['Tracking cookies present'],
  redirectRiskScore: 65,
  redirectFindings: [
    'Meta refresh redirect detected',
    'JavaScript redirect logic detected',
    'Suspicious download-page pattern detected',
  ],
  metaRefreshPresent: true,
  jsRedirectPresent: true,
  crossDomainRedirect: false,
  urlShortenerDetected: false,
  certInfo: CERT_SECURE,
  aiExplanation:
    'CyberLens Analysis: The website uses HTTPS. The domain contains characteristics often seen in suspicious websites. The domain may be imitating a well-known brand. Significant redirect or hidden navigation behavior was detected — exercise caution. Several suspicious indicators were detected on this page.',
};

export const MOCK_DANGEROUS: AnalysisResult = {
  site: { url: 'http://login-verify-account.ru/', hostname: 'login-verify-account.ru', protocol: 'http:' },
  trustScore: 18,
  tier: 'dangerous',
  isSecure: false,
  domainRiskScore: 30,
  typoRiskScore: 20,
  cookieRiskScore: 12,
  cookieCount: 18,
  domainFindings: [
    'No HTTPS — connection is unencrypted',
    'Suspicious TLD (.ru) combined with login-themed domain',
    'Hyphenated keyword-stuffed domain',
  ],
  typoFindings: [
    'Domain closely resembles a major financial institution',
    'Possible credential-harvesting pattern',
  ],
  cookieFindings: [
    'Excessive cookie count',
    'Tracking and fingerprinting cookies detected',
  ],
  redirectRiskScore: 80,
  redirectFindings: [
    'Meta refresh redirect detected',
    'JavaScript redirect logic detected',
    'Cross-domain redirect observed',
    'Redirect chain detected (3 hops)',
  ],
  metaRefreshPresent: true,
  jsRedirectPresent: true,
  crossDomainRedirect: true,
  urlShortenerDetected: false,
  certInfo: CERT_NONE,
  aiExplanation:
    'CyberLens Analysis: The website does not use HTTPS, so information sent may be exposed. The domain contains characteristics often seen in suspicious websites. The domain may be imitating a well-known brand. The website uses a notable number of cookies for tracking. Significant redirect or hidden navigation behavior was detected — exercise caution. Do not enter personal or financial information on this website.',
};
