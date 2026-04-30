import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadAPI, authAPI } from '../api/client';
import { Target, Search, BarChart2, LogOut, Zap, LayoutDashboard, Settings, User } from 'lucide-react';

export default function Sidebar({ onAnalyze, isLoading, setActiveTab, activeTab, refreshTrigger }) {
  const { user, logout, isPremium, refreshProfile } = useAuth();
  const [companyName, setCompanyName] = useState('');
  const [saveToDb, setSaveToDb] = useState(true);
  const [leadCount, setLeadCount] = useState(null);
  const [limitData, setLimitData] = useState(null);
  const [isUpgrading, setIsUpgrading] = useState(false);

  const fullName = user?.full_name || user?.username || 'User';

  useEffect(() => {
    loadStats();
  }, [user]);

  useEffect(() => {
    if (refreshTrigger > 0) loadStats();
  }, [refreshTrigger]);

  async function loadStats() {
    try {
      const res = await leadAPI.getLeadCount();
      setLeadCount(res.data.count);
      if (res.data.limit_data) {
          setLimitData(res.data.limit_data);
      }
    } catch {
      setLeadCount(null);
    }
  }

  async function handleUpgrade() {
      setIsUpgrading(true);
      try {
          await authAPI.upgradeToPremium();
          await refreshProfile();
          loadStats();
      } catch (e) {
          console.error("Upgrade failed");
      } finally {
          setIsUpgrading(false);
      }
  }

  function handleAnalyze() {
    if (companyName.trim() && !isLoading) {
      if (!isPremium && limitData && limitData.used >= limitData.total) {
          alert("Daily limit reached! Please upgrade to Premium.");
          return;
      }
      onAnalyze(companyName.trim(), saveToDb);
      setTimeout(loadStats, 2000);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleAnalyze();
  }

  const isLimitReached = !isPremium && limitData && limitData.used >= limitData.total;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <Target className="icon" size={20} color="var(--accent-primary)" />
          Lead Intelligence
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="user-profile-mini" style={{ padding: '0.5rem 0.8rem', marginBottom: '1rem' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={16} color="var(--text-secondary)" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.85rem' }}>{fullName}</span>
            {isPremium ? (
              <span style={{ fontSize: '0.7rem', color: 'var(--signal-high)', fontWeight: 600 }}>PREMIUM PLAN</span>
            ) : (
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600 }}>FREE TIER</span>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem', padding: '0 0.8rem' }}>
          <div className="form-group" style={{ marginBottom: '0.5rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input
                className="form-input"
                type="text"
                placeholder="Analyze company..."
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                style={{ paddingLeft: '2rem' }}
              />
            </div>
          </div>
          
          <button
            className={isLimitReached ? "btn-danger" : "btn-primary"}
            onClick={handleAnalyze}
            disabled={isLoading || !companyName.trim() || isLimitReached}
            style={{ opacity: isLimitReached ? 0.5 : 1 }}
          >
            {isLoading ? <><span className="spinner" /> Analyzing...</> : isLimitReached ? 'Limit Reached' : 'Analyze Lead'}
          </button>
          
          {!isPremium && limitData && (
              <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: isLimitReached ? 'var(--signal-low)' : 'var(--text-tertiary)' }}>
                  Analyses today: {limitData.used} / {limitData.total}
              </div>
          )}
        </div>

        <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '1px', padding: '0 0.8rem', marginBottom: '0.5rem' }}>Navigation</div>
        
        <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
          <LayoutDashboard size={16} /> Dashboard
        </button>
        <button className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
          <Settings size={16} /> Preferences
        </button>

        {!isPremium && (
          <div style={{ marginTop: '1rem', padding: '0 0.8rem' }}>
             <button 
                className="btn-primary" 
                style={{ background: 'linear-gradient(135deg, var(--accent-primary), #6366f1)' }}
                onClick={handleUpgrade}
                disabled={isUpgrading}
            >
                <Zap size={16} /> {isUpgrading ? "Upgrading..." : "Upgrade to Premium"}
            </button>
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Analyzed</span>
            <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{leadCount ?? '—'}</span>
          </div>
          <BarChart2 size={24} color="var(--border-subtle)" />
        </div>
        
        <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }} onClick={logout}>
          <LogOut size={14} /> Logout
        </button>
      </div>
    </aside>
  );
}
