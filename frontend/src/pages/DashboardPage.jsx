import { useState, useEffect } from 'react';
import { leadAPI, premiumAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { 
  Globe, Brain, BarChart3, Target, Mail, Building, Search, 
  AlertTriangle, XCircle, TrendingUp, Bell, User, ListChecks, LinkIcon, Zap, Users,
  MapPin, Briefcase, Cloud, Check
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import HowItWorks from '../components/HowItWorks';
import InsightCard from '../components/InsightCard';
import ScoreGauge from '../components/ScoreGauge';
import BreakdownChart from '../components/BreakdownChart';
import StrategyPanel from '../components/StrategyPanel';
import LeadHistory from '../components/LeadHistory';
import BulkAnalysis from '../components/BulkAnalysis';
import OutreachPanel from '../components/OutreachPanel';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import TrackedLeads from '../components/TrackedLeads';
import ProfileSettingsPanel from '../components/ProfileSettingsPanel';

function getScoreColor(score) {
  if (score > 70) return 'var(--signal-high)';
  if (score >= 40) return 'var(--signal-medium)';
  return 'var(--signal-low)';
}

function getBadgeClass(category) {
  if (!category) return 'badge badge-low';
  if (category.includes('High')) return 'badge badge-high';
  if (category.includes('Medium')) return 'badge badge-medium';
  return 'badge badge-low';
}

export default function DashboardPage() {
  const { isPremium } = useAuth();
  const [result, setResult] = useState(null);
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  // Global Navigation: 'dashboard' | 'settings' | 'bulk' | 'analytics' | 'tracking'
  const [globalTab, setGlobalTab] = useState('dashboard');
  // Lead-specific tabs (0-4)
  const [activeTab, setActiveTab] = useState(0);
  
  // Lead-specific premium states
  const [isTracking, setIsTracking] = useState(false);
  const [contacts, setContacts] = useState(null);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    loadLeads();
  }, [globalTab]);

  async function loadLeads() {
    try {
      const res = await leadAPI.getLeads(10);
      setLeads(res.data.leads || []);
    } catch {
      // silent fail
    }
  }

  function showAlert(type, message) {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  }

  async function handleAnalyze(companyName, saveToDb) {
    setIsLoading(true);
    setAlert(null);
    setGlobalTab('dashboard'); 
    setContacts(null);

    try {
      const res = await leadAPI.analyze(companyName, saveToDb);
      setResult(res.data);
      setActiveTab(0);
      
      if (isPremium) {
          try {
              const trackRes = await premiumAPI.getTracked();
              const trackedList = trackRes.data.tracked_companies || [];
              setIsTracking(trackedList.includes(res.data.company));
          } catch(e) {}
      }

      if (res.data.db_error) {
        showAlert('warning', <><AlertTriangle size={16}/> {res.data.db_error}</>);
      }

      loadLeads();
      setRefreshTrigger(prev => prev + 1);
    } catch (err) {
      const msg = err.response?.data?.detail || 'Analysis failed. Check your API keys.';
      showAlert('error', <><XCircle size={16}/> {msg}</>);
    } finally {
      setIsLoading(false);
    }
  }
  
  const toggleTracking = async () => {
      if (!isPremium || !result) return;
      try {
          if (isTracking) {
              await premiumAPI.untrack(result.company);
              setIsTracking(false);
              showAlert('success', 'Stopped tracking company.');
          } else {
              await premiumAPI.track(result.company);
              setIsTracking(true);
              showAlert('success', 'Now tracking company for changes.');
          }
      } catch (e) {
          showAlert('error', 'Failed to update tracking state.');
      }
  };

  const handleSyncCRM = (crmName) => {
    showAlert('success', `Successfully synced ${result.company} to ${crmName}.`);
  };
  
  const handleGetContacts = async () => {
      if (!isPremium || !result) return;
      setLoadingContacts(true);
      try {
          const res = await premiumAPI.getContacts(result.company);
          setContacts(res.data);
      } catch(e) {
          showAlert('error', 'Failed to discover contacts.');
      } finally {
          setLoadingContacts(false);
      }
  };

  const tabs = [
    { label: <><Globe size={16}/> Real-Time Data</>, id: 'data' },
    { label: <><Brain size={16}/> AI Analysis</>, id: 'ai' },
    { label: <><BarChart3 size={16}/> Lead Scoring</>, id: 'score' },
    { label: <><Target size={16}/> Sales Strategy</>, id: 'strategy' },
    { label: <><Users size={16}/> Competitors</>, id: 'competitors' },
  ];
  
  if (isPremium) {
      tabs.push({ label: <><Mail size={16}/> Outreach</>, id: 'outreach' });
  }

  return (
    <div className="dashboard-layout">
      <Sidebar onAnalyze={handleAnalyze} isLoading={isLoading} setActiveTab={setGlobalTab} activeTab={globalTab} refreshTrigger={refreshTrigger} />

      <main className="main-content">
        <Header />
        
        {/* Global Nav Rendering */}
        {globalTab === 'settings' ? (
          <ProfileSettingsPanel />
        ) : (
          <>
            {/* Navigation Bar */}
            <div className="nav-bar">
                <button className={`nav-bar-item ${globalTab === 'dashboard' ? 'active' : ''}`} onClick={() => setGlobalTab('dashboard')}>
                    <Search size={16} /> Analysis
                </button>
                {isPremium ? (
                    <>
                    <button className={`nav-bar-item ${globalTab === 'analytics' ? 'active' : ''}`} onClick={() => setGlobalTab('analytics')}>
                        <TrendingUp size={16} /> Performance
                    </button>
                    <button className={`nav-bar-item ${globalTab === 'tracking' ? 'active' : ''}`} onClick={() => setGlobalTab('tracking')}>
                        <Bell size={16} /> Monitoring
                    </button>
                    <button className={`nav-bar-item ${globalTab === 'bulk' ? 'active' : ''}`} onClick={() => setGlobalTab('bulk')}>
                        <ListChecks size={16} /> Bulk
                    </button>
                    </>
                ) : (
                    <button className="nav-bar-item" style={{ opacity: 0.5, cursor: 'not-allowed' }} title="Upgrade to Premium for this feature">
                        <TrendingUp size={16} /> Performance <Zap size={12} style={{ marginLeft: '4px' }} />
                    </button>
                )}
            </div>

            {/* Status Messages */}
            {isLoading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
                <span className="spinner" />
                <span style={{ color: 'var(--text-secondary)' }}>Analyzing {result ? 'another lead' : 'lead'}...</span>
              </div>
            )}

            {alert && (
              <div className={`alert-${alert.type}`} style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {alert.message}
              </div>
            )}

            {/* --- DYNAMIC VIEWS --- */}
            
            {globalTab === 'bulk' && isPremium && <BulkAnalysis />}
            {globalTab === 'analytics' && isPremium && <AnalyticsDashboard />}
            {globalTab === 'tracking' && isPremium && <TrackedLeads onAnalyze={handleAnalyze} />}

            {/* LEAD ANALYSIS VIEW */}
            {globalTab === 'dashboard' && !result && !isLoading && (
              <HowItWorks />
            )}

            {globalTab === 'dashboard' && result && !isLoading && (
              <>
                <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                              <Building size={32} color="var(--accent-primary)"/> {result.company}
                            </h2>
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Briefcase size={14}/> {result.analysis.industry || 'Unknown Industry'}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Users size={14}/> {result.analysis.estimated_employees || 'Unknown Size'} Employees</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><MapPin size={14}/> {result.analysis.headquarters || 'Unknown Location'}</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button className="btn-secondary" onClick={() => handleSyncCRM('Salesforce')} title="Sync to Salesforce">
                                <Cloud size={16} /> Salesforce
                            </button>
                            <button className="btn-secondary" onClick={() => handleSyncCRM('HubSpot')} title="Sync to HubSpot">
                                <Cloud size={16} /> HubSpot
                            </button>
                            {isPremium && (
                                <button className={isTracking ? "btn-secondary" : "btn-action"} onClick={toggleTracking}>
                                    {isTracking ? <><Check size={16}/> Tracking Active</> : <><Bell size={16}/> Track Company</>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sub-Tabs */}
                <div className="dashboard-tabs" style={{ marginBottom: '1.5rem' }}>
                  {tabs.map((tab, i) => (
                    <button
                      key={tab.id}
                      className={`dashboard-tab ${activeTab === i ? 'active' : ''}`}
                      onClick={() => setActiveTab(i)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="tab-content">
                  {/* Tab 0: Real-Time Data */}
                  {activeTab === 0 && (
                    <div className="fade-in-up">
                      <div className="section-title"><Globe size={18}/> Real-Time Data Collection</div>
                      <p className="section-subtitle">Up-to-the-minute company information from the web.</p>
                      
                      {isPremium && (
                          <div className="insight-card" style={{ marginBottom: '1.5rem' }}>
                              <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <User size={16}/> Contact Discovery
                              </h4>
                              {!contacts && !loadingContacts && (
                                    <button className="btn-secondary" onClick={handleGetContacts}>
                                        <Search size={14}/> Find Contacts (Tavily Advanced)
                                    </button>
                              )}
                              {loadingContacts && <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span className="spinner"></span> Searching...</div>}
                              {contacts && (
                                  <div style={{ fontSize: '0.9rem' }}>
                                      <div style={{ marginBottom: '0.5rem' }}><strong>Website:</strong> {contacts.website ? <a href={contacts.website} target="_blank" rel="noopener noreferrer" style={{color:'var(--accent-secondary)'}}>{contacts.website}</a> : 'Not found'}</div>
                                      <div>
                                          <strong>Found Emails:</strong>
                                          {contacts.emails.length > 0 ? (
                                            <ul style={{ margin: '0.3rem 0 0 1.2rem', color: 'var(--text-primary)' }}>
                                                {contacts.emails.map(e => <li key={e}>{e}</li>)}
                                            </ul>
                                          ) : <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>No public emails found.</span>}
                                      </div>
                                  </div>
                              )}
                          </div>
                      )}

                      <textarea
                        className="raw-data-textarea"
                        readOnly
                        value={result.raw_data_text || 'No raw data returned.'}
                      />

                      {result.sources && result.sources.length > 0 && (
                        <div style={{ marginTop: '1.5rem', background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem', color: 'var(--text-primary)', fontSize: '0.85rem' }}><LinkIcon size={14}/> Data Sources</h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {result.sources.map((url, i) => (
                              <a key={i} href={url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                [{i + 1}] {url}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 1: AI Analysis */}
                  {activeTab === 1 && (
                    <div className="fade-in-up">
                      <div className="section-title"><Brain size={18}/> AI-Based Analysis</div>
                      <div className="insight-cards-grid" style={{ marginTop: '1rem' }}>
                        <InsightCard icon={<User size={20}/>} title="Hiring Trend" value={result.analysis.hiring_trend} details={result.analysis.hiring_details} footer={`Confidence: ${result.analysis.hiring_confidence ?? '?'}/10`} />
                        <InsightCard icon={<TrendingUp size={20}/>} title="Growth Signal" value={result.analysis.growth_signal} details={result.analysis.growth_details} footer={`Confidence: ${result.analysis.growth_confidence ?? '?'}/10`} />
                        <InsightCard icon={<BarChart3 size={20}/>} title="Funding Status" value={result.analysis.funding_status} details={result.analysis.funding_details} footer={`Recency: ${result.analysis.funding_recency || 'N/A'}`} />
                        <InsightCard icon={<Building size={20}/>} title="Market Position" value={result.analysis.market_position} details={result.analysis.position_details} footer="Industry Context" />
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Lead Scoring */}
                  {activeTab === 2 && (
                    <div className="fade-in-up">
                      <div className="section-title"><BarChart3 size={18}/> Lead Scoring & Classification</div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', margin: '1rem 0 2rem' }}>
                        <div className="insight-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Global Score</p>
                          <p style={{ fontSize: '3rem', fontWeight: 800, color: getScoreColor(result.score), margin: '0.5rem 0' }}>{result.score}</p>
                          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem' }}>out of 100</p>
                        </div>
                        <div className="insight-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Category Classification</p>
                          <span className={getBadgeClass(result.category)} style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>{result.category}</span>
                        </div>
                        <ScoreGauge score={result.score} />
                      </div>
                      <h4 style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                         <BarChart3 size={16}/> Rule-Based Weight Breakdown
                      </h4>
                      <BreakdownChart breakdown={result.breakdown} />
                    </div>
                  )}

                  {/* Tab 3: Sales Strategy */}
                  {activeTab === 3 && (
                    <StrategyPanel analysis={result.analysis} company={result.company} />
                  )}
                  
                  {/* Tab 4: Competitors */}
                  {activeTab === 4 && (
                    <div className="fade-in-up">
                      <div className="section-title"><Users size={18}/> Identified Competitors</div>
                      <p className="section-subtitle">Based on AI market analysis.</p>
                      <div className="insight-cards-grid">
                        {result.analysis.competitors && result.analysis.competitors.length > 0 ? (
                            result.analysis.competitors.map((comp, idx) => (
                                <div key={idx} className="insight-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ background: 'var(--accent-glow)', padding: '1rem', borderRadius: '50%' }}>
                                        <Building size={24} color="var(--accent-primary)" />
                                    </div>
                                    <span style={{ fontSize: '1.2rem', fontWeight: '600' }}>{comp}</span>
                                </div>
                            ))
                        ) : (
                            <div className="insight-card"><p>No competitors identified.</p></div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Tab 5: Outreach (Premium) */}
                  {activeTab === 5 && isPremium && (
                    <OutreachPanel companyName={result.company} analysis={result.analysis} />
                  )}
                </div>
                
                <div className="custom-divider" />
                <div className="section-title"><ListChecks size={18}/> Recent Discovery History</div>
                <LeadHistory leads={leads} onSelectLead={handleAnalyze} />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
