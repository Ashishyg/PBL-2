import { useState, useMemo } from 'react';
import { Search, RotateCcw, Download, ArrowUpDown, Filter } from 'lucide-react';

function getBadgeClass(category) {
  if (!category) return 'badge badge-low';
  if (category.includes('High')) return 'badge badge-high';
  if (category.includes('Medium')) return 'badge badge-medium';
  return 'badge badge-low';
}

export default function LeadHistory({ leads, onSelectLead }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'timestamp', direction: 'desc' });

  const filteredAndSortedLeads = useMemo(() => {
    if (!leads) return [];
    
    // Filter
    let filtered = leads.filter(lead => {
      const matchesSearch = lead.company && lead.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || (lead.category && lead.category.includes(categoryFilter));
      return matchesSearch && matchesCategory;
    });

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      
      if (sortConfig.key === 'score') {
        aVal = aVal || 0;
        bVal = bVal || 0;
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [leads, searchTerm, categoryFilter, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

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

  const handleExportCSV = () => {
    if (!filteredAndSortedLeads || filteredAndSortedLeads.length === 0) return;
    
    // Create CSV header
    let csvContent = "Company,Score,Category,Date\n";
    
    // Add rows
    filteredAndSortedLeads.forEach(lead => {
      const company = `"${(lead.company || '').replace(/"/g, '""')}"`;
      const score = lead.score || '';
      const category = `"${(lead.category || '').replace(/"/g, '""')}"`;
      const date = `"${(lead.timestamp || '').replace(/"/g, '""')}"`;
      
      csvContent += `${company},${score},${category},${date}\n`;
    });

    // Create a Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "leads_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fade-in-up" style={{ marginTop: '1rem' }}>
      
      {/* Controls Bar */}
      <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '1rem', flex: 1, minWidth: '300px' }}>
            <div className="form-group" style={{ margin: 0, flex: 2 }}>
                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                    <input 
                        className="form-input" 
                        placeholder="Search companies..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ paddingLeft: '36px', margin: 0 }}
                    />
                </div>
            </div>
            <div className="form-group" style={{ margin: 0, flex: 1 }}>
                <select 
                    className="form-input" 
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    style={{ margin: 0, appearance: 'auto' }}
                >
                    <option value="All">All Categories</option>
                    <option value="High">High Value</option>
                    <option value="Medium">Medium Value</option>
                    <option value="Low">Low Value</option>
                </select>
            </div>
        </div>
        <button className="btn-secondary" onClick={handleExportCSV} style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
          <Download size={14} /> Export to CSV
        </button>
      </div>

      <table className="history-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('company')} style={{ cursor: 'pointer' }}>
              Company {sortConfig.key === 'company' && <ArrowUpDown size={12} style={{marginLeft:'4px', opacity: 0.5}}/>}
            </th>
            <th onClick={() => handleSort('score')} style={{ cursor: 'pointer' }}>
              Score {sortConfig.key === 'score' && <ArrowUpDown size={12} style={{marginLeft:'4px', opacity: 0.5}}/>}
            </th>
            <th onClick={() => handleSort('category')} style={{ cursor: 'pointer' }}>
              Category {sortConfig.key === 'category' && <ArrowUpDown size={12} style={{marginLeft:'4px', opacity: 0.5}}/>}
            </th>
            <th onClick={() => handleSort('timestamp')} style={{ cursor: 'pointer' }}>
              Date {sortConfig.key === 'timestamp' && <ArrowUpDown size={12} style={{marginLeft:'4px', opacity: 0.5}}/>}
            </th>
            <th style={{ width: '40px' }}></th>
          </tr>
        </thead>
        <tbody>
          {filteredAndSortedLeads.length === 0 ? (
             <tr>
                 <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '2rem' }}>No leads match your criteria.</td>
             </tr>
          ) : (
             filteredAndSortedLeads.map((lead, i) => (
                <tr 
                  key={i} 
                  style={{ 
                    animationDelay: `${Math.min(i * 0.05, 0.5)}s`,
                    cursor: 'pointer',
                    transition: 'var(--transition-base)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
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
              ))
          )}
        </tbody>
      </table>
    </div>
  );
}
