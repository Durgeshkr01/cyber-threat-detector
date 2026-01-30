import React from 'react';

const ThreatList = ({ threats }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const getThreatIcon = (type) => {
    switch(type) {
      case 'malware': return '🦠';
      case 'phishing': return '🎣';
      case 'unauthorized_access': return '🔓';
      default: return '⚠️';
    }
  };

  return (
    <div className="card">
      <h2>🚨 Live Threat Feed</h2>
      
      <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
        {threats.length === 0 ? (
          <div className="empty-state">
            <p>No threats detected yet. System is monitoring...</p>
          </div>
        ) : (
          threats.map((threat, index) => (
            <div key={threat.id || index} className={`threat-item ${threat.severity}`}>
              <div className="threat-header">
                <span className="threat-type">
                  {getThreatIcon(threat.type)} {threat.type?.replace('_', ' ')}
                </span>
                <span className={`badge ${threat.severity}`}>{threat.severity}</span>
              </div>
              
              <div className="threat-confidence">
                Confidence: {threat.confidence}%
              </div>
              
              {threat.anomalies && threat.anomalies.length > 0 && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#ff9933' }}>
                  {threat.anomalies.map((anomaly, i) => (
                    <div key={i}>• {anomaly}</div>
                  ))}
                </div>
              )}
              
              <div className="threat-time">
                {formatTime(threat.timestamp)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ThreatList;
