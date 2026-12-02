export function rel(d) {
  const m = Math.round((Date.now() - d) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  if (m < 1440) return Math.floor(m / 60) + ' h ago';
  return Math.floor(m / 1440) + ' d ago';
}

export function categoryFor(title) {
  if (/MFA|key|Root/i.test(title)) return 'Credential compromise';
  if (/bucket|exfil/i.test(title)) return 'Data exposure';
  if (/mining/i.test(title)) return 'Malware / Crypto-mining';
  return 'Misconfiguration';
}

export function initials(name) {
  return name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}
