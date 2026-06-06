import { motion } from 'framer-motion';
import {
  Brain,
  Globe,
  LayoutDashboard,
  ScrollText,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { NAV_ITEMS } from '../../utils/constants';

const iconMap = {
  LayoutDashboard,
  Brain,
  ShieldAlert,
  ScrollText,
  Globe,
};

export default function Sidebar({ active, onNavigate, collapsed, onToggle }) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-cyber-border bg-cyber-panel/95 backdrop-blur-xl"
    >
      <div className="flex h-16 items-center gap-3 border-b border-cyber-border px-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 ring-1 ring-cyan-500/30">
          <Shield className="h-6 w-6 text-cyan-400" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="font-display text-sm font-bold tracking-widest text-cyan-400 neon-text-blue">
              NEUROWALL
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">AI NIDS Platform</p>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-all ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 shadow-glow'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r bg-cyan-400"
                />
              )}
              <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-cyan-400' : ''}`} />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onToggle}
        className="m-3 rounded-lg border border-cyber-border py-2 text-xs text-slate-500 hover:border-cyan-500/30 hover:text-cyan-400"
      >
        {collapsed ? '»' : '« Collapse'}
      </button>
    </motion.aside>
  );
}
