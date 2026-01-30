import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ThreatStats = ({ stats }) => {
  const severityData = [
    { name: 'Critical', value: stats.bySeverity.critical || 0, fill: '#ff3366' },
    { name: 'High', value: stats.bySeverity.high || 0, fill: '#ff9933' },
    { name: 'Medium', value: stats.bySeverity.medium || 0, fill: '#ffcc00' },
    { name: 'Low', value: stats.bySeverity.low || 0, fill: '#00ff88' },
  ];

  const typeData = [
    { name: 'Malware', value: stats.malware || 0, fill: '#ff3366' },
    { name: 'Phishing', value: stats.phishing || 0, fill: '#ff9933' },
    { name: 'Unauthorized', value: stats.unauthorized || 0, fill: '#ffcc00' },
  ];

  return (
    <div className="card">
      <h2>📈 Threat Analytics</h2>
      
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ color: '#a0a0a0', marginBottom: '1rem' }}>By Severity</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={severityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="name" stroke="#a0a0a0" />
            <YAxis stroke="#a0a0a0" />
            <Tooltip 
              contentStyle={{ background: '#1a1a2e', border: '1px solid #00ff88' }}
              labelStyle={{ color: '#00ff88' }}
            />
            <Bar dataKey="value" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 style={{ color: '#a0a0a0', marginBottom: '1rem' }}>By Type</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={typeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="name" stroke="#a0a0a0" />
            <YAxis stroke="#a0a0a0" />
            <Tooltip 
              contentStyle={{ background: '#1a1a2e', border: '1px solid #00ff88' }}
              labelStyle={{ color: '#00ff88' }}
            />
            <Bar dataKey="value" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ThreatStats;
