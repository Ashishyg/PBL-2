import { useState, useEffect } from 'react';
import { premiumAPI, leadAPI } from '../api/client';
import { Bell, Search, Circle, RefreshCw, X } from 'lucide-react';

export default function TrackedLeads({ onAnalyze }) {
  const [tracked, setTracked] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTracked();
  }, []);

  async function loadTracked() {
    try {
      const res = await premiumAPI.getTracked();
      setTracked(res.data.tracked_companies || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUntrack(company) {
    try {
      await premiumAPI.untrack(company);
      loadTracked();
    } catch (err) {
      console.error(err);
    }
  }

  if (isLoading) return <div className="fade-in-up" style={{ color: '#94a3b8' }}>Loading tracked leads...</div>;

  return (
    <div className="fade-in-up">
      <div className="section-title"><Bell size={18}/> Lead Monitoring</div>
      <p className="section-subtitle">
        Track companies to receive updates on their signals and identify new opportunities when re-analyzing.
      </p>

      {tracked.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--bg-tertiary)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
          <span style={{ display: 'inline-flex', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '50%' }}><Search size={32} color="var(--text-tertiary)" /></span>
          <p style={{ color: '#94a3b8', marginTop: '1rem' }}>You are not tracking any companies yet.</p>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Use the "Track Company" button on a lead's profile to start monitoring.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {tracked.map((company) => (
            <div key={company} className="insight-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', marginBottom: '0.5rem' }}>{company}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                   <span className="badge badge-medium"><Circle size={10} style={{ marginRight: '4px' }} fill="currentColor" /> Tracking Active</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  className="btn-primary" 
                  style={{ padding: '0.5rem', flex: 1, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                  onClick={() => onAnalyze(company, true)}
                >
                  <RefreshCw size={14}/> Re-Analyze
                </button>
                <button 
                  className="btn-danger" 
                  style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                  onClick={() => handleUntrack(company)}
                >
                   <X size={14}/> Untrack
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
