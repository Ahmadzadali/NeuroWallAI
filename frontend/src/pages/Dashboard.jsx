import { motion } from 'framer-motion';
import { Activity, ShieldAlert, ShieldCheck, Wifi } from 'lucide-react';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import AttackMap from '../components/dashboard/AttackMap';
import AttackPieChart from '../components/dashboard/AttackPieChart';
import ConfidenceMeter from '../components/dashboard/ConfidenceMeter';
import IPTrackingPanel from '../components/dashboard/IPTrackingPanel';
import LogTable from '../components/dashboard/LogTable';
import ModelComparisonTable from '../components/dashboard/ModelComparisonTable';
import PredictionPanel from '../components/dashboard/PredictionPanel';
import StatCard from '../components/dashboard/StatCard';
import SystemHealth from '../components/dashboard/SystemHealth';
import TerminalPanel from '../components/dashboard/TerminalPanel';
import ThreatCard from '../components/dashboard/ThreatCard';
import TrafficChart from '../components/dashboard/TrafficChart';
import Navbar from '../components/layout/Navbar';
import { CardSkeleton } from '../components/ui/Skeleton';
import { useAlertSound } from '../hooks/useAlertSound';
import { useDashboardSimulation } from '../hooks/useDashboardSimulation';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { useToast } from '../hooks/useToast';

export default function Dashboard({ section, sidebarCollapsed }) {
  const { addToast } = useToast();
  const { playAttackAlert } = useAlertSound();
  const { health, meta } = useHealthCheck();
  const apiEnabled = health?.status === 'ok' && health?.model_loaded;

  const sim = useDashboardSimulation({
    onToast: addToast,
    onAttack: playAttackAlert,
    apiEnabled,
  });

  const showDetection = section === 'detection' || section === 'dashboard';
  const showDashboard = section === 'dashboard' || section === 'threats' || section === 'logs' || section === 'network';

  return (
    <div className="min-h-screen">
      <Navbar
        health={health}
        threatLevel={sim.stats.threatLevel}
        scanning={sim.scanning}
      />

      <main
        className={`p-4 md:p-6 transition-all ${sidebarCollapsed ? 'ml-[72px]' : 'ml-[260px]'}`}
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-100">
            Security Operations Center
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            NeuroWallAI · Network Intrusion Detection · Real-time telemetry
          </p>
        </motion.div>

        {showDetection && (
          <div className="mb-6">
            <PredictionPanel onToast={addToast} onAttack={playAttackAlert} />
          </div>
        )}

        {showDashboard && sim.initialLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        )}

        {showDashboard && (
          <>
            <div className="mb-4">
              <ModelComparisonTable />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
              <div className="lg:col-span-4">
                <ThreatCard liveStatus={sim.liveStatus} threatLevel={sim.stats.threatLevel} />
              </div>
              <div className="lg:col-span-4">
                <ConfidenceMeter
                  confidence={sim.liveStatus.confidence}
                  isAttack={sim.liveStatus.isAttack}
                />
              </div>
              <div className="lg:col-span-4">
                <SystemHealth health={health} meta={meta} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
              <StatCard
                title="Total Requests"
                value={sim.stats.totalRequests}
                icon={Wifi}
                accent="cyan"
                subtext="Live counter"
              />
              <StatCard
                title="Attacks Detected"
                value={sim.stats.attacksDetected}
                icon={ShieldAlert}
                accent="rose"
                subtext="ML + heuristics"
              />
              <StatCard
                title="Safe Traffic"
                value={sim.stats.safeTraffic}
                icon={ShieldCheck}
                accent="emerald"
                subtext="Benign flows"
              />
              <StatCard
                title="Live Sessions"
                value={sim.activity.length * 42}
                icon={Activity}
                accent="amber"
                subtext="Active monitors"
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 mb-4">
              <div className="xl:col-span-8">
                <TrafficChart data={sim.timeline} />
              </div>
              <div className="xl:col-span-4">
                <AttackPieChart data={sim.distribution} />
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 mb-4">
              <div className="xl:col-span-4">
                <AttackMap attacks={sim.mapAttacks} />
              </div>
              <div className="xl:col-span-4">
                <IPTrackingPanel logs={sim.logs} />
              </div>
              <div className="xl:col-span-4">
                <ActivityFeed items={sim.activity} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-4">
              <LogTable logs={sim.logs} />
            </div>

            <TerminalPanel scanning={sim.scanning} />
          </>
        )}

        {section === 'detection' && !showDashboard && null}
      </main>
    </div>
  );
}
