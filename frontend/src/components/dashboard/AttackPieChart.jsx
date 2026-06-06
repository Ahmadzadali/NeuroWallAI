import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#38bdf8', '#f43f5e', '#a78bfa', '#fbbf24', '#34d399', '#fb7185', '#60a5fa', '#f97316', '#94a3b8'];

export default function AttackPieChart({ data }) {
  return (
    <div className="glass-panel-hover p-5 h-[320px]">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-500 mb-2">
        Attack Distribution
      </p>
      <ResponsiveContainer width="100%" height="88%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="rgba(0,0,0,0.3)" />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: 'rgba(10,15,26,0.95)',
              border: '1px solid rgba(56,189,248,0.2)',
              borderRadius: 8,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
