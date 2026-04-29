import { Search, RotateCcw } from 'lucide-react';

function getBadgeClass(category) {
  if (!category) return 'badge badge-low';
  if (category.includes('High')) return 'badge badge-high';
  if (category.includes('Medium')) return 'badge badge-medium';
  return 'badge badge-low';
}

export default function LeadHistory({ leads, onSelectLead }) {
  if (!leads || leads.length === 0) {
    return (
      <div className="empty-state" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-tertiary)' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
          <Search size={32} />
        </div>
        <p>No leads analyzed yet. Enter a company name to get started!</p>
      </div>
    );
  }

  return (
    <div className="fade-in-up" style={{ marginTop: '1rem' }}>
      <table className="history-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Score</th>
            <th>Category</th>
            <th>Date</th>
            <th style={{ width: '40px' }}></th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead, i) => (
            <tr 
              key={i} 
              style={{ 
                animationDelay: `${i * 0.05}s`,
                cursor: 'pointer',
                transition: 'var(--transition-base)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <td 
                style={{ cursor: 'pointer', fontWeight: 600 }}
                onClick={() => onSelectLead && onSelectLead(lead.company)}
              >
                {lead.company || 'N/A'}
              </td>
              <td onClick={() => onSelectLead && onSelectLead(lead.company)} style={{ cursor: 'pointer' }}>
                {lead.score ?? 'N/A'}
              </td>
              <td onClick={() => onSelectLead && onSelectLead(lead.company)} style={{ cursor: 'pointer' }}>
                <span className={`${getBadgeClass(lead.category)}`} style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                  {lead.category || 'N/A'}
                </span>
              </td>
              <td 
                style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem', cursor: 'pointer' }}
                onClick={() => onSelectLead && onSelectLead(lead.company)}
              >
                {lead.timestamp || '—'}
              </td>
              <td 
                style={{ textAlign: 'center', paddingRight: '1rem' }}
                onClick={() => onSelectLead && onSelectLead(lead.company)}
              >
                <RotateCcw size={14} style={{ color: 'var(--accent-primary)', opacity: 0.6 }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
