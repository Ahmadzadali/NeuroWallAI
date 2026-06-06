import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Brain, Loader2, ShieldAlert, Zap } from 'lucide-react';
import { predictFlow } from '../../api/client';
import { attackFlowPreset, normalFlowPreset } from '../../utils/dummyData';
import { PROTO_OPTIONS, SERVICE_OPTIONS, STATE_OPTIONS } from '../../utils/constants';
import { normalizePrediction } from '../../utils/normalizePrediction';
import StatusBadge from '../ui/StatusBadge';

const defaultForm = normalFlowPreset();

const fields = [
  { key: 'dur', label: 'Duration', type: 'number', step: 'any' },
  { key: 'proto', label: 'Protocol', type: 'select', options: PROTO_OPTIONS },
  { key: 'service', label: 'Service', type: 'select', options: SERVICE_OPTIONS },
  { key: 'state', label: 'State', type: 'select', options: STATE_OPTIONS },
  { key: 'spkts', label: 'Source Pkts', type: 'number' },
  { key: 'dpkts', label: 'Dest Pkts', type: 'number' },
  { key: 'sbytes', label: 'Source Bytes', type: 'number' },
  { key: 'dbytes', label: 'Dest Bytes', type: 'number' },
  { key: 'rate', label: 'Rate', type: 'number', step: 'any' },
  { key: 'sload', label: 'Source Load', type: 'number', step: 'any' },
  { key: 'dload', label: 'Dest Load', type: 'number', step: 'any' },
];

export default function PredictionPanel({ onToast, onAttack }) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const update = (key, value) => {
    setForm((f) => ({
      ...f,
      [key]: ['proto', 'service', 'state'].includes(key) ? value : Number(value) || 0,
    }));
  };

  const runPredict = async () => {
    setLoading(true);
    setError(null);
    try {
      const raw = await predictFlow(form);
      const data = { ...raw, ...normalizePrediction(raw) };
      setResult(data);
      if (data.isAttack) {
        onAttack?.();
        onToast?.(
          `${data.attackType} — ${(data.confidence * 100).toFixed(1)}% confidence`,
          'error',
        );
      } else {
        onToast?.('Traffic classified as benign — ALLOWED', 'success');
      }
    } catch (e) {
      const msg = e.response?.data?.detail || e.message || 'API request failed';
      setError(msg);
      onToast?.(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel-hover p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="rounded-lg bg-violet-500/10 p-2 ring-1 ring-violet-500/30">
          <Brain className="h-6 w-6 text-violet-400" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-slate-100">AI Detection Panel</h2>
          <p className="text-xs text-slate-500">POST /predict — UNSW-NB15 flow features</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          onClick={() => setForm(normalFlowPreset())}
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/20"
        >
          Load Normal Sample
        </button>
        <button
          type="button"
          onClick={() => setForm(attackFlowPreset())}
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
        >
          Load Attack Sample
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
        {fields.map(({ key, label, type, options, step }) => (
          <label key={key} className="block">
            <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
            {type === 'select' ? (
              <select
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
                className="mt-1 w-full rounded-lg border border-cyber-border bg-black/40 px-2 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500/50"
              >
                {options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                step={step}
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
                className="mt-1 w-full rounded-lg border border-cyber-border bg-black/40 px-2 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500/50"
              />
            )}
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={runPredict}
        disabled={loading}
        className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-glow hover:from-cyan-500 hover:to-blue-600 disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Zap className="h-5 w-5" />}
        Run AI Detection
      </button>

      {error && (
        <p className="mt-4 text-sm text-rose-400 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2">
          {typeof error === 'string' ? error : JSON.stringify(error)}
        </p>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-6 grid gap-4 md:grid-cols-3 ${
              result.isAttack ? 'animate-pulse-slow' : ''
            }`}
          >
            <motion.div
              className={`rounded-xl border p-4 ${
                result.isAttack
                  ? 'border-rose-500/50 bg-rose-500/10 shadow-glow-red'
                  : 'border-emerald-500/40 bg-emerald-500/10'
              }`}
              animate={
                result.isAttack
                  ? { boxShadow: ['0 0 0px transparent', '0 0 24px rgba(244,63,94,0.5)', '0 0 0px transparent'] }
                  : {}
              }
              transition={{ repeat: result.isAttack ? Infinity : 0, duration: 1.5 }}
            >
              <p className="text-xs text-slate-500 uppercase">Status</p>
              <div className="mt-2 flex items-center gap-2">
                {result.isAttack ? (
                  <ShieldAlert className="h-8 w-8 text-rose-400" />
                ) : null}
                <p className={`font-display text-xl font-bold ${result.isAttack ? 'text-rose-300 neon-text-red' : 'text-emerald-300'}`}>
                  {result.isAttack ? 'ATTACK' : 'SAFE'}
                </p>
              </div>
              <p className={`mt-1 text-xs font-semibold ${result.isAttack ? 'text-rose-400' : 'text-emerald-400'}`}>
                {result.status}
              </p>
            </motion.div>
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4">
              <p className="text-xs text-slate-500 uppercase">Confidence</p>
              <p className="mt-2 font-display text-3xl font-bold text-cyan-300">
                {(result.confidence * 100).toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-cyber-border bg-black/30 p-4">
              <p className="text-xs text-slate-500 uppercase mb-2">Threat / Risk</p>
              <StatusBadge level={result.threatLevel} pulse={result.isAttack} />
              <p className="mt-2 text-xs text-slate-400">
                Type:{' '}
                <span className={result.isAttack ? 'text-rose-300' : 'text-emerald-300'}>
                  {result.attackType}
                </span>
              </p>
              <p className="text-xs text-slate-500">Severity: {result.severity} · Model: {result.model}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
