import { Activity, Cpu, Database, Server } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SystemHealth({ health, meta }) {
  const items = [
    {
      label: 'API Gateway',
      value: health?.status === 'ok' ? 'Operational' : 'Degraded',
      icon: Server,
      ok: health?.status === 'ok',
    },
    {
      label: 'ML Model',
      value: health?.model_loaded ? 'Loaded' : 'Unavailable',
      icon: Cpu,
      ok: health?.model_loaded,
    },
    {
      label: 'Features',
      value: meta?.n_features ? `${meta.n_features} dims` : '—',
      icon: Database,
      ok: !!meta?.n_features,
    },
    {
      label: 'Inference',
      value: 'Active',
      icon: Activity,
      ok: health?.model_loaded,
    },
  ];

  return (
    <div className="glass-panel-hover p-5">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-500 mb-4">
        System Health
      </p>
      <div className="grid grid-cols-2 gap-3">
        {items.map((item) => (
          <motion.div
            key={item.label}
            whileHover={{ scale: 1.02 }}
            className={`rounded-lg border p-3 ${
              item.ok ? 'border-emerald-500/25 bg-emerald-500/5' : 'border-rose-500/25 bg-rose-500/5'
            }`}
          >
            <div className="flex items-center gap-2">
              <item.icon className={`h-4 w-4 ${item.ok ? 'text-emerald-400' : 'text-rose-400'}`} />
              <span className="text-[10px] uppercase text-slate-500">{item.label}</span>
            </div>
            <p className={`mt-1 text-sm font-semibold ${item.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
              {item.value}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
