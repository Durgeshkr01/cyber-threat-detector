import React, { useState, useEffect } from 'react';
import './ThreatHistory.css';

const ThreatHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/threats/history?limit=100');
      const data = await response.json();
      if (data.success) {
        setHistory(data.threats);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteThreat = async (threatId) => {
    if (!window.confirm('Are you sure you want to delete this threat?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/threats/${threatId}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      
      if (data.success) {
        setHistory(history.filter(t => t.id !== threatId));
      }
    } catch (error) {
      console.error('Error deleting threat:', error);
      alert('Failed to delete threat');
    }
  };

  const clearAllHistory = async () => {
    if (!window.confirm('Are you sure you want to clear ALL threat history? This cannot be undone!')) {
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/threats/clear-all', {
        method: 'DELETE'
      });
      const data = await response.json();
      
      if (data.success) {
        setHistory([]);
        alert('All threat history cleared successfully');
      }
    } catch (error) {
      console.error('Error clearing history:', error);
      alert('Failed to clear history');
    }
  };

  const getThreatIcon = (type) => {
    switch(type) {
      case 'malware': return '🦠';
      case 'phishing': return '🎣';
      case 'unauthorized_access': return '🔓';
      default: return '⚠️';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const filteredHistory = history.filter(threat => {
    const matchesFilter = filter === 'all' || threat.type === filter;
    const matchesSearch = searchTerm === '' || 
      threat.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      threat.severity?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="threat-history-container">
      <div className="history-header">
        <h2>📜 Threat History</h2>
        <button onClick={fetchHistory} className="refresh-btn" disabled={loading}>
          {loading ? '🔄 Loading...' : '🔄 Refresh'}
        </button>
      </div>

      <div className="history-controls">
        <div className="search-bar">
          <input
            type="text"
            placeholder="🔍 Search threats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-buttons">
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            All ({history.length})
          </button>
          <button 
            className={filter === 'malware' ? 'active' : ''} 
            onClick={() => setFilter('malware')}
          >
            🦠 Malware ({history.filter(t => t.type === 'malware').length})
          </button>
          <button 
            className={filter === 'phishing' ? 'active' : ''} 
            onClick={() => setFilter('phishing')}
          >
            🎣 Phishing ({history.filter(t => t.type === 'phishing').length})
          </button>
          <button 
            className={filter === 'unauthorized_access' ? 'active' : ''} 
            onClick={() => setFilter('unauthorized_access')}
          >
            🔓 Unauthorized ({history.filter(t => t.type === 'unauthorized_access').length})
          </button>
        </div>

        <button onClick={clearAllHistory} className="clear-all-btn" disabled={history.length === 0}>
          🗑️ Clear All History
        </button>
      </div>

      <div className="history-list">
        {filteredHistory.length === 0 ? (
          <div className="empty-history">
            <p>No threats found in history</p>
          </div>
        ) : (
          filteredHistory.map((threat) => (
            <div key={threat.id} className={`history-item severity-${threat.severity}`}>
              <div className="history-item-header">
                <div className="threat-info">
                  <span className="threat-icon">{getThreatIcon(threat.type)}</span>
                  <span className="threat-type-label">{threat.type?.replace('_', ' ').toUpperCase()}</span>
                  <span className={`severity-badge ${threat.severity}`}>{threat.severity}</span>
                </div>
                <button 
                  onClick={() => deleteThreat(threat.id)} 
                  className="delete-btn"
                  title="Delete this threat"
                >
                  🗑️
                </button>
              </div>

              <div className="history-item-body">
                <div className="confidence-bar-container">
                  <div className="confidence-label">Confidence: {threat.confidence}%</div>
                  <div className="confidence-bar">
                    <div 
                      className="confidence-fill" 
                      style={{ width: `${threat.confidence}%` }}
                    />
                  </div>
                </div>

                {threat.anomalies && threat.anomalies.length > 0 && (
                  <div className="anomalies-list">
                    <strong>Anomalies:</strong>
                    {threat.anomalies.map((anomaly, i) => (
                      <div key={i} className="anomaly-item">• {anomaly}</div>
                    ))}
                  </div>
                )}

                <div className="timestamp">
                  ⏰ {formatTimestamp(threat.timestamp)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="history-summary">
        Showing {filteredHistory.length} of {history.length} threats
      </div>
    </div>
  );
};

export default ThreatHistory;
