import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/client';
import { 
  Target, ShieldCheck, UserPlus, AlertTriangle, XCircle, CheckCircle, 
  Unlock, Edit3, Globe, Cpu, BarChart3, ArrowRight, Zap, Users, 
  TrendingUp, Search, Mail, Database, Star, ChevronRight
} from 'lucide-react';

// Animated counter component
function AnimatedCounter({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else { setCount(Math.floor(start)); }
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);
  return <span>{count.toLocaleString()}{suffix}</span>;
}

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('login');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regName, setRegName] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPass2, setRegPass2] = useState('');

  function showAlert(type, message, icon) {
    setAlert({ type, message, icon });
    setTimeout(() => setAlert(null), 5000);
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!loginUser || !loginPass) {
      return showAlert('warning', 'Please enter both username and password.', <AlertTriangle size={16}/>);
    }
    setLoading(true);
    try {
      const res = await authAPI.login(loginUser, loginPass);
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Please try again.';
      showAlert('error', msg, <XCircle size={16}/>);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    if (!regName || !regUser || !regPass || !regPass2) {
      return showAlert('warning', 'Please fill in all fields.', <AlertTriangle size={16}/>);
    }
    if (regPass !== regPass2) {
      return showAlert('error', 'Passwords do not match.', <XCircle size={16}/>);
    }
    if (regPass.length < 4) {
      return showAlert('error', 'Password must be at least 4 characters.', <XCircle size={16}/>);
    }
    setLoading(true);
    try {
      await authAPI.register(regUser, regPass, regName);
      showAlert('success', 'Registration successful! Please login.', <CheckCircle size={16}/>);
      setActiveTab('login');
      setRegName(''); setRegUser(''); setRegPass(''); setRegPass2('');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed.';
      showAlert('error', msg, <XCircle size={16}/>);
    } finally {
      setLoading(false);
    }
  }

  const features = [
    { icon: <Globe size={24} />, title: 'Real-Time Data Collection', desc: 'Scrapes live company data from the web using Tavily API for up-to-the-minute intelligence.', color: '#10b981' },
    { icon: <Cpu size={24} />, title: 'AI-Powered Analysis', desc: 'LLaMA 3.3 70B extracts hiring trends, growth signals, funding status, and market positioning.', color: '#8b5cf6' },
    { icon: <BarChart3 size={24} />, title: 'Deterministic Lead Scoring', desc: 'Evidence-weighted scoring from 0-100 with confidence intervals and category classification.', color: '#f59e0b' },
    { icon: <Users size={24} />, title: 'Competitor Discovery', desc: 'Automatically identifies top competitors so you understand the full competitive landscape.', color: '#ec4899' },
    { icon: <Mail size={24} />, title: 'Smart Outreach', desc: 'Generates personalized outreach strategies based on the company\'s unique profile.', color: '#06b6d4' },
    { icon: <Database size={24} />, title: 'CRM Integration', desc: 'One-click sync to Salesforce and HubSpot with full export-to-CSV capabilities.', color: '#3b82f6' },
  ];

  const steps = [
    { num: '01', title: 'Enter Company Name', desc: 'Type any company name into the search bar.', icon: <Search size={28} /> },
    { num: '02', title: 'AI Fetches & Analyzes', desc: 'Our pipeline scrapes live data and runs it through LLaMA 3.3.', icon: <Cpu size={28} /> },
    { num: '03', title: 'Get Your Score', desc: 'Receive a comprehensive lead score with actionable insights.', icon: <TrendingUp size={28} /> },
  ];

  return (
    <div className="landing-page">

      {/* ─── NAVBAR ─── */}
      <nav className="landing-nav fade-in-up">
        <div className="landing-nav-brand">
          <Target size={24} color="var(--accent-primary)" />
          <span>LeadIntel AI</span>
        </div>
        <div className="landing-nav-actions">
          <button className="btn-ghost" onClick={() => { setActiveTab('login'); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
            Sign In
          </button>
          <button className="btn-primary btn-sm" onClick={() => { setActiveTab('register'); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
            Get Started <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* ─── HERO SECTION ─── */}
      <section className="landing-hero">
        <div className="landing-hero-content fade-in-up">
          <div className="landing-hero-badge">
            <Zap size={14} /> Powered by LLaMA 3.3 70B &amp; Tavily API
          </div>
          <h1 className="landing-hero-title">
            Identify <span className="gradient-text">High-Value Leads</span> with AI Intelligence
          </h1>
          <p className="landing-hero-subtitle">
            Stop guessing which companies to target. Our AI analyzes real-time web data, scores leads from 0-100, 
            and gives you actionable sales insights — all in under 30 seconds.
          </p>
          <div className="landing-hero-cta">
            <button className="btn-primary btn-lg" onClick={() => { setActiveTab('register'); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
              Start Analyzing Free <ArrowRight size={18} />
            </button>
            <button className="btn-ghost btn-lg" onClick={() => document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' })}>
              See How It Works <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Animated Stats Bar */}
        <div className="landing-stats fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="landing-stat">
            <span className="landing-stat-number"><AnimatedCounter end={100} suffix="+" /></span>
            <span className="landing-stat-label">Companies Analyzed</span>
          </div>
          <div className="landing-stat-divider" />
          <div className="landing-stat">
            <span className="landing-stat-number"><AnimatedCounter end={30} suffix="s" /></span>
            <span className="landing-stat-label">Avg Analysis Time</span>
          </div>
          <div className="landing-stat-divider" />
          <div className="landing-stat">
            <span className="landing-stat-number"><AnimatedCounter end={95} suffix="%" /></span>
            <span className="landing-stat-label">Scoring Accuracy</span>
          </div>
          <div className="landing-stat-divider" />
          <div className="landing-stat">
            <span className="landing-stat-number"><AnimatedCounter end={6} /></span>
            <span className="landing-stat-label">Data Dimensions</span>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="landing-section" id="features-section">
        <div className="landing-section-header fade-in-up">
          <span className="landing-section-tag">How It Works</span>
          <h2>Three Steps to Smarter Prospecting</h2>
          <p>From company name to full intelligence report in seconds.</p>
        </div>
        <div className="landing-steps">
          {steps.map((step, i) => (
            <div key={i} className="landing-step-card fade-in-up" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className="landing-step-num">{step.num}</div>
              <div className="landing-step-icon">{step.icon}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              {i < steps.length - 1 && <div className="landing-step-connector" />}
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES GRID ─── */}
      <section className="landing-section">
        <div className="landing-section-header fade-in-up">
          <span className="landing-section-tag">Platform Capabilities</span>
          <h2>Everything You Need to Close More Deals</h2>
          <p>A complete AI-powered lead intelligence platform built for modern sales teams.</p>
        </div>
        <div className="landing-features-grid">
          {features.map((f, i) => (
            <div key={i} className="landing-feature-card fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="landing-feature-icon" style={{ background: `${f.color}15`, color: f.color }}>
                {f.icon}
              </div>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── SOCIAL PROOF / TECH STACK ─── */}
      <section className="landing-section">
        <div className="landing-tech-strip fade-in-up">
          <span className="landing-tech-label">Built With</span>
          <div className="landing-tech-items">
            <span>React</span><span>•</span>
            <span>FastAPI</span><span>•</span>
            <span>MongoDB</span><span>•</span>
            <span>Groq (LLaMA 3.3)</span><span>•</span>
            <span>Tavily API</span><span>•</span>
            <span>Vite</span>
          </div>
        </div>
      </section>

      {/* ─── AUTH SECTION ─── */}
      <section className="landing-section landing-auth-section" id="auth-section">
        <div className="landing-auth-wrapper fade-in-up">
          {/* Left: Value prop */}
          <div className="landing-auth-info">
            <h2>Ready to Find Your Next Big Client?</h2>
            <p>Join for free and get 3 AI-powered lead analyses per day. Upgrade to Premium for unlimited access.</p>
            <div className="landing-auth-perks">
              <div className="landing-perk"><CheckCircle size={18} color="var(--signal-high)" /> <span>3 free analyses per day</span></div>
              <div className="landing-perk"><CheckCircle size={18} color="var(--signal-high)" /> <span>Real-time web data collection</span></div>
              <div className="landing-perk"><CheckCircle size={18} color="var(--signal-high)" /> <span>AI scoring &amp; classification</span></div>
              <div className="landing-perk"><CheckCircle size={18} color="var(--signal-high)" /> <span>Competitor discovery</span></div>
              <div className="landing-perk"><CheckCircle size={18} color="var(--signal-high)" /> <span>Export to CSV</span></div>
              <div className="landing-perk"><Star size={18} color="var(--signal-medium)" /> <span>Premium: Unlimited analyses</span></div>
              <div className="landing-perk"><Star size={18} color="var(--signal-medium)" /> <span>Premium: Bulk analysis &amp; CRM sync</span></div>
            </div>
          </div>

          {/* Right: Auth form */}
          <div className="landing-auth-form-wrapper">
            <div className="landing-auth-tabs">
              <button className={`landing-auth-tab ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')}>
                <ShieldCheck size={16}/> Sign In
              </button>
              <button className={`landing-auth-tab ${activeTab === 'register' ? 'active' : ''}`} onClick={() => setActiveTab('register')}>
                <UserPlus size={16}/> Create Account
              </button>
            </div>

            {alert && (
              <div className={`alert-${alert.type}`} style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)', fontSize: '0.85rem' }}>
                {alert.icon} {alert.message}
              </div>
            )}

            {activeTab === 'login' && (
              <form onSubmit={handleLogin}>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '1.2rem', fontSize: '1.1rem', fontWeight: 600 }}>Welcome Back</h3>
                <div className="form-group">
                  <label>Username</label>
                  <input className="form-input" type="text" placeholder="Enter your username" value={loginUser} onChange={e => setLoginUser(e.target.value)} autoComplete="username" />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input className="form-input" type="password" placeholder="Enter your password" value={loginPass} onChange={e => setLoginPass(e.target.value)} autoComplete="current-password" />
                </div>
                <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
                  {loading ? <><span className="spinner" />Logging in...</> : <><Unlock size={16}/> Sign In</>}
                </button>
              </form>
            )}

            {activeTab === 'register' && (
              <form onSubmit={handleRegister}>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '1.2rem', fontSize: '1.1rem', fontWeight: 600 }}>Create Your Account</h3>
                <div className="form-group">
                  <label>Full Name</label>
                  <input className="form-input" type="text" placeholder="Enter your full name" value={regName} onChange={e => setRegName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Username</label>
                  <input className="form-input" type="text" placeholder="Choose a username" value={regUser} onChange={e => setRegUser(e.target.value)} autoComplete="username" />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input className="form-input" type="password" placeholder="Choose a password" value={regPass} onChange={e => setRegPass(e.target.value)} autoComplete="new-password" />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input className="form-input" type="password" placeholder="Confirm your password" value={regPass2} onChange={e => setRegPass2(e.target.value)} autoComplete="new-password" />
                </div>
                <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
                  {loading ? <><span className="spinner" />Creating...</> : <><Edit3 size={16}/> Create Account</>}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="landing-footer fade-in-up">
        <div className="landing-footer-content">
          <div className="landing-footer-brand">
            <Target size={20} color="var(--accent-primary)" /> LeadIntel AI
          </div>
          <p>AI-powered lead intelligence for modern sales teams.</p>
          <p className="landing-footer-copy">© 2026 LeadIntel AI. Built for PBL Project.</p>
        </div>
      </footer>
    </div>
  );
}
