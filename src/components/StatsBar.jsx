function StatsBar({ completed, pending, missed }) {
  return (
    <div className="stats-container">
      <div className="stat-card completed">
        <span className="stat-label">Completed</span>
        <span className="stat-value">{completed}</span>
      </div>
      <div className="stat-card pending">
        <span className="stat-label">Pending</span>
        <span className="stat-value">{pending}</span>
      </div>
      <div className="stat-card missed">
        <span className="stat-label">Missed</span>
        <span className="stat-value">{missed}</span>
      </div>
    </div>
  );
}

export default StatsBar;
