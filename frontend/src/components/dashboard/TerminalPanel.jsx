import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const BOOT_LINES = [
  '[NeuroWallAI] Initializing NIDS kernel modules...',
  '[AI] Loading Random Forest classifier v1.0...',
  '[NET] Binding tap0 -> 10.0.0.0/8 monitoring zone',
  '[IDS] Signature database synced (UNSW-NB15)',
  '[SOC] Analyst session authenticated — Tier 2',
  '[LIVE] Streaming flow telemetry on port 8000',
];

export default function TerminalPanel({ scanning }) {
  const [lines, setLines] = useState(BOOT_LINES);
  const bottomRef = useRef(null);

  useEffect(() => {
    const extras = [
      () => `[SCAN] ${scanning ? 'Running inference on flow batch...' : 'Idle — awaiting next flow'}`,
      () => `[ML] Feature vector dim=42 | scaler=StandardScaler`,
      () => `[ALERT] Heuristic correlation engine active`,
      () => `[OK] Telemetry sync ${new Date().toISOString().slice(11, 19)} UTC`,
    ];
    const id = setInterval(() => {
      const fn = extras[Math.floor(Math.random() * extras.length)];
      setLines((prev) => [...prev.slice(-14), fn()]);
    }, 4000);
    return () => clearInterval(id);
  }, [scanning]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  return (
    <div className="glass-panel overflow-hidden font-mono text-xs">
      <div className="flex items-center gap-2 border-b border-cyber-border bg-black/40 px-4 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        <span className="ml-2 text-slate-500">neurowall@soc-noc — bash</span>
      </div>
      <div className="relative h-40 overflow-y-auto bg-black/50 p-4 text-emerald-400/90">
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent animate-scan opacity-30" />
        {lines.map((line, i) => (
          <motion.div
            key={`${i}-${line.slice(0, 20)}`}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            className="leading-relaxed"
          >
            <span className="text-cyan-600/80">{'>'}</span> {line}
          </motion.div>
        ))}
        <span className="inline-block w-2 h-4 bg-emerald-400/80 animate-pulse ml-1" />
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
