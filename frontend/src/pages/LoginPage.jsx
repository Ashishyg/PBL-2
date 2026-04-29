import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/client';
import Header from '../components/Header';
import FeatureCards from '../components/FeatureCards';
import { ShieldCheck, UserPlus, AlertTriangle, XCircle, CheckCircle, Unlock, Edit3 } from 'lucide-react';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('login');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Login form state
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register form state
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
      setRegName('');
      setRegUser('');
      setRegPass('');
      setRegPass2('');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed.';
      showAlert('error', msg, <XCircle size={16}/>);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <Header />
      <FeatureCards />
      <div className="custom-divider" style={{ width: '100%', maxWidth: '480px' }} />

      <div className="login-container">
        {/* Tabs */}
        <div className="login-tabs">
          <button
            className={`login-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => setActiveTab('login')}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
          >
            <ShieldCheck size={16}/> Login
          </button>
          <button
            className={`login-tab ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => setActiveTab('register')}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
          >
            <UserPlus size={16}/> Register
          </button>
        </div>

        {/* Alert */}
        {alert && (
          <div className={`alert-${alert.type}`} style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
            {alert.icon} {alert.message}
          </div>
        )}

        {/* Login Form */}
        {activeTab === 'login' && (
          <form onSubmit={handleLogin}>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 600 }}>
              Welcome Back
            </h3>
            <div className="form-group">
              <label>Username</label>
              <input
                className="form-input"
                type="text"
                placeholder="Enter your username"
                value={loginUser}
                onChange={e => setLoginUser(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Enter your password"
                value={loginPass}
                onChange={e => setLoginPass(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" />Logging in...</> : <><Unlock size={16}/> Login</>}
            </button>
          </form>
        )}

        {/* Register Form */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegister}>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 600 }}>
              Create Account
            </h3>
            <div className="form-group">
              <label>Full Name</label>
              <input
                className="form-input"
                type="text"
                placeholder="Enter your full name"
                value={regName}
                onChange={e => setRegName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Username</label>
              <input
                className="form-input"
                type="text"
                placeholder="Choose a username"
                value={regUser}
                onChange={e => setRegUser(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Choose a password"
                value={regPass}
                onChange={e => setRegPass(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Confirm your password"
                value={regPass2}
                onChange={e => setRegPass2(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" />Creating...</> : <><Edit3 size={16}/> Register</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
