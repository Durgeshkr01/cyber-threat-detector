class AnomalyDetector {
  constructor() {
    this.baselineMetrics = {
      avgPacketsPerSecond: 100,
      avgBandwidth: 1000000, // bytes
      avgConnections: 50,
      normalPorts: [80, 443, 22, 21, 25],
      normalProtocols: ['HTTP', 'HTTPS', 'SSH', 'FTP', 'SMTP']
    };
  }

  detectNetworkAnomaly(trafficData) {
    const {
      packetsPerSecond = 0,
      bandwidth = 0,
      activeConnections = 0,
      destinationPort = 80,
      protocol = 'HTTP',
      sourceIP = '',
      destinationIP = ''
    } = trafficData;

    let anomalyScore = 0;
    const anomalies = [];

    // Check packet rate anomaly
    if (packetsPerSecond > this.baselineMetrics.avgPacketsPerSecond * 5) {
      anomalyScore += 0.3;
      anomalies.push('Unusually high packet rate detected');
    }

    // Check bandwidth anomaly
    if (bandwidth > this.baselineMetrics.avgBandwidth * 10) {
      anomalyScore += 0.3;
      anomalies.push('Abnormal bandwidth usage detected');
    }

    // Check connection anomaly
    if (activeConnections > this.baselineMetrics.avgConnections * 3) {
      anomalyScore += 0.2;
      anomalies.push('Excessive concurrent connections');
    }

    // Check unusual port
    if (!this.baselineMetrics.normalPorts.includes(destinationPort)) {
      anomalyScore += 0.15;
      anomalies.push(`Unusual port access: ${destinationPort}`);
    }

    // Check unusual protocol
    if (!this.baselineMetrics.normalProtocols.includes(protocol)) {
      anomalyScore += 0.1;
      anomalies.push(`Unusual protocol: ${protocol}`);
    }

    // Check for potential DDoS patterns
    if (packetsPerSecond > 1000 && activeConnections > 200) {
      anomalyScore += 0.4;
      anomalies.push('Potential DDoS attack pattern');
    }

    const isAnomaly = anomalyScore > 0.4;

    return {
      isAnomaly,
      anomalyScore: (anomalyScore * 100).toFixed(2),
      severity: this.calculateSeverity(anomalyScore),
      anomalies,
      trafficData,
      timestamp: new Date().toISOString()
    };
  }

  detectBehaviorAnomaly(behaviorData) {
    const {
      dataExfiltrationAttempt = false,
      unusualDataTransfer = false,
      multipleFailedAuths = false,
      lateralMovement = false,
      privilegedCommandExecution = false
    } = behaviorData;

    let anomalyScore = 0;
    const anomalies = [];

    if (dataExfiltrationAttempt) {
      anomalyScore += 0.5;
      anomalies.push('Data exfiltration attempt detected');
    }

    if (unusualDataTransfer) {
      anomalyScore += 0.3;
      anomalies.push('Unusual data transfer pattern');
    }

    if (multipleFailedAuths) {
      anomalyScore += 0.25;
      anomalies.push('Multiple failed authentication attempts');
    }

    if (lateralMovement) {
      anomalyScore += 0.4;
      anomalies.push('Lateral movement detected');
    }

    if (privilegedCommandExecution) {
      anomalyScore += 0.35;
      anomalies.push('Privileged command execution');
    }

    const isAnomaly = anomalyScore > 0.4;

    return {
      isAnomaly,
      anomalyScore: (Math.min(anomalyScore, 1) * 100).toFixed(2),
      severity: this.calculateSeverity(anomalyScore),
      anomalies,
      behaviorData,
      timestamp: new Date().toISOString()
    };
  }

  calculateSeverity(score) {
    if (score > 0.8) return 'critical';
    if (score > 0.6) return 'high';
    if (score > 0.4) return 'medium';
    return 'low';
  }

  // Time-series analysis for pattern detection
  analyzeTimeSeriesPattern(dataPoints) {
    if (dataPoints.length < 10) {
      return { hasPattern: false, pattern: 'insufficient_data' };
    }

    const values = dataPoints.map(d => d.value);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    // Check for spikes
    const spikes = values.filter(v => v > avg + (2 * stdDev));
    
    if (spikes.length > values.length * 0.1) {
      return {
        hasPattern: true,
        pattern: 'spike_pattern',
        severity: 'high',
        description: 'Multiple unusual spikes detected in traffic pattern'
      };
    }

    // Check for gradual increase (potential slow attack)
    const isIncreasing = values.slice(-5).every((val, i, arr) => i === 0 || val >= arr[i - 1]);
    
    if (isIncreasing && values[values.length - 1] > avg * 1.5) {
      return {
        hasPattern: true,
        pattern: 'gradual_increase',
        severity: 'medium',
        description: 'Gradual increase in activity detected'
      };
    }

    return { hasPattern: false, pattern: 'normal' };
  }
}

module.exports = AnomalyDetector;
