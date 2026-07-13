export type RiskTier = 'safe' | 'caution' | 'risky' | 'dangerous';

export interface SiteData {
  url: string;
  hostname: string;
  protocol: string;
}

export interface CertInfo {
  httpsPresent: boolean;
  hstsPresent: boolean;
  hstsMaxAge: number | null;
  hstsIncludeSubDomains: boolean;
  issuer: null;
  commonName: null;
  validFrom: null;
  validTo: null;
}

export interface AnalysisResult {
  site: SiteData;
  trustScore: number;
  tier: RiskTier;
  isSecure: boolean;
  domainRiskScore: number;
  typoRiskScore: number;
  cookieRiskScore: number;
  cookieCount: number;
  domainFindings: string[];
  typoFindings: string[];
  cookieFindings: string[];
  redirectRiskScore: number;
  redirectFindings: string[];
  metaRefreshPresent: boolean;
  jsRedirectPresent: boolean;
  crossDomainRedirect: boolean;
  urlShortenerDetected: boolean;
  certInfo: CertInfo;
  aiExplanation: string;
}
