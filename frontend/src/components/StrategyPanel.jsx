import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { premiumAPI } from '../api/client';
import { Lightbulb, Target, Sparkles, Mail, Send, Zap } from 'lucide-react';

export default function StrategyPanel({ analysis, company }) {
  const { isPremium } = useAuth();
  const [recommendations, setRecommendations] = useState(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    if (isPremium && company && !recommendations) {
        fetchRecommendations();
    }
  }, [isPremium, company]);

  async function fetchRecommendations() {
      setLoadingRecs(true);
      try {
          const res = await premiumAPI.getRecommendations(company, analysis);
          setRecommendations(res.data);
      } catch(e) {
          console.error(e);
      } finally {
          setLoadingRecs(false);
      }
  }

  if (!analysis) return null;

  return (
    <div className="fade-in-up">
      <div className="section-title"><Target size={20}/> Insight & Opportunity Generation</div>
      <p className="section-subtitle">
        Actionable business opportunities, key insights, and a ready-to-use outbound approach.
      </p>

      {/* Key Insight */}
      <div className="insight-card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, var(--bg-card), var(--bg-tertiary))' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <Lightbulb size={20} style={{ color: 'var(--signal-high)', marginTop: '0.2rem', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <h4 style={{ color: 'var(--signal-high)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Key Insight
            </h4>
            <p style={{ fontSize: '0.95rem', lineHeight: '1.8', color: 'var(--text-primary)' }}>
              {analysis.key_insight || 'No insight available.'}
            </p>
          </div>
        </div>
      </div>

      {/* Business Opportunity & Outreach */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="insight-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', marginBottom: '1rem' }}>
            <Zap size={18} style={{ color: 'var(--signal-medium)', marginTop: '0.1rem', flexShrink: 0 }} />
            <h4 style={{ color: 'var(--signal-medium)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Business Opportunity
            </h4>
          </div>
          <p style={{ fontSize: '0.9rem', lineHeight: '1.7', color: 'var(--text-primary)' }}>
            {analysis.business_opportunity || 'No opportunity identified.'}
          </p>
        </div>

        <div className="insight-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', marginBottom: '1rem' }}>
            <Send size={18} style={{ color: 'var(--accent-primary)', marginTop: '0.1rem', flexShrink: 0 }} />
            <h4 style={{ color: 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Outreach Strategy
            </h4>
          </div>
          <p style={{ fontSize: '0.9rem', lineHeight: '1.7', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
            "{analysis.suggested_outreach || 'Standard professional outreach recommended.'}"
          </p>
        </div>
      </div>
      
      {/* Smart Recommendations for Premium Users */}
      {isPremium && (
          <div className="insight-card" style={{ marginTop: '1.5rem', borderLeft: '4px solid var(--accent-primary)', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), var(--bg-tertiary))' }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: 'var(--accent-primary)', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <Sparkles size={18}/> Smart Recommendations (Premium)
              </h4>
              
              {loadingRecs && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="spinner"></span> Generating recommendations...
                </p>
              )}
              
              {recommendations && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.6rem' }}>Best Service to Offer</p>
                          <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                            {recommendations.recommended_service}
                          </p>
                      </div>
                      <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.2rem' }}>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.6rem' }}>Ideal Timing</p>
                          <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                            {recommendations.timing}
                          </p>
                      </div>
                  </div>
              )}
          </div>
      )}
    </div>
  );
}
