import { motion } from 'framer-motion';
import StatusBadge from '../ui/StatusBadge';

export default function LogTable({ logs }) {
  return (
    <div className="glass-panel-hover overflow-hidden">
      <div className="border-b border-cyber-border px-5 py-4">
        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Recent Threat Logs</p>
      </div>
      <div className="overflow-x-auto max-h-[280px]">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-cyber-panel/95 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Dest</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Threat</th>
              <th className="px-4 py-3">Conf.</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, i) => {
              const isNormal = log.type === 'Normal' || log.isAttack === false;
              const status = isNormal ? 'ALLOWED' : 'BLOCKED';
              const threat = isNormal ? 'low' : log.threat;
              return (
              <motion.tr
                key={log.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="border-t border-white/5 hover:bg-cyan-500/5"
              >
                <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-cyan-300/90">{log.srcIp}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{log.dstIp}</td>
                <td className={`px-4 py-2.5 ${isNormal ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {log.type}
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className={
                      status === 'BLOCKED' ? 'text-rose-400 font-semibold' : 'text-emerald-400 font-semibold'
                    }
                  >
                    {status}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <StatusBadge level={threat} />
                </td>
                <td className="px-4 py-2.5 font-mono text-xs">
                  {(log.confidence * 100).toFixed(0)}%
                </td>
              </motion.tr>
            );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
