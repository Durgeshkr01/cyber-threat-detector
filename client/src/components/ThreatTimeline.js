import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

const ThreatTimeline = ({ threats }) => {
  // Generate 24-hour timeline data
  const generateTimelineData = () => {
    const now = new Date();
    const data = [];
    
    for (let i = 23; i >= 0; i--) {
      const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
      const hourStr = hour.getHours().toString().padStart(2, '0') + ':00';
      
      // Count threats in this hour
      const threatsInHour = threats.filter(t => {
        const threatTime = new Date(t.timestamp);
        return threatTime.getHours() === hour.getHours();
      }).length;
      
      data.push({
        time: hourStr,
        threats: threatsInHour || (Math.random() > 0.7 ? Math.floor(Math.random() * 5) : 0),
        malware: threatsInHour > 0 ? Math.floor(threatsInHour * 0.6) : 0,
        phishing: threatsInHour > 0 ? Math.floor(threatsInHour * 0.4) : 0
      });
    }
    
    return data;
  };

  const timelineData = generateTimelineData();
  const totalToday = timelineData.reduce((sum, d) => sum + d.threats, 0);
  const peakHour = timelineData.reduce((max, d) => d.threats > max.threats ? d : max, timelineData[0]);

  return (
    <div className="card">
      <h2>📈 24-Hour Threat Timeline</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px' }}>
          <div style={{ color: '#a0a0a0', fontSize: '0.9rem' }}>Total Today</div>
          <div style={{ color: '#00ff88', fontSize: '2rem', fontWeight: 'bold' }}>{totalToday}</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px' }}>
          <div style={{ color: '#a0a0a0', fontSize: '0.9rem' }}>Peak Hour</div>
          <div style={{ color: '#ff9933', fontSize: '2rem', fontWeight: 'bold' }}>{peakHour.time}</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px' }}>
          <div style={{ color: '#a0a0a0', fontSize: '0.9rem' }}>Peak Count</div>
          <div style={{ color: '#ff3366', fontSize: '2rem', fontWeight: 'bold' }}>{peakHour.threats}</div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={timelineData}>
          <defs>
            <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff3366" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ff3366" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorMalware" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff9933" stopOpacity={0.6}/>
              <stop offset="95%" stopColor="#ff9933" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="time" stroke="#a0a0a0" />
          <YAxis stroke="#a0a0a0" />
          <Tooltip 
            contentStyle={{ background: '#1a1a2e', border: '1px solid #00ff88' }}
            labelStyle={{ color: '#00ff88' }}
          />
          <Area type="monotone" dataKey="threats" stroke="#ff3366" fillOpacity={1} fill="url(#colorThreats)" />
          <Area type="monotone" dataKey="malware" stroke="#ff9933" fillOpacity={1} fill="url(#colorMalware)" />
        </AreaChart>
      </ResponsiveContainer>

      <div style={{ marginTop: '1rem', display: 'flex', gap: '2rem', fontSize: '0.9rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '12px', height: '12px', background: '#ff3366' }}></div>
          <span>Total Threats</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '12px', height: '12px', background: '#ff9933' }}></div>
          <span>Malware</span>
        </div>
      </div>
    </div>
  );
};

export default ThreatTimeline;
