import React from 'react';

const AttackMap = ({ threats }) => {
  // Sample attack locations
  const attackLocations = [
    { country: 'China', lat: 35, long: 105, count: threats.filter(t => t.type === 'malware').length || 0 },
    { country: 'Russia', lat: 60, long: 100, count: threats.filter(t => t.type === 'phishing').length || 0 },
    { country: 'USA', lat: 40, long: -100, count: Math.floor(threats.length * 0.2) },
    { country: 'Brazil', lat: -10, long: -55, count: Math.floor(threats.length * 0.15) },
    { country: 'India', lat: 20, long: 77, count: Math.floor(threats.length * 0.1) },
  ];

  // Convert lat/long to SVG coordinates
  const mapPoint = (lat, long) => {
    const x = ((long + 180) * (800 / 360));
    const y = ((90 - lat) * (400 / 180));
    return { x, y };
  };

  return (
    <div className="card">
      <h2>🗺️ Global Threat Map</h2>
      <div style={{ position: 'relative', width: '100%', height: '400px', background: '#0a0a1a', borderRadius: '8px', overflow: 'hidden' }}>
        <svg width="100%" height="100%" viewBox="0 0 800 400">
          {/* World map grid */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0,255,136,0.1)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="800" height="400" fill="url(#grid)" />
          
          {/* Attack lines */}
          {attackLocations.map((loc, i) => {
            if (loc.count === 0) return null;
            const pos = mapPoint(loc.lat, loc.long);
            return (
              <g key={i}>
                {/* Pulsing circle */}
                <circle 
                  cx={pos.x} 
                  cy={pos.y} 
                  r="8" 
                  fill="#ff3366" 
                  opacity="0.6"
                >
                  <animate attributeName="r" from="8" to="20" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.6" to="0" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx={pos.x} cy={pos.y} r="6" fill="#ff3366" />
                
                {/* Attack count label */}
                <text 
                  x={pos.x} 
                  y={pos.y - 15} 
                  fill="#00ff88" 
                  fontSize="12" 
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {loc.count}
                </text>
                <text 
                  x={pos.x} 
                  y={pos.y + 25} 
                  fill="#a0a0a0" 
                  fontSize="10" 
                  textAnchor="middle"
                >
                  {loc.country}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      
      <div style={{ marginTop: '1rem', display: 'flex', gap: '2rem', fontSize: '0.9rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff3366' }}></div>
          <span>Active Threats</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00ff88' }}></div>
          <span>Threat Count</span>
        </div>
      </div>
    </div>
  );
};

export default AttackMap;
