/**
 * Keep UI consistent: Normal traffic is never BLOCKED; attacks never show type Normal.
 */
export function normalizePrediction(result) {
  if (!result) return null;

  const isAttack = Boolean(result.is_attack);
  let attackType = result.attack_type || 'Normal';

  if (!isAttack) {
    attackType = 'Normal';
  } else if (attackType === 'Normal') {
    attackType = 'Generic';
  }

  const threatLevel = isAttack ? result.threat_level || 'medium' : 'low';
  const severity = isAttack ? result.severity || threatLevel : 'info';

  return {
    isAttack,
    attackType,
    status: isAttack ? 'BLOCKED' : 'ALLOWED',
    threatLevel,
    severity,
    confidence: result.confidence ?? 0,
    label: result.label,
    model: result.model,
    riskLevel: isAttack ? result.risk_level || threatLevel : 'low',
  };
}

export function logEntryFromPrediction(event, result) {
  const n = normalizePrediction(result);
  if (!n) return null;

  return {
    id: event.id,
    timestamp: event.timestamp,
    srcIp: event.src_ip,
    dstIp: event.dst_ip,
    proto: event.proto,
    service: event.service,
    status: n.status,
    threat: n.threatLevel,
    confidence: n.confidence,
    type: n.attackType,
    isAttack: n.isAttack,
  };
}
