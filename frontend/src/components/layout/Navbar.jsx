import { motion } from 'framer-motion';
import { Bell, Radio, Search, Wifi } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

export default function Navbar({ health, threatLevel, scanning }) {
  const online = health?.status === 'ok';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-cyber-border bg-cyber-panel/80 px-6 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 rounded-lg border border-cyber-border bg-black/30 px-3 py-1.5">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="search"
            placeholder="Search flows, IPs, alerts..."
            className="w-64 bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none"
          />
        </div>
        <motion.div
          animate={scanning ? { opacity: [0.5, 1, 0.5] } : { opacity: 1 }}
          transition={{ repeat: scanning ? Infinity : 0, duration: 1 }}
          className="flex items-center gap-2 text-xs text-cyan-400"
        >
          <Radio className="h-3.5 w-3.5" />
          {scanning ? 'AI SCANNING...' : 'LIVE MONITORING'}
        </motion.div>
      </div>

      <div className="flex items-center gap-4">
        <StatusBadge level={threatLevel} label={`Threat: ${threatLevel}`} pulse={threatLevel === 'critical'} />
        <div className="flex items-center gap-2 text-xs">
          <Wifi className={`h-4 w-4 ${online ? 'text-emerald-400' : 'text-rose-400'}`} />
          <span className={online ? 'text-emerald-400' : 'text-rose-400'}>
            API {online ? 'Online' : 'Offline'}
          </span>
        </div>
        <button
          type="button"
          className="relative rounded-lg border border-cyber-border p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
        </button>
        <div className="flex items-center gap-2 rounded-lg border border-cyber-border px-3 py-1.5">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center text-xs font-bold">
            SA
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-medium text-slate-200">Security Analyst</p>
            <p className="text-[10px] text-slate-500">SOC Tier-2</p>
          </div>
        </div>
      </div>
    </header>
  );
}
