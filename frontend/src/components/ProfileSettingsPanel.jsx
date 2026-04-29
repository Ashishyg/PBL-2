import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Settings, Palette, CheckCircle, Lock } from 'lucide-react';

export default function ProfileSettingsPanel() {
  const { user, isPremium } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [theme, setTheme] = useState(
    document.body.classList.contains('theme-light') ? 'light' : 
    document.body.classList.contains('theme-premium') ? 'premium' : 'dark'
  );

  const switchTheme = (newTheme) => {
    // Premium theme gating
    if (newTheme === 'premium' && !isPremium) return;
    
    document.body.classList.remove('theme-light', 'theme-dark', 'theme-premium');
    document.body.classList.add(`theme-${newTheme}`);
    setTheme(newTheme);
  };

  return (
    <div className="fade-in-up">
      <div className="section-title">
        <Settings className="icon" size={24} /> 
        Settings & Preferences
      </div>
      <p className="section-subtitle">Manage your account details, configurations, and application appearance.</p>

      {/* Tabs */}
      <div className="dashboard-tabs" style={{ marginBottom: '1.5rem' }}>
        <button className={`dashboard-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
          <User size={16} /> Profile
        </button>
        <button className={`dashboard-tab ${activeTab === 'theme' ? 'active' : ''}`} onClick={() => setActiveTab('theme')}>
          <Palette size={16} /> Appearance
        </button>
        <button className={`dashboard-tab ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
          <Settings size={16} /> Configurations
        </button>
      </div>

      <div className="insight-card" style={{ maxWidth: '600px' }}>
        {activeTab === 'profile' && (
          <div className="fade-in-up">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
              <User size={18} /> Account Details
            </h4>
            
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-input" value={user?.full_name || ''} readOnly disabled />
            </div>
            
            <div className="form-group">
              <label>Username</label>
              <input type="text" className="form-input" value={user?.username || ''} readOnly disabled />
            </div>

            <div className="form-group">
              <label>Current Tier</label>
              <div style={{ marginTop: '0.5rem' }}>
                {isPremium ? (
                  <span className="badge badge-premium"><CheckCircle size={14} style={{ marginRight: '4px' }} /> Premium Plan</span>
                ) : (
                  <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>Free Tier</span>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'theme' && (
          <div className="fade-in-up">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
              <Palette size={18} /> Interface Theme
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button 
                onClick={() => switchTheme('dark')}
                style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                  padding: '1rem', borderRadius: 'var(--radius-md)', 
                  background: 'var(--bg-tertiary)', border: theme === 'dark' ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)', cursor: 'pointer'
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 600 }}>Standard Dark</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Default slate appearance</div>
                </div>
                {theme === 'dark' && <CheckCircle size={18} color="var(--accent-primary)" />}
              </button>

              <button 
                onClick={() => switchTheme('light')}
                style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                  padding: '1rem', borderRadius: 'var(--radius-md)', 
                  background: '#f8fafc', border: theme === 'light' ? '1px solid #3b82f6' : '1px solid #e2e8f0',
                  color: '#0f172a', cursor: 'pointer'
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 600 }}>Clean Light</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>High contrast bright appearance</div>
                </div>
                {theme === 'light' && <CheckCircle size={18} color="#2563eb" />}
              </button>

              <button 
                onClick={() => switchTheme('premium')}
                style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                  padding: '1rem', borderRadius: 'var(--radius-md)', 
                  background: '#09090b', border: theme === 'premium' ? '1px solid #e4e4e7' : '1px solid #27272a',
                  color: '#fafafa', cursor: isPremium ? 'pointer' : 'not-allowed',
                  opacity: isPremium ? 1 : 0.6
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    Midnight Obsidian {!isPremium && <Lock size={14} color="#a1a1aa" />}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Exclusive ultra-dark premium aesthetic</div>
                </div>
                {theme === 'premium' && <CheckCircle size={18} color="#e4e4e7" />}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="fade-in-up">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
              <Settings size={18} /> System Configurations
            </h4>
            
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Advanced configurations are currently managed by the environment configuration (.env).
            </p>

            <div className="form-group" style={{ opacity: 0.6 }}>
              <label>API Key overrides</label>
              <input type="password" className="form-input" value="••••••••••••••••" readOnly disabled />
            </div>
            
            <button className="btn-secondary" disabled style={{ marginTop: '1rem' }}>
              <Lock size={16} /> Locked to Admins
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
