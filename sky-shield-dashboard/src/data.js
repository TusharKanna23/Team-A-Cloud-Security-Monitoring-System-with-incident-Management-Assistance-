// Mock data. Replace with fetch() calls to your backend API later.
export const ago = (m) => new Date(Date.now() - m * 60000);

export const STATUSES = ['Open', 'Investigating', 'Contained', 'Resolved'];
export const SEVS = ['Critical', 'High', 'Medium', 'Low'];
export const CATEGORIES = ['Credential compromise', 'Data exposure', 'Misconfiguration', 'Malware / Crypto-mining', 'Network attack'];
export const ASSIGNEES = ['Unassigned', 'Priya Nair', 'Arjun Kumar', 'Meera Sharma'];

export const initialAlerts = [
  { id: 'AL-1042', sev: 'Critical', title: 'Root account login without MFA', resource: 'aws-prod-root', provider: 'AWS', time: ago(6) },
  { id: 'AL-1041', sev: 'High', title: 'Public S3 bucket detected', resource: 's3://customer-exports', provider: 'AWS', time: ago(22) },
  { id: 'AL-1040', sev: 'High', title: 'Unusual outbound traffic (data exfiltration pattern)', resource: 'vm-web-03', provider: 'Azure', time: ago(41) },
  { id: 'AL-1039', sev: 'Medium', title: 'Security group allows 0.0.0.0/0 on port 22', resource: 'sg-0a91c2', provider: 'AWS', time: ago(75) },
  { id: 'AL-1038', sev: 'Medium', title: 'Service account key older than 90 days', resource: 'svc-deploy@proj', provider: 'GCP', time: ago(130) },
  { id: 'AL-1037', sev: 'Low', title: 'Storage account without soft delete', resource: 'stproddata01', provider: 'Azure', time: ago(190) },
  { id: 'AL-1036', sev: 'Critical', title: 'Crypto-mining process detected on instance', resource: 'i-0f3b77aa', provider: 'AWS', time: ago(240) },
  { id: 'AL-1035', sev: 'Low', title: 'CloudTrail log validation disabled', resource: 'trail-main', provider: 'AWS', time: ago(300) },
];

export const initialIncidents = [
  { id: 'INC-301', title: 'Possible root credential compromise', sev: 'Critical', status: 'Investigating', assignee: 'Priya Nair', category: 'Credential compromise',
    desc: 'Root login observed from unfamiliar IP without MFA.', opened: ago(8),
    timeline: [{ t: ago(8), text: 'Incident created from alert AL-1042' }, { t: ago(5), text: 'Assigned to Priya Nair' }] },
  { id: 'INC-300', title: 'Customer export bucket publicly readable', sev: 'High', status: 'Contained', assignee: 'Arjun Kumar', category: 'Data exposure',
    desc: 'S3 bucket ACL granted public read.', opened: ago(180),
    timeline: [{ t: ago(180), text: 'Incident created' }, { t: ago(120), text: 'Public access blocked' }] },
  { id: 'INC-299', title: 'Crypto-mining on production instance', sev: 'Critical', status: 'Open', assignee: 'Unassigned', category: 'Malware / Crypto-mining',
    desc: 'High CPU and mining pool connections.', opened: ago(235),
    timeline: [{ t: ago(235), text: 'Incident created from alert AL-1036' }] },
  { id: 'INC-297', title: 'Open SSH on bastion security group', sev: 'Medium', status: 'Resolved', assignee: 'Meera Sharma', category: 'Misconfiguration',
    desc: 'Restricted to corporate VPN range.', opened: ago(1500),
    timeline: [{ t: ago(1500), text: 'Incident created' }, { t: ago(1400), text: 'Rule updated - resolved' }] },
];

export const assets = [
  { provider: 'AWS', accounts: 4, resources: 1284, misconfig: 17, compliance: 91, regions: 6 },
  { provider: 'Azure', accounts: 2, resources: 642, misconfig: 9, compliance: 94, regions: 3 },
  { provider: 'GCP', accounts: 2, resources: 388, misconfig: 6, compliance: 96, regions: 2 },
];

export const playbooks = {
  'Credential compromise': ['Disable or rotate the affected credentials immediately', 'Enforce MFA and revoke active sessions/tokens', 'Review audit logs (CloudTrail / Activity Log) for actions taken', 'Check for new IAM users, roles or access keys', 'Notify the security lead and document findings'],
  'Data exposure': ['Block public access on the resource', 'Identify what data was exposed and for how long', 'Review access logs for external reads', 'Assess regulatory notification requirements', 'Add a preventive policy (e.g. account-level public access block)'],
  'Misconfiguration': ['Confirm the change owner and intent', 'Apply least-privilege / restrict the rule', 'Verify no malicious access occurred', 'Add the check to IaC policy scanning', 'Close with evidence of the fix'],
  'Malware / Crypto-mining': ['Isolate the instance (quarantine security group)', 'Snapshot disk and memory for forensics', 'Terminate malicious processes and rotate instance credentials', 'Identify the initial access vector', 'Rebuild from a trusted image'],
  'Network attack': ['Identify source IPs and targeted resources', 'Apply WAF / NACL blocks', 'Enable rate limiting and DDoS protection', 'Check for follow-on intrusion', 'Document indicators of compromise'],
};

// Used by the live-alert simulation
export const sampleAlerts = [
  ['High', 'Impossible travel sign-in detected', 'user: finance-admin', 'Azure'],
  ['Medium', 'IAM policy with wildcard permissions created', 'role/dev-temp', 'AWS'],
  ['Low', 'Unencrypted disk attached to VM', 'disk-qa-07', 'GCP'],
  ['Critical', 'Multiple failed logins followed by success', 'bastion-01', 'AWS'],
];
