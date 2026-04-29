import { Globe, Cpu, BarChart3, Tag, Lightbulb, Mail } from 'lucide-react';

export default function FeatureCards() {
  const features = [
    { icon: <Globe size={28} />, title: 'Real-Time Data', desc: 'Tavily API collection', color: '#10b981' },
    { icon: <Cpu size={28} />, title: 'AI Analysis', desc: 'LLM-powered insights', color: '#8b5cf6' },
    { icon: <BarChart3 size={28} />, title: 'Lead Scoring', desc: 'Evidence-based scores', color: '#f59e0b' },
    { icon: <Tag size={28} />, title: 'Classification', desc: 'High / Medium / Low', color: '#ec4899' },
    { icon: <Lightbulb size={28} />, title: 'Opportunities', desc: 'Actionable insights', color: '#06b6d4' },
    { icon: <Mail size={28} />, title: 'Outreach', desc: 'Personalized strategy', color: '#3b82f6' },
  ];

  return (
    <div style={{ width: '100%', maxWidth: '900px', margin: '2rem auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        {features.map((f, i) => (
          <div 
            key={i} 
            className="fade-in-up" 
            style={{ 
              animationDelay: `${i * 0.1}s`,
              background: 'linear-gradient(135deg, var(--bg-secondary), var(--bg-tertiary))',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transition: 'var(--transition-base)',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.borderColor = f.color;
              e.currentTarget.style.boxShadow = `0 8px 20px ${f.color}20`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'var(--border-subtle)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div 
              style={{ 
                width: '56px',
                height: '56px',
                borderRadius: 'var(--radius-lg)',
                background: `${f.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
                color: f.color,
              }}
            >
              {f.icon}
            </div>
            <h5 style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              {f.title}
            </h5>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
