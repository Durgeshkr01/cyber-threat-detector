import React from 'react';
import './FilterPanel.css';

const FilterPanel = ({ filters, onFilterChange }) => {
  const handleTypeChange = (type) => {
    onFilterChange({ ...filters, type });
  };

  const handleSeverityToggle = (severity) => {
    const newSeverities = filters.severities.includes(severity)
      ? filters.severities.filter(s => s !== severity)
      : [...filters.severities, severity];
    onFilterChange({ ...filters, severities: newSeverities });
  };

  const handleTimeRangeChange = (timeRange) => {
    onFilterChange({ ...filters, timeRange });
  };

  const handleSearchChange = (e) => {
    onFilterChange({ ...filters, searchTerm: e.target.value });
  };

  const clearFilters = () => {
    onFilterChange({
      type: 'all',
      severities: ['critical', 'high', 'medium', 'low'],
      timeRange: 'all',
      searchTerm: ''
    });
  };

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>🔍 Filters</h3>
        <button onClick={clearFilters} className="clear-btn">Clear All</button>
      </div>

      {/* Detection Type Filter */}
      <div className="filter-section">
        <label>Detection Type:</label>
        <select value={filters.type} onChange={(e) => handleTypeChange(e.target.value)}>
          <option value="all">All Threats</option>
          <option value="malware">Malware Only</option>
          <option value="phishing">Phishing Only</option>
          <option value="unauthorized_access">Unauthorized Access</option>
          <option value="network_anomaly">Network Anomaly</option>
          <option value="behavior_anomaly">Behavior Anomaly</option>
        </select>
      </div>

      {/* Severity Filter */}
      <div className="filter-section">
        <label>Severity Levels:</label>
        <div className="severity-toggles">
          <button
            className={`severity-btn critical ${filters.severities.includes('critical') ? 'active' : ''}`}
            onClick={() => handleSeverityToggle('critical')}
          >
            Critical
          </button>
          <button
            className={`severity-btn high ${filters.severities.includes('high') ? 'active' : ''}`}
            onClick={() => handleSeverityToggle('high')}
          >
            High
          </button>
          <button
            className={`severity-btn medium ${filters.severities.includes('medium') ? 'active' : ''}`}
            onClick={() => handleSeverityToggle('medium')}
          >
            Medium
          </button>
          <button
            className={`severity-btn low ${filters.severities.includes('low') ? 'active' : ''}`}
            onClick={() => handleSeverityToggle('low')}
          >
            Low
          </button>
        </div>
      </div>

      {/* Time Range Filter */}
      <div className="filter-section">
        <label>Time Range:</label>
        <select value={filters.timeRange} onChange={(e) => handleTimeRangeChange(e.target.value)}>
          <option value="1h">Last 1 Hour</option>
          <option value="6h">Last 6 Hours</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>

      {/* Search Filter */}
      <div className="filter-section">
        <label>Search:</label>
        <input
          type="text"
          placeholder="Search by IP, source, description..."
          value={filters.searchTerm}
          onChange={handleSearchChange}
          className="search-input"
        />
      </div>

      {/* Active Filters Count */}
      <div className="filter-summary">
        <small>
          Showing: {filters.type === 'all' ? 'All Types' : filters.type.replace('_', ' ').toUpperCase()} | 
          {' '}{filters.severities.length} Severity Level(s) | 
          {' '}{filters.timeRange === 'all' ? 'All Time' : filters.timeRange.toUpperCase()}
        </small>
      </div>
    </div>
  );
};

export default FilterPanel;
