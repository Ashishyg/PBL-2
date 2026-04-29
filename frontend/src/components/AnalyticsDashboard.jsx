import { useState, useEffect } from 'react';
import { premiumAPI } from '../api/client';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await premiumAPI.getAnalytics();
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (isLoading) return <div className="fade-in-up" style={{ color: '#94a3b8' }}>Loading analytics...</div>;
  if (!data) return <div className="fade-in-up" style={{ color: '#ef4444' }}>Failed to load analytics.</div>;

  const pieData = Object.entries(data.category_distribution).map(([name, value]) => ({ name, value }));

  return (
    <div className="fade-in-up">
      <div className="section-title"><TrendingUp size={18}/> Advanced Analytics</div>
      <p className="section-subtitle">Premium dashboard summarizing all your lead intelligence data.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="insight-card">
          <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Leads Analyzed</h4>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{data.total_leads}</div>
        </div>
        <div className="insight-card">
          <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>High Value Leads</h4>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--signal-high)' }}>{data.category_distribution['High Value Lead'] || 0}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        {/* Pie Chart */}
        <div className="insight-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>Lead Categories</h4>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          {pieData.map((entry, index) => (
             <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
               <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: COLORS[index % COLORS.length] }} />
               {entry.name}
             </div>
          ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="insight-card">
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>Top Scores (Recent)</h4>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.top_scores} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" domain={[0, 100]} stroke="var(--border-subtle)" tick={{ fill: 'var(--text-secondary)' }} />
                <YAxis dataKey="company" type="category" stroke="var(--border-subtle)" tick={{ fill: 'var(--text-secondary)' }} width={80} />
                <Tooltip cursor={{ fill: 'var(--bg-tertiary)' }} contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }} />
                <Bar dataKey="score" fill="#8884d8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
