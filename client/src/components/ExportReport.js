import React from 'react';

const ExportReport = ({ threats, stats }) => {
  const generateReport = (format) => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      summary: stats,
      threats: threats.slice(0, 50),
      topThreats: threats.filter(t => t.severity === 'critical' || t.severity === 'high')
    };

    if (format === 'json') {
      const dataStr = JSON.stringify(reportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = `threat-report-${Date.now()}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } else if (format === 'csv') {
      let csv = 'Type,Severity,Confidence,Timestamp\n';
      threats.forEach(t => {
        csv += `${t.type},${t.severity},${t.confidence}%,${t.timestamp}\n`;
      });
      
      const dataUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
      const exportFileDefaultName = `threat-report-${Date.now()}.csv`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } else if (format === 'html') {
      const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Cybersecurity Threat Report</title>
  <style>
    body { font-family: Arial; background: #0f0c29; color: #fff; padding: 2rem; }
    h1 { color: #00ff88; }
    .summary { background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px; margin: 1rem 0; }
    .threat { background: rgba(0,0,0,0.5); padding: 1rem; margin: 0.5rem 0; border-radius: 4px; border-left: 4px solid #ff3366; }
    .critical { border-left-color: #ff3366; }
    .high { border-left-color: #ff9933; }
    .medium { border-left-color: #ffcc00; }
    .low { border-left-color: #00ff88; }
  </style>
</head>
<body>
  <h1>🛡️ Cybersecurity Threat Detection Report</h1>
  <p>Generated: ${new Date().toLocaleString()}</p>
  
  <div class="summary">
    <h2>Summary</h2>
    <p>Total Threats: ${stats.total}</p>
    <p>Malware: ${stats.malware}</p>
    <p>Phishing: ${stats.phishing}</p>
    <p>Critical: ${stats.bySeverity.critical}</p>
    <p>High: ${stats.bySeverity.high}</p>
  </div>
  
  <h2>Detected Threats</h2>
  ${threats.slice(0, 20).map(t => `
    <div class="threat ${t.severity}">
      <strong>${t.type.toUpperCase()}</strong> - ${t.severity.toUpperCase()}<br>
      Confidence: ${t.confidence}%<br>
      Time: ${new Date(t.timestamp).toLocaleString()}
    </div>
  `).join('')}
  
  <p style="margin-top: 2rem; color: #a0a0a0;">
    Powered by Firebase, TensorFlow.js & React | Hackathon 2026
  </p>
</body>
</html>
      `;
      
      const dataUri = 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
      const exportFileDefaultName = `threat-report-${Date.now()}.html`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    }
  };

  return (
    <div className="card">
      <h2>📄 Export Threat Report</h2>
      <p style={{ color: '#a0a0a0', marginBottom: '1.5rem' }}>
        Download comprehensive threat analysis reports in multiple formats
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
        <button 
          onClick={() => generateReport('json')}
          style={{
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            border: 'none',
            padding: '1rem',
            borderRadius: '8px',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
        >
          📊 JSON Report
        </button>

        <button 
          onClick={() => generateReport('csv')}
          style={{
            background: 'linear-gradient(135deg, #f093fb, #f5576c)',
            border: 'none',
            padding: '1rem',
            borderRadius: '8px',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
        >
          📈 CSV Export
        </button>

        <button 
          onClick={() => generateReport('html')}
          style={{
            background: 'linear-gradient(135deg, #4facfe, #00f2fe)',
            border: 'none',
            padding: '1rem',
            borderRadius: '8px',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
        >
          🌐 HTML Report
        </button>
      </div>

      <div style={{ 
        marginTop: '1.5rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1rem',
        fontSize: '0.85rem'
      }}>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.75rem', borderRadius: '4px', textAlign: 'center' }}>
          <div style={{ color: '#a0a0a0' }}>Total Threats</div>
          <div style={{ color: '#00ff88', fontSize: '1.5rem', fontWeight: 'bold' }}>{threats.length}</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.75rem', borderRadius: '4px', textAlign: 'center' }}>
          <div style={{ color: '#a0a0a0' }}>Report Items</div>
          <div style={{ color: '#00d4ff', fontSize: '1.5rem', fontWeight: 'bold' }}>{Math.min(threats.length, 50)}</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.75rem', borderRadius: '4px', textAlign: 'center' }}>
          <div style={{ color: '#a0a0a0' }}>Format Options</div>
          <div style={{ color: '#ff9933', fontSize: '1.5rem', fontWeight: 'bold' }}>3</div>
        </div>
      </div>
    </div>
  );
};

export default ExportReport;
