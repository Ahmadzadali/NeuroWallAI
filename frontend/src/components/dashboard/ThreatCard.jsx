import { motion } from 'framer-motion';
import { AlertOctagon, ShieldCheck } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

export default function ThreatCard({ liveStatus, threatLevel }) {
  const isAttack = Boolean(liveStatus?.isAttack);
  const displayThreat = isAttack ? threatLevel : 'low';
  const confidence = (liveStatus?.confidence ?? 0) * 100;

  return (
    <motion.div
      layout
      className={`glass-panel-hover relative overflow-hidden p-5 ${
        isAttack ? 'border-rose-500/40 shadow-glow-red' : ''
      }`}
      animate={isAttack ? { boxShadow: ['0 0 0px rgba(244,63,94,0)', '0 0 30px rgba(244,63,94,0.4)', '0 0 0px rgba(244,63,94,0)'] } : {}}
      transition={{ repeat: isAttack ? Infinity : 0, duration: 2 }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent pointer-events-none" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Threat Level</p>
          <StatusBadge level={displayThreat} pulse={displayThreat === 'critical' || displayThreat === 'high'} />
        </div>
        {isAttack ? (
          <AlertOctagon className="h-10 w-10 text-rose-400 animate-pulse" />
        ) : (
          <ShieldCheck className="h-10 w-10 text-emerald-400" />
        )}
      </div>
      <div className="relative mt-4">
        <p className="font-display text-2xl font-bold text-slate-100">
          {isAttack ? 'ATTACK DETECTED' : 'ALL CLEAR'}
        </p>
        <p className="mt-1 text-sm text-slate-400">
          {isAttack ? (
            <span className="text-rose-300">{liveStatus?.attack_type || 'Attack'}</span>
          ) : (
            <span className="text-emerald-300">Normal · ALLOWED</span>
          )}{' '}
          · {(confidence || 0).toFixed(1)}% confidence
        </p>
      </div>
    </motion.div>
  );
}
