import { motion } from 'framer-motion';

export default function ConfidenceMeter({ confidence = 0, isAttack = false }) {
  const pct = Math.min(100, Math.max(0, confidence * 100));
  const color = isAttack
    ? 'from-rose-500 to-orange-500'
    : 'from-cyan-500 to-emerald-500';

  return (
    <div className="glass-panel-hover p-5">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-500">AI Confidence Meter</p>
      <div className="mt-4 flex items-end justify-between">
        <span className="font-display text-4xl font-bold text-slate-100">{pct.toFixed(1)}%</span>
        <span className={`text-xs font-semibold ${isAttack ? 'text-rose-400' : 'text-emerald-400'}`}>
          {isAttack ? 'MALICIOUS' : 'BENIGN'}
        </span>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800/80 ring-1 ring-white/5">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 60 }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-slate-600">
        <span>0%</span>
        <span>Model: Random Forest</span>
        <span>100%</span>
      </div>
    </div>
  );
}
