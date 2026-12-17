function ReportPanel({
  reportRange,
  setReportRange,
  onExit,
  onDownload
}) {
  const ranges = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'year', label: 'This Year' },
  ];

  return (
    <div className="report-panel" style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      justifyContent: 'center',
      marginBottom: '20px',
      background: 'transparent',
      border: 'none',
      padding: 0
    }}>
      {ranges.map(range => (
        <button
          key={range.id}
          onClick={() => setReportRange(range.id)}
          className={`filter-btn ${reportRange === range.id ? "active" : ""}`}
          style={{
            border: '1px solid var(--glass-border)',
            background: reportRange === range.id ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.05)',
            padding: '10px 20px',
            borderRadius: 'var(--radius-md)'
          }}
        >
          {range.label}
        </button>
      ))}

      <button
        type="button"
        onClick={onDownload}
        className="btn-gradient"
        style={{ marginLeft: '10px' }}
      >
        ⬇️ Download PDF
      </button>

    </div>
  );
}

export default ReportPanel;
