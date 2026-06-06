import { motion } from 'framer-motion';

export default function AttackMap({ attacks }) {
  return (
    <div className="glass-panel-hover relative h-[320px] overflow-hidden p-5">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-500 mb-2">
        Global Threat Map
      </p>
      <svg viewBox="0 0 100 70" className="w-full h-[85%] opacity-90">
        <defs>
          <radialGradient id="mapGlow">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Simplified world silhouette */}
        <ellipse cx="50" cy="38" rx="42" ry="22" fill="url(#mapGlow)" />
        <path
          d="M12 38 Q25 28 38 32 T55 30 T72 34 T88 38 Q75 48 55 45 T25 42 Z"
          fill="rgba(56,189,248,0.08)"
          stroke="rgba(56,189,248,0.25)"
          strokeWidth="0.3"
        />
        <path
          d="M20 50 Q40 55 60 52 T85 48"
          fill="none"
          stroke="rgba(56,189,248,0.15)"
          strokeWidth="0.2"
        />
        {attacks.map((a) => (
          <g key={a.id}>
            <motion.circle
              cx={a.x}
              cy={a.y}
              r={a.intensity * 1.2}
              fill="rgba(244,63,94,0.6)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0.2, 0.8] }}
              transition={{ repeat: Infinity, duration: 2 + a.intensity * 0.3 }}
            />
            <circle cx={a.x} cy={a.y} r="0.8" fill="#f43f5e" />
          </g>
        ))}
      </svg>
      <div className="absolute bottom-4 left-5 right-5 flex flex-wrap gap-2">
        {attacks.slice(0, 4).map((a) => (
          <span
            key={a.id}
            className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-300"
          >
            {a.name}
          </span>
        ))}
      </div>
    </div>
  );
}
