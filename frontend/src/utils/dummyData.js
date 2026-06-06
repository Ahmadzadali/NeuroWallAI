import { ATTACK_TYPES } from './constants';

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function generateTimelinePoint(index) {
  const t = new Date();
  t.setSeconds(t.getSeconds() - (30 - index) * 2);
  return {
    time: t.toLocaleTimeString('en-US', { hour12: false, minute: '2-digit', second: '2-digit' }),
    traffic: rand(120, 480),
    attacks: rand(0, 45),
    blocked: rand(0, 30),
  };
}

export function generateTimelineSeries(length = 20) {
  return Array.from({ length }, (_, i) => generateTimelinePoint(i));
}

export function generateAttackDistribution() {
  return ATTACK_TYPES.map((name) => ({
    name,
    value: rand(5, 120),
  })).sort((a, b) => b.value - a.value);
}

export function generateLogEntry(id) {
  const isAttack = Math.random() > 0.55;
  const type = isAttack ? pick(ATTACK_TYPES) : 'Normal';
  return {
    id: id ?? crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    srcIp: `10.${rand(0, 255)}.${rand(0, 255)}.${rand(1, 254)}`,
    dstIp: `192.168.${rand(0, 20)}.${rand(1, 254)}`,
    proto: pick(['tcp', 'udp', 'icmp']),
    service: pick(['http', 'dns', 'ssh', '-']),
    isAttack,
    status: isAttack ? 'BLOCKED' : 'ALLOWED',
    threat: isAttack ? pick(['medium', 'high', 'critical']) : 'low',
    type,
    confidence: isAttack ? rand(72, 99) / 100 : rand(85, 99) / 100,
  };
}

export function generateActivityItem() {
  const events = [
    'SYN flood pattern detected on edge gateway',
    'ML model flagged anomalous packet rate',
    'Geo-block rule triggered for suspicious region',
    'TLS handshake anomaly — possible exploit probe',
    'Baseline traffic within normal parameters',
    'DNS tunneling heuristic score elevated',
    'Internal host scanning behavior correlated',
  ];
  const severity = pick(['info', 'warning', 'critical', 'success']);
  return {
    id: crypto.randomUUID(),
    time: new Date().toLocaleTimeString(),
    message: pick(events),
    severity,
  };
}

export function generateMapAttack() {
  const cities = [
    { name: 'Moscow', x: 58, y: 28 },
    { name: 'Beijing', x: 72, y: 38 },
    { name: 'São Paulo', x: 32, y: 68 },
    { name: 'London', x: 48, y: 30 },
    { name: 'Tehran', x: 55, y: 40 },
    { name: 'Lagos', x: 50, y: 52 },
    { name: 'New York', x: 28, y: 36 },
    { name: 'Singapore', x: 74, y: 55 },
  ];
  const c = pick(cities);
  return { ...c, intensity: rand(1, 5), id: crypto.randomUUID() };
}

/** UNSW-NB15 style flow payloads for /predict */
export function normalFlowPreset() {
  return {
    dur: 0.014,
    proto: 'tcp',
    service: 'http',
    state: 'FIN',
    spkts: 6,
    dpkts: 4,
    sbytes: 534,
    dbytes: 178,
    rate: 2650,
    sttl: 254,
    dttl: 29,
    sload: 577000,
    dload: 120000,
    sloss: 0,
    dloss: 0,
    sinpkt: 12.5,
    dinpkt: 18.2,
    sjit: 0.01,
    djit: 0.02,
    swin: 255,
    stcpb: 0,
    dtcpb: 0,
    dwin: 255,
    tcprtt: 0.05,
    synack: 0.02,
    ackdat: 0.03,
    smean: 89,
    dmean: 44,
    trans_depth: 0,
    response_body_len: 0,
    ct_srv_src: 1,
    ct_state_ttl: 1,
    ct_dst_ltm: 1,
    ct_src_dport_ltm: 1,
    ct_dst_sport_ltm: 1,
    ct_dst_src_ltm: 2,
    is_ftp_login: 0,
    ct_ftp_cmd: 0,
    ct_flw_http_mthd: 0,
    ct_src_ltm: 1,
    ct_srv_dst: 2,
    is_sm_ips_ports: 0,
  };
}

export function attackFlowPreset() {
  return {
    ...normalFlowPreset(),
    dur: 0.00001,
    proto: 'tcp',
    service: '-',
    state: 'INT',
    spkts: 10646,
    dpkts: 0,
    sbytes: 14355770,
    dbytes: 0,
    rate: 1000000,
    sload: 5268000000,
    dload: 0,
    sloss: 500,
    dloss: 0,
    ct_dst_src_ltm: 50,
    ct_srv_src: 100,
  };
}

export function randomFlowPayload() {
  const attack = Math.random() > 0.5;
  const base = attack ? attackFlowPreset() : normalFlowPreset();
  return {
    ...base,
    dur: Math.random() * 2,
    spkts: rand(1, attack ? 8000 : 50),
    rate: rand(100, attack ? 999999 : 50000),
  };
}
