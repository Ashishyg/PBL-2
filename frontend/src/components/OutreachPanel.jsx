import { useState } from 'react';
import { premiumAPI } from '../api/client';
import { Mail, RefreshCw, Copy, Check } from 'lucide-react';

export default function OutreachPanel({ companyName, analysis }) {
  const [outreachData, setOutreachData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const res = await premiumAPI.generateOutreach(companyName, analysis);
      setOutreachData(res.data);
      setCopied(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (outreachData) {
      navigator.clipboard.writeText(`Subject: ${outreachData.subject}\n\n${outreachData.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fade-in-up">
      <div className="section-title"><Mail size={18}/> Automated Outreach Generator</div>
      <p className="section-subtitle">
        Generate a personalized outreach email based on the AI insights for {companyName}.
      </p>

      {!outreachData && !isLoading && (
        <button className="btn-primary" onClick={handleGenerate} style={{ display: 'inline-flex', width: 'auto' }}>
          <Mail size={14}/> Generate Email
        </button>
      )}

      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', color: '#94a3b8' }}>
          <span className="spinner" /> Generating personalized email...
        </div>
      )}

      {outreachData && !isLoading && (
        <div className="insight-card" style={{ marginTop: '1rem', backgroundColor: 'rgba(30, 41, 59, 0.4)' }}>
          <div style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <strong style={{ color: '#94a3b8' }}>Subject:</strong>
            <span style={{ marginLeft: '0.5rem', color: '#f8fafc' }}>{outreachData.subject}</span>
          </div>
          
          <div style={{ whiteSpace: 'pre-wrap', color: '#e2e8f0', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            {outreachData.body}
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn-primary" onClick={handleCopy} style={{ display: 'inline-flex', width: 'auto' }}>
              {copied ? <><Check size={14}/> Copied!</> : <><Copy size={14}/> Copy File</>}
            </button>
            <button className="btn-secondary" onClick={handleGenerate} style={{ display: 'inline-flex', width: 'auto' }}>
              <RefreshCw size={14}/> Regenerate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
