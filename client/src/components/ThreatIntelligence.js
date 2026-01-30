import React from 'react';

const ThreatIntelligence = () => {
  const intelligenceFeeds = [
    {
      id: 1,
      title: 'New Ransomware Campaign Detected',
      source: 'CISA',
      severity: 'critical',
      timestamp: '2 hours ago',
      description: 'BlackCat ransomware targeting healthcare sector'
    },
    {
      id: 2,
      title: 'Zero-Day Vulnerability in Chrome',
      source: 'Google Security',
      severity: 'high',
      timestamp: '5 hours ago',
      description: 'CVE-2026-1234: Remote code execution vulnerability'
    },
    {
      id: 3,
      title: 'Phishing Campaign Targeting Banks',
      source: 'FBI Cyber Division',
      severity: 'high',
      timestamp: '8 hours ago',
      description: 'Sophisticated email phishing targeting financial institutions'
    },
    {
      id: 4,
      title: 'IoT Botnet Activity Increased',
      source: 'Shodan',
      severity: 'medium',
      timestamp: '12 hours ago',
      description: 'Mirai variant targeting smart devices'
    },
    {
      id: 5,
      title: 'Critical Windows Update Available',
      source: 'Microsoft Security',
      severity: 'critical',
      timestamp: '1 day ago',
      description: 'Patch Tuesday: Multiple critical vulnerabilities fixed'
    }
  ];

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'critical': return '#ff3366';
      case 'high': return '#ff9933';
      case 'medium': return '#ffcc00';
      default: return '#00ff88';
    }
  };

  return (
    <div className="card">
      <h2>🔍 Threat Intelligence Feed</h2>
      <p style={{ color: '#a0a0a0', fontSize: '0.9rem', marginBottom: '1rem' }}>
        Latest security threats and vulnerabilities from trusted sources
      </p>

      <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {intelligenceFeeds.map((feed) => (
          <div 
            key={feed.id}
            style={{
              background: 'rgba(0,0,0,0.4)',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1rem',
              borderLeft: `4px solid ${getSeverityColor(feed.severity)}`,
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.6)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.4)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <h3 style={{ color: '#fff', fontSize: '1rem', margin: 0 }}>{feed.title}</h3>
              <span 
                className="badge" 
                style={{ 
                  background: getSeverityColor(feed.severity),
                  color: feed.severity === 'medium' ? '#000' : '#fff'
                }}
              >
                {feed.severity}
              </span>
            </div>
            
            <p style={{ color: '#a0a0a0', fontSize: '0.9rem', margin: '0.5rem 0' }}>
              {feed.description}
            </p>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              <span style={{ color: '#00d4ff' }}>📡 {feed.source}</span>
              <span style={{ color: '#a0a0a0' }}>🕒 {feed.timestamp}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ 
        marginTop: '1rem', 
        padding: '0.75rem', 
        background: 'rgba(0,255,136,0.1)', 
        borderRadius: '8px',
        border: '1px solid rgba(0,255,136,0.3)',
        fontSize: '0.85rem',
        color: '#00ff88'
      }}>
        ℹ️ Intelligence feeds updated every 30 minutes from CISA, FBI, and industry sources
      </div>
    </div>
  );
};

export default ThreatIntelligence;
