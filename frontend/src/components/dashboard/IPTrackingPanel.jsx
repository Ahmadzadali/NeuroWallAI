import { motion } from 'framer-motion';
import { MapPin, Network } from 'lucide-react';

export default function IPTrackingPanel({ logs }) {
  const tracked = logs.slice(0, 6).map((log) => ({
    ...log,
    geo: ['US', 'RU', 'CN', 'DE', 'IR', 'BR'][Math.floor(Math.random() * 6)],
    hops: Math.floor(Math.random() * 12) + 3,
  }));

  return (
    <div className="glass-panel-hover p-5 h-full min-h-[280px]">
      <div className="flex items-center gap-2 mb-4">
        <Network className="h-4 w-4 text-cyan-400" />
        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
          IP Tracking Panel
        </p>
      </div>
      <div className="space-y-2">
        {tracked.map((row, i) => (
          <motion.div
            key={row.id}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-lg border border-cyber-border bg-black/30 p-3 hover:border-cyan-500/25"
          >
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {row.geo}
              </span>
              <span>{row.hops} hops</span>
            </div>
            <div className="mt-2 flex items-center gap-2 font-mono text-xs">
              <span className="text-cyan-300">{row.srcIp}</span>
              <span className="text-slate-600">→</span>
              <span className="text-slate-400">{row.dstIp}</span>
            </div>
            <div className="mt-1 flex justify-between text-[10px]">
              <span className="text-slate-500">{row.proto?.toUpperCase?.() || row.proto}</span>
              <span
                className={
                  row.type === 'Normal' || row.isAttack === false
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }
              >
                {row.type}
                {row.type === 'Normal' || row.isAttack === false ? ' · ALLOWED' : ' · BLOCKED'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
