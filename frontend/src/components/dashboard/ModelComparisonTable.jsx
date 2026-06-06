import { useEffect, useState } from 'react';
import { getModelComparison } from '../../api/client';
import { Skeleton } from '../ui/Skeleton';

export default function ModelComparisonTable() {
  const [rows, setRows] = useState([]);
  const [best, setBest] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getModelComparison()
      .then((data) => {
        setRows(data.comparison || []);
        setBest(data.best_model || '');
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="glass-panel p-5 space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  }

  if (!rows.length) return null;

  return (
    <div className="glass-panel-hover p-5 overflow-x-auto">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-500 mb-3">
        AI Model Comparison {best && <span className="text-cyan-400">· Best: {best}</span>}
      </p>
      <table className="w-full text-sm">
        <thead className="text-[10px] uppercase text-slate-500">
          <tr>
            <th className="text-left py-2">Model</th>
            <th className="text-right py-2">Accuracy</th>
            <th className="text-right py-2">F1</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.model}
              className={`border-t border-white/5 ${r.model === best ? 'text-cyan-300' : 'text-slate-300'}`}
            >
              <td className="py-2 font-mono">{r.model}{r.model === best ? ' ★' : ''}</td>
              <td className="py-2 text-right">{(r.accuracy * 100).toFixed(2)}%</td>
              <td className="py-2 text-right">{(r.f1_weighted * 100).toFixed(2)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
