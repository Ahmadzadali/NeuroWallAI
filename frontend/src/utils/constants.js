export const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Command Center', icon: 'LayoutDashboard' },
  { id: 'detection', label: 'AI Detection', icon: 'Brain' },
  { id: 'threats', label: 'Threat Intel', icon: 'ShieldAlert' },
  { id: 'logs', label: 'Event Logs', icon: 'ScrollText' },
  { id: 'network', label: 'Network Map', icon: 'Globe' },
];

export const THREAT_COLORS = {
  low: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40' },
  medium: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40' },
  high: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/40' },
  critical: { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/40' },
};

export const ATTACK_TYPES = [
  'DoS',
  'Exploits',
  'Generic',
  'Fuzzers',
  'Reconnaissance',
  'Analysis',
  'Backdoor',
  'Shellcode',
  'Worms',
];

export const PROTO_OPTIONS = ['tcp', 'udp', 'arp', 'icmp'];
export const SERVICE_OPTIONS = ['-', 'http', 'ftp', 'dns', 'ssh', 'smtp', 'ssl'];
export const STATE_OPTIONS = ['INT', 'FIN', 'REQ', 'ACC', 'CON', 'RST', 'CLO'];
