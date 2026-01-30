import React from 'react';

const Dashboard = ({ stats, threats }) => {
  const recentThreats = threats.slice(0, 5);
  const criticalCount = threats.filter(t => t.severity === 'critical').length;

  return (
    <div className="card">
      <h2>📊 Dashboard Overview</h2>
      
      <div className="stats-grid">
        <div className="stat-box">
          <h3>Total Threats Detected</h3>
          <div className="value">{stats.total}</div>
        </div>
        
        <div className="stat-box">
          <h3>Critical Threats</h3>
          <div className="value" style={{ color: '#ff3366' }}>{criticalCount}</div>
        </div>
        
        <div className="stat-box">
          <h3>Malware Detected</h3>
          <div className="value">{stats.malware}</div>
        </div>
        
        <div className="stat-box">
          <h3>Phishing Attempts</h3>
          <div className="value">{stats.phishing}</div>
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <h3 style={{ color: '#a0a0a0', marginBottom: '1rem' }}>System Status</h3>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00ff88', animation: 'pulse 2s infinite' }}></div>
            <span>AI Engine Active</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00ff88', animation: 'pulse 2s infinite' }}></div>
            <span>Real-time Monitoring</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00ff88', animation: 'pulse 2s infinite' }}></div>
            <span>Firebase Connected</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
