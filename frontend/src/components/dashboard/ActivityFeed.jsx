import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

const severityStyle = {
  info: { icon: Info, color: 'text-cyan-400 border-cyan-500/20' },
  warning: { icon: AlertTriangle, color: 'text-amber-400 border-amber-500/20' },
  critical: { icon: AlertTriangle, color: 'text-rose-400 border-rose-500/20' },
  success: { icon: CheckCircle, color: 'text-emerald-400 border-emerald-500/20' },
};

export default function ActivityFeed({ items }) {
  return (
    <div className="glass-panel-hover p-5 h-full min-h-[280px] flex flex-col">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-500 mb-4">
        Real-Time Activity Feed
      </p>
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const s = severityStyle[item.severity] || severityStyle.info;
            const Icon = s.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0 }}
                className={`flex gap-3 rounded-lg border bg-black/20 px-3 py-2.5 ${s.color}`}
              >
                <Icon className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-300 leading-relaxed">{item.message}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-600">{item.time}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
