import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function TrafficChart({ data }) {
  return (
    <div className="glass-panel-hover p-5 h-[320px]">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-500 mb-4">
        Detection Timeline
      </p>
      <ResponsiveContainer width="100%" height="90%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="trafficGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="attackGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.08)" />
          <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: 'rgba(10,15,26,0.95)',
              border: '1px solid rgba(56,189,248,0.2)',
              borderRadius: 8,
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="traffic"
            stroke="#38bdf8"
            fill="url(#trafficGrad)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="attacks"
            stroke="#f43f5e"
            fill="url(#attackGrad)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
