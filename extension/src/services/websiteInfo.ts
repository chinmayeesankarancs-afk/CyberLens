export function getWebsiteInfo() {
  return {
    url: window.location.href,
    protocol: window.location.protocol,
    hostname: window.location.hostname,
  };
}