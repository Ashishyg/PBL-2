import { useState } from 'react';
import { leadAPI } from '../api/client';
import { Layers, Activity, CheckCircle, XCircle } from 'lucide-react';

export default function BulkAnalysis() {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!inputText.trim() || isLoading) return;
    
    // Parse companies from comma-separated or newline-separated text
    const companies = inputText.split(/[\n,]+/).map(c => c.trim()).filter(c => c.length > 0);
    
    if (companies.length === 0) return;
    
    setIsLoading(true);
    setError(null);
    setResults([]);
    
    try {
      const res = await leadAPI.analyzeBulk(companies);
      setResults(res.data.results);
    } catch (err) {
      setError(err.response?.data?.detail || 'Bulk analysis failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fade-in-up" style={{ padding: '1rem' }}>
      <div className="section-title"><Layers size={18}/> Premium Bulk Analysis</div>
      <p className="section-subtitle">
        Analyze multiple companies at once. Enter company names separated by commas or newlines.
      </p>

      <textarea
        className="form-input"
        style={{ minHeight: '120px', width: '100%', marginBottom: '1rem' }}
        placeholder="OpenAI, Stripe, Notion..."
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        disabled={isLoading}
      />
      
      <button 
        className="btn-primary" 
        onClick={handleAnalyze} 
        disabled={isLoading || !inputText.trim()}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', width: 'auto', padding: '0.75rem 2rem' }}
      >
        {isLoading ? <><span className="spinner" /> Processing Batch...</> : <><Activity size={16}/> Analyze All</>}
      </button>
      
      {error && <div className="alert alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

      {results.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>Results</h4>
          <table className="history-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Score</th>
                <th>Category</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td>
                    <strong>{r.company || 'Unknown'}</strong>
                  </td>
                  <td>{r.error ? '-' : r.score}</td>
                  <td>
                    {r.error ? '-' : (
                      <span className={`badge badge-${r.category?.includes('High') ? 'high' : r.category?.includes('Medium') ? 'medium' : 'low'}`}>
                        {r.category}
                      </span>
                    )}
                  </td>
                  <td>
                    {r.error ? (
                        <span style={{color: 'var(--signal-low)', display: 'flex', alignItems: 'center', gap: '0.3rem'}}><XCircle size={14}/> Failed</span>
                    ) : (
                        <span style={{color: 'var(--signal-high)', display: 'flex', alignItems: 'center', gap: '0.3rem'}}><CheckCircle size={14}/> Success</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
