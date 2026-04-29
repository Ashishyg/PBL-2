import { Globe, Cpu, BarChart3, Tag, Lightbulb, Mail, ArrowRight, Zap } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    { icon: <Globe size={32} />, title: 'Real-Time Data', desc: 'Tavily API pulls latest company intelligence', color: '#10b981' },
    { icon: <Cpu size={32} />, title: 'AI Analysis', desc: 'LLM extracts hiring, growth & funding signals', color: '#8b5cf6' },
    { icon: <BarChart3 size={32} />, title: 'Lead Scoring', desc: 'Evidence-weighted numerical scoring system', color: '#f59e0b' },
    { icon: <Tag size={32} />, title: 'Classification', desc: 'Categorize as High/Medium/Low value leads', color: '#ec4899' },
    { icon: <Lightbulb size={32} />, title: 'Insights', desc: 'Generate business opportunities & key findings', color: '#06b6d4' },
    { icon: <Mail size={32} />, title: 'Outreach', desc: 'Personalized strategies for each lead', color: '#3b82f6' },
  ];

  return (
    <div className="how-it-works-hero">
      {/* Hero Section */}
      <div className="hero-content">
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', background: 'rgba(59, 130, 246, 0.1)', padding: '0.75rem 1.5rem', borderRadius: '9999px', border: '1px solid var(--accent-primary)' }}>
            <Zap size={18} color="var(--accent-primary)" />
            <span style={{ color: 'var(--accent-primary)', fontSize: '0.9rem', fontWeight: 600 }}>Intelligent Pipeline</span>
          </div>
          <h2 style={{ fontSize: '2.8rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '1rem', lineHeight: 1.2 }}>
            Enterprise-Grade Lead Intelligence
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
            Watch as our AI pipeline transforms company data into actionable sales opportunities in seconds.
          </p>
        </div>

        {/* Timeline Steps */}
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          {steps.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: '2rem', marginBottom: '3rem', opacity: 0, animation: `fadeInUp 0.6s ease both`, animationDelay: `${i * 0.1}s` }}>
              {/* Left: Icon & Line */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', width: '80px', flexShrink: 0 }}>
                <div 
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: 'var(--radius-lg)',
                    background: `linear-gradient(135deg, ${step.color}20, ${step.color}10)`,
                    border: `2px solid ${step.color}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: step.color,
                    fontSize: '1.5rem',
                    zIndex: 2,
                    boxShadow: `0 0 20px ${step.color}30`,
                    position: 'relative'
                  }}
                >
                  {step.icon}
                </div>
                {i < steps.length - 1 && (
                  <div 
                    style={{
                      width: '3px',
                      height: '80px',
                      background: `linear-gradient(180deg, ${step.color}, var(--border-subtle))`,
                      marginTop: '1rem',
                      borderRadius: '3px'
                    }}
                  />
                )}
              </div>

              {/* Right: Content */}
              <div style={{ paddingTop: '0.5rem', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    {step.title}
                  </h3>
                  {i < 5 && (
                    <ArrowRight size={20} style={{ color: 'var(--border-subtle)', marginTop: '-0.2rem' }} />
                  )}
                </div>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div style={{ textAlign: 'center', marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border-subtle)' }}>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Ready to discover high-value leads? Start analyzing companies now.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-primary)', opacity: 0.7 }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-primary)', opacity: 0.5 }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-primary)', opacity: 0.3 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
