// Only these public paths and coarse labels may be stored with an enquiry.
const pages = ['/', '/services/web-development', '/work/farhan-exports', '/work/chetna-dental-centre'];
const sources = ['Google organic', 'Other organic search', 'Paid search', 'Paid social', 'Other paid', 'Social', 'Email', 'Referral', 'Direct / unavailable', 'Unknown'];
const key = 'citroha.enquiry.visit.v1';
export function safeVisit(value) {
  return {
    landingPage: pages.includes(value?.landingPage) ? value.landingPage : 'Unknown',
    source: sources.includes(value?.source) ? value.source : 'Unknown'
  };
}
function trafficSource(url, referrer) {
  const params = url.searchParams;
  const medium = (params.get('utm_medium') || '').toLowerCase();
  const source = (params.get('utm_source') || '').toLowerCase();
  if (/^(paidsocial|paid[-_ ]social|social[-_ ]paid)$/.test(medium)) return 'Paid social';
  if (/^(cpc|ppc|paidsearch|paid_search)$/.test(medium)) return 'Paid search';
  if (params.has('gclid') || params.has('msclkid') || /^(paid|display|cpm|banner)$/.test(medium)) return 'Other paid';
  if (medium === 'email') return 'Email';
  if (/^(social|social.media|organic.social)$/.test(medium)) return 'Social';
  if (medium === 'organic') return source === 'google' ? 'Google organic' : 'Other organic search';
  if (medium === 'referral') return 'Referral';
  if (!referrer) return 'Direct / unavailable';
  let ref;
  try { ref = new URL(referrer); } catch { return 'Unknown'; }
  const h = ref.hostname.toLowerCase();
  if (h === 'citroha.com' || h === 'www.citroha.com' || h === url.hostname) return 'Unknown';
  if (/^(www\.)?google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(h)) return 'Google organic';
  if (/(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|search\.brave\.com)$/.test(h)) return 'Other organic search';
  if (/(^|\.)(instagram\.com|linkedin\.com|facebook\.com|t\.co|x\.com|youtube\.com|lnkd\.in)$/.test(h)) return 'Social';
  return 'Referral';
}
export function captureVisit(href, referrer, storage) {
  const url = new URL(href);
  try {
    const prior = JSON.parse(storage?.getItem(key) || 'null');
    if (prior && pages.includes(prior.landingPage) && sources.includes(prior.source)) return safeVisit(prior);
  } catch { /* Storage may be blocked. The enquiry must still work. */ }
  const source = trafficSource(url, referrer);
  const landingPage = source === 'Unknown' ? 'Unknown' : url.pathname.replace(/\.html$/, '').replace(/\/$/,'') || '/';
  const visit = safeVisit({landingPage, source});
  try { storage?.setItem(key, JSON.stringify(visit)); } catch { /* No persistent fallback. */ }
  return visit;
}
function browserVisit() {
  let storage;
  try { storage = window.sessionStorage; } catch { /* private browsing */ }
  return captureVisit(window.location.href, document.referrer, storage);
}
export const visit = typeof window === 'undefined' ? null : browserVisit();
