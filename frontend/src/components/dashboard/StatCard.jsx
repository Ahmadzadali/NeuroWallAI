import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

function AnimatedNumber({ value }) {
  const spring = useSpring(0, { stiffness: 80, damping: 20 });
  const display = useTransform(spring, (v) => Math.floor(v).toLocaleString());

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span>{display}</motion.span>;
}

export default function StatCard({ title, value, icon: Icon, accent = 'cyan', subtext }) {
  const accentMap = {
    cyan: 'text-cyan-400 ring-cyan-500/30',
    rose: 'text-rose-400 ring-rose-500/30',
    emerald: 'text-emerald-400 ring-emerald-500/30',
    amber: 'text-amber-400 ring-amber-500/30',
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass-panel-hover p-5"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">{title}</p>
        <div className={`rounded-lg bg-white/5 p-2 ring-1 ${accentMap[accent]}`}>
          <Icon className={`h-5 w-5 ${accentMap[accent].split(' ')[0]}`} />
        </div>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-slate-100">
        <AnimatedNumber value={value} />
      </p>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </motion.div>
  );
}
