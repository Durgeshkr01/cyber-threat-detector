import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const NetworkMonitor = ({ trafficData }) => {
  const chartData = trafficData.slice(-15).map((data, index) => ({
    time: index,
    score: parseFloat(data.anomalyScore || 0),
    packets: data.trafficData?.packetsPerSecond || 0
  }));

  const latestAnomaly = trafficData[trafficData.length - 1];

  return (
    <div className="card">
      <h2>🌐 Network Traffic Monitor</h2>
      
      {latestAnomaly && (
        <div style={{ 
          background: latestAnomaly.isAnomaly ? 'rgba(255, 51, 102, 0.2)' : 'rgba(0, 255, 136, 0.2)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1rem',
          border: `1px solid ${latestAnomaly.isAnomaly ? '#ff3366' : '#00ff88'}`
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 'bold' }}>
              {latestAnomaly.isAnomaly ? '⚠️ Anomaly Detected' : '✅ Traffic Normal'}
            </span>
            <span className={`badge ${latestAnomaly.severity}`}>
              {latestAnomaly.anomalyScore}% Risk
            </span>
          </div>
          
          {latestAnomaly.anomalies && latestAnomaly.anomalies.length > 0 && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
              {latestAnomaly.anomalies.map((anomaly, i) => (
                <div key={i}>• {anomaly}</div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ color: '#a0a0a0', marginBottom: '0.5rem' }}>Anomaly Score Trend</h3>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="time" stroke="#a0a0a0" />
            <YAxis stroke="#a0a0a0" />
            <Tooltip 
              contentStyle={{ background: '#1a1a2e', border: '1px solid #00ff88' }}
              labelStyle={{ color: '#00ff88' }}
            />
            <Line type="monotone" dataKey="score" stroke="#ff3366" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {latestAnomaly?.trafficData && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', fontSize: '0.9rem' }}>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '4px' }}>
            <div style={{ color: '#a0a0a0' }}>Packets/sec</div>
            <div style={{ color: '#00ff88', fontWeight: 'bold' }}>
              {latestAnomaly.trafficData.packetsPerSecond}
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '4px' }}>
            <div style={{ color: '#a0a0a0' }}>Connections</div>
            <div style={{ color: '#00ff88', fontWeight: 'bold' }}>
              {latestAnomaly.trafficData.activeConnections}
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '4px' }}>
            <div style={{ color: '#a0a0a0' }}>Port</div>
            <div style={{ color: '#00ff88', fontWeight: 'bold' }}>
              {latestAnomaly.trafficData.destinationPort}
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '4px' }}>
            <div style={{ color: '#a0a0a0' }}>Protocol</div>
            <div style={{ color: '#00ff88', fontWeight: 'bold' }}>
              {latestAnomaly.trafficData.protocol}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkMonitor;
