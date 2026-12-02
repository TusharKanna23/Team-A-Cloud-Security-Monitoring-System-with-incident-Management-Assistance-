// Mock users and teams. Replace with fetch() calls to your backend API later.
export const ROLES = ['Admin', 'Security Analyst', 'Incident Responder', 'Viewer'];
const ago = (m) => new Date(Date.now() - m * 60000);

export const initialTeams = [
  { id: 'T-1', name: 'Security Operations', lead: 'U-1', description: 'Monitors alerts around the clock.' },
  { id: 'T-2', name: 'Incident Response', lead: 'U-3', description: 'Contains and resolves incidents.' },
  { id: 'T-3', name: 'Cloud Platform', lead: '', description: 'Owns cloud accounts and infrastructure.' },
];

export const initialUsers = [
  { id: 'U-1', name: 'Priya Nair', email: 'priya.nair@skyshield.example', role: 'Admin', status: 'Active', teamId: 'T-1', lastActive: ago(5) },
  { id: 'U-2', name: 'Arjun Kumar', email: 'arjun.kumar@skyshield.example', role: 'Security Analyst', status: 'Active', teamId: 'T-1', lastActive: ago(42) },
  { id: 'U-3', name: 'Meera Sharma', email: 'meera.sharma@skyshield.example', role: 'Incident Responder', status: 'Active', teamId: 'T-2', lastActive: ago(190) },
  { id: 'U-4', name: 'Rahul Verma', email: 'rahul.verma@skyshield.example', role: 'Security Analyst', status: 'Inactive', teamId: 'T-3', lastActive: ago(9000) },
  { id: 'U-5', name: 'Divya Menon', email: 'divya.menon@skyshield.example', role: 'Viewer', status: 'Active', teamId: '', lastActive: null },
];
