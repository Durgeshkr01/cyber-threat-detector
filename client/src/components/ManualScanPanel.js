import React, { useState } from 'react';
import './ManualScanPanel.css';

const ManualScanPanel = ({ onScan, scanning }) => {
  const [scanType, setScanType] = useState('all');

  const scanButtons = [
    { type: 'all', label: '🔍 Run All Scans', color: '#3b82f6', icon: '⚡' },
    { type: 'malware', label: '🦠 Check Malware', color: '#dc2626', icon: '🛡️' },
    { type: 'phishing', label: '🎣 Check Phishing', color: '#f97316', icon: '🔒' },
    { type: 'unauthorized', label: '🚫 Check Unauthorized Access', color: '#eab308', icon: '🔐' },
    { type: 'network', label: '🌐 Check Network Anomaly', color: '#22c55e', icon: '📡' }
  ];

  const handleScan = (type) => {
    setScanType(type);
    onScan(type);
  };

  return (
    <div className="manual-scan-panel">
      <div className="scan-header">
        <h3>🎯 Manual Detection Scans</h3>
        <p>Choose specific detection type or run all scans</p>
      </div>

      <div className="scan-buttons-grid">
        {scanButtons.map(btn => (
          <button
            key={btn.type}
            onClick={() => handleScan(btn.type)}
            disabled={scanning}
            className={`scan-btn ${scanning && scanType === btn.type ? 'scanning' : ''}`}
            style={{ '--btn-color': btn.color }}
          >
            <span className="btn-icon">{btn.icon}</span>
            <span className="btn-label">{btn.label}</span>
            {scanning && scanType === btn.type && (
              <span className="scanning-indicator">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </span>
            )}
          </button>
        ))}
      </div>

      {scanning && (
        <div className="scan-status">
          <div className="status-bar">
            <div className="status-progress"></div>
          </div>
          <p>Scanning in progress... Analyzing {scanType === 'all' ? 'all threats' : scanType}</p>
        </div>
      )}
    </div>
  );
};

export default ManualScanPanel;
