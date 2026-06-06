import { useCallback, useEffect, useState } from 'react';
import { getTrafficLive } from '../api/client';
import {
  generateActivityItem,
  generateAttackDistribution,
  generateLogEntry,
  generateMapAttack,
  generateTimelineSeries,
} from '../utils/dummyData';
import { logEntryFromPrediction, normalizePrediction } from '../utils/normalizePrediction';

const INITIAL_STATS = {
  totalRequests: 12847,
  attacksDetected: 3421,
  safeTraffic: 9426,
  threatLevel: 'medium',
};

export function useDashboardSimulation({ onToast, onAttack, apiEnabled = true }) {
  const [stats, setStats] = useState(INITIAL_STATS);
  const [timeline, setTimeline] = useState(() => generateTimelineSeries(20));
  const [distribution, setDistribution] = useState(() => generateAttackDistribution());
  const [logs, setLogs] = useState(() => Array.from({ length: 8 }, () => generateLogEntry()));
  const [activity, setActivity] = useState(() => Array.from({ length: 6 }, () => generateActivityItem()));
  const [mapAttacks, setMapAttacks] = useState(() => Array.from({ length: 5 }, () => generateMapAttack()));
  const [liveStatus, setLiveStatus] = useState({
    isAttack: false,
    confidence: 0,
    threat_level: 'low',
    attack_type: 'Normal',
    severity: 'info',
  });
  const [scanning, setScanning] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const runLiveScan = useCallback(async () => {
    if (!apiEnabled) return;
    setScanning(true);
    try {
      const event = await getTrafficLive(0.4);
      const result = event.prediction;
      if (!result) return;

      const n = normalizePrediction(result);
      setLiveStatus({
        isAttack: n.isAttack,
        confidence: n.confidence,
        threat_level: n.threatLevel,
        attack_type: n.attackType,
        severity: n.severity,
      });
      setStats((s) => ({
        totalRequests: s.totalRequests + 1,
        attacksDetected: s.attacksDetected + (n.isAttack ? 1 : 0),
        safeTraffic: s.safeTraffic + (n.isAttack ? 0 : 1),
        threatLevel: n.threatLevel,
      }));
      const entry = logEntryFromPrediction(event, result);
      if (entry) setLogs((prev) => [entry, ...prev].slice(0, 12));

      if (n.isAttack) {
        onAttack?.();
        onToast?.(`${n.attackType} — ${(n.confidence * 100).toFixed(1)}% confidence`, 'error');
      }
    } catch {
      /* API offline — dummy tick only */
    } finally {
      setScanning(false);
      setInitialLoading(false);
    }
  }, [apiEnabled, onToast, onAttack]);

  useEffect(() => {
    const tick = () => {
      setTimeline(generateTimelineSeries(20));
      setStats((s) => ({
        ...s,
        totalRequests: s.totalRequests + Math.floor(Math.random() * 8) + 1,
        attacksDetected: s.attacksDetected + (Math.random() > 0.7 ? 1 : 0),
        safeTraffic: s.safeTraffic + (Math.random() > 0.5 ? 1 : 0),
      }));
      if (Math.random() > 0.6) {
        setActivity((prev) => [generateActivityItem(), ...prev].slice(0, 8));
      }
      if (Math.random() > 0.5) {
        setMapAttacks((prev) => [generateMapAttack(), ...prev].slice(0, 8));
      }
      if (Math.random() > 0.85) {
        setDistribution(generateAttackDistribution());
      }
    };

    const id = setInterval(tick, 3500);
    setTimeout(() => setInitialLoading(false), 1200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!apiEnabled) {
      setInitialLoading(false);
      return;
    }
    runLiveScan();
    const id = setInterval(runLiveScan, 8000);
    return () => clearInterval(id);
  }, [apiEnabled, runLiveScan]);

  return {
    stats,
    timeline,
    distribution,
    logs,
    activity,
    mapAttacks,
    liveStatus,
    scanning,
    initialLoading,
    runLiveScan,
  };
}
