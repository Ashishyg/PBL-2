import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];
const MAX_VALUES = { hiring: 25, growth: 25, funding: 20, position: 15, opportunity: 15 };
const LABELS = {
  hiring: 'Hiring Signals',
  growth: 'Growth Indicators',
  funding: 'Funding Activity',
  position: 'Market Position',
  opportunity: 'Sales Opportunity',
};

export default function BreakdownChart({ breakdown }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, [breakdown]);

  if (!breakdown) return null;

  const data = Object.entries(breakdown).map(([key, value], i) => ({
    name: LABELS[key] || key,
    value: value,
    max: MAX_VALUES[key] || 25,
    fill: COLORS[i],
  }));

  const total = data.reduce((sum, item) => sum + item.value, 0);
  const maxTotal = data.reduce((sum, item) => sum + item.max, 0);
  const percentage = Math.round((total / maxTotal) * 100);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'stretch' }}>
      {/* Bar Chart */}
      <div className="insight-card" style={{ minHeight: '450px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', padding: '2rem' }}>
        <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 700, marginBottom: '2rem', textAlign: 'center' }}>
          Score Components
        </h4>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '350px' }}>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 15, right: 40, left: 140, bottom: 15 }}
            >
              <XAxis type="number" domain={[0, 25]} stroke="var(--border-subtle)" tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontWeight: 500 }} />
              <YAxis dataKey="name" type="category" stroke="var(--border-subtle)" tick={{ fill: 'var(--text-secondary)', fontSize: 13, fontWeight: 500 }} width={130} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem'
                }}
                formatter={(value, name, props) => [`${value}/${props.payload.max}`, 'Score']}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} isAnimationActive={animated} barSize={32}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Overall Fit */}
        <div className="insight-card" style={{ minHeight: '175px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '1rem' }}>
            Overall Fit
          </p>
          <div style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--accent-primary)', marginBottom: '0.8rem' }}>
            {percentage}%
          </div>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
            {total} of {maxTotal} max points
          </p>
        </div>

        {/* Breakdown Legend */}
        <div className="insight-card" style={{ minHeight: '185px', display: 'flex', flexDirection: 'column' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '1.2rem' }}>
            Breakdown
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {data.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.8rem', borderBottom: i < data.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flex: 1 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '2px', background: item.fill, flexShrink: 0 }} />
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>{item.name}</span>
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: item.fill, minWidth: '50px', textAlign: 'right' }}>
                  {item.value}/{item.max}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
