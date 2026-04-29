export function getSignalClass(value) {
  if (!value) return 'signal-low';
  const val = value.toLowerCase();
  if (['high', 'yes', 'recent', 'leader'].includes(val)) return 'signal-high';
  if (['medium', 'past', 'challenger'].includes(val)) return 'signal-medium';
  return 'signal-low';
}

export default function InsightCard({ icon, title, value, details, footer }) {
  const signalClass = getSignalClass(value);

  return (
    <div className="insight-card">
      <h4>{icon} {title}</h4>
      <div className={`signal-value ${signalClass}`}>{value || 'N/A'}</div>
      <p className="detail-text">{details || 'No details available.'}</p>
      {footer && <p className="confidence-text">{footer}</p>}
    </div>
  );
}
