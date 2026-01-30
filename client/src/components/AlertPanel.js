import React from 'react';

const AlertPanel = ({ alerts }) => {
  if (alerts.length === 0) return null;

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="alert-panel">
      <h3 style={{ marginBottom: '0.5rem', color: '#ff3366' }}>🔔 Recent Alerts</h3>
      {alerts.slice(0, 5).map((alert) => (
        <div key={alert.id} className="alert-item">
          <span>{alert.message}</span>
          <span style={{ fontSize: '0.85rem', color: '#a0a0a0' }}>
            {formatTime(alert.timestamp)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default AlertPanel;
