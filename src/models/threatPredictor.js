/**
 * Threat Prediction Model
 * Predicts future threats based on historical trends
 */
class ThreatPredictor {
  constructor() {
    this.historicalData = [];
    this.trendData = new Map();
    this.predictionWindow = 3600000; // 1 hour prediction window
  }

  /**
   * Add threat data for analysis
   */
  addThreatData(threat) {
    this.historicalData.push({
      ...threat,
      timestamp: threat.timestamp || Date.now()
    });

    // Keep only last 7 days
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    this.historicalData = this.historicalData.filter(t => t.timestamp > sevenDaysAgo);

    // Update trends
    this.updateTrends();
  }

  /**
   * Update trend analysis
   */
  updateTrends() {
    const hourlyBuckets = this.groupByTimeWindow(3600000); // 1 hour buckets
    
    for (const [threatType, buckets] of Object.entries(hourlyBuckets)) {
      if (!this.trendData.has(threatType)) {
        this.trendData.set(threatType, {
          shortTerm: [], // 24 hours
          mediumTerm: [], // 7 days
          velocity: 0,
          acceleration: 0
        });
      }

      const trend = this.trendData.get(threatType);
      trend.shortTerm = buckets.slice(-24); // Last 24 hours
      trend.mediumTerm = buckets;
      
      // Calculate velocity (rate of change)
      trend.velocity = this.calculateVelocity(trend.shortTerm);
      
      // Calculate acceleration (change in velocity)
      trend.acceleration = this.calculateAcceleration(trend.shortTerm);
    }
  }

  /**
   * Group threats by time windows
   */
  groupByTimeWindow(windowSize) {
    const buckets = {};
    
    this.historicalData.forEach(threat => {
      const bucketTime = Math.floor(threat.timestamp / windowSize) * windowSize;
      const threatType = threat.type || 'unknown';
      
      if (!buckets[threatType]) {
        buckets[threatType] = {};
      }
      
      if (!buckets[threatType][bucketTime]) {
        buckets[threatType][bucketTime] = {
          count: 0,
          totalSeverity: 0,
          threats: []
        };
      }
      
      buckets[threatType][bucketTime].count++;
      buckets[threatType][bucketTime].totalSeverity += threat.severity || 0;
      buckets[threatType][bucketTime].threats.push(threat);
    });

    // Convert to arrays
    const result = {};
    for (const [type, timeBuckets] of Object.entries(buckets)) {
      result[type] = Object.entries(timeBuckets)
        .sort((a, b) => a[0] - b[0])
        .map(([time, data]) => ({
          timestamp: parseInt(time),
          count: data.count,
          avgSeverity: data.totalSeverity / data.count,
          threats: data.threats
        }));
    }
    
    return result;
  }

  /**
   * Calculate velocity (first derivative)
   */
  calculateVelocity(dataPoints) {
    if (dataPoints.length < 2) return 0;
    
    const recent = dataPoints.slice(-3); // Last 3 points
    let totalChange = 0;
    
    for (let i = 1; i < recent.length; i++) {
      totalChange += (recent[i].count - recent[i - 1].count);
    }
    
    return totalChange / (recent.length - 1);
  }

  /**
   * Calculate acceleration (second derivative)
   */
  calculateAcceleration(dataPoints) {
    if (dataPoints.length < 3) return 0;
    
    const velocities = [];
    for (let i = 1; i < dataPoints.length; i++) {
      velocities.push(dataPoints[i].count - dataPoints[i - 1].count);
    }
    
    let totalChange = 0;
    for (let i = 1; i < velocities.length; i++) {
      totalChange += (velocities[i] - velocities[i - 1]);
    }
    
    return totalChange / (velocities.length - 1);
  }

  /**
   * Predict threats for the next time window
   */
  predictThreats(hoursAhead = 1) {
    const predictions = [];
    
    for (const [threatType, trend] of this.trendData.entries()) {
      if (trend.shortTerm.length < 3) continue;
      
      const lastCount = trend.shortTerm[trend.shortTerm.length - 1].count;
      const lastSeverity = trend.shortTerm[trend.shortTerm.length - 1].avgSeverity;
      
      // Linear prediction using velocity and acceleration
      const predictedCount = Math.max(0, Math.round(
        lastCount + (trend.velocity * hoursAhead) + (0.5 * trend.acceleration * hoursAhead * hoursAhead)
      ));
      
      // Predict severity trend
      const severityTrend = this.calculateSeverityTrend(trend.shortTerm);
      const predictedSeverity = Math.max(0, Math.min(5, lastSeverity + (severityTrend * hoursAhead)));
      
      // Calculate confidence based on data consistency
      const confidence = this.calculatePredictionConfidence(trend.shortTerm);
      
      // Risk score
      const riskScore = (predictedCount * predictedSeverity * confidence) / 100;
      
      predictions.push({
        threatType,
        predictedCount,
        predictedSeverity,
        confidence,
        riskScore,
        velocity: trend.velocity,
        acceleration: trend.acceleration,
        hoursAhead,
        timestamp: Date.now() + (hoursAhead * 3600000),
        alert: riskScore > 5 ? 'high' : riskScore > 2 ? 'medium' : 'low'
      });
    }
    
    // Sort by risk score
    return predictions.sort((a, b) => b.riskScore - a.riskScore);
  }

  /**
   * Calculate severity trend
   */
  calculateSeverityTrend(dataPoints) {
    if (dataPoints.length < 2) return 0;
    
    const recent = dataPoints.slice(-5); // Last 5 points
    let totalChange = 0;
    
    for (let i = 1; i < recent.length; i++) {
      totalChange += (recent[i].avgSeverity - recent[i - 1].avgSeverity);
    }
    
    return totalChange / (recent.length - 1);
  }

  /**
   * Calculate prediction confidence
   */
  calculatePredictionConfidence(dataPoints) {
    if (dataPoints.length < 3) return 0.3;
    
    // Calculate variance in the data
    const counts = dataPoints.map(d => d.count);
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance = counts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / counts.length;
    const stdDev = Math.sqrt(variance);
    
    // Lower variance = higher confidence
    const coefficientOfVariation = mean > 0 ? stdDev / mean : 1;
    const confidence = Math.max(0, Math.min(1, 1 - coefficientOfVariation));
    
    return confidence;
  }

  /**
   * Detect anomalous predictions
   */
  detectAnomalies() {
    const predictions = this.predictThreats(1);
    const anomalies = [];
    
    predictions.forEach(pred => {
      const trend = this.trendData.get(pred.threatType);
      const recentAvg = trend.shortTerm.slice(-6).reduce((sum, d) => sum + d.count, 0) / 6;
      
      // Anomaly if predicted count is 2x or more than recent average
      if (pred.predictedCount > recentAvg * 2 && pred.confidence > 0.5) {
        anomalies.push({
          ...pred,
          anomalyType: 'spike',
          expectedCount: Math.round(recentAvg),
          deviation: ((pred.predictedCount - recentAvg) / recentAvg * 100).toFixed(1) + '%'
        });
      }
    });
    
    return anomalies;
  }

  /**
   * Get threat forecast for multiple time periods
   */
  getForecast(periods = [1, 3, 6, 12, 24]) {
    const forecast = {};
    
    periods.forEach(hours => {
      forecast[`${hours}h`] = this.predictThreats(hours);
    });
    
    return forecast;
  }

  /**
   * Get overall threat level prediction
   */
  getOverallThreatLevel() {
    const predictions = this.predictThreats(1);
    
    if (predictions.length === 0) {
      return { level: 'low', score: 0, message: 'Insufficient data for prediction' };
    }
    
    const totalRisk = predictions.reduce((sum, p) => sum + p.riskScore, 0);
    const avgRisk = totalRisk / predictions.length;
    
    let level, message;
    if (avgRisk > 7) {
      level = 'critical';
      message = 'Multiple high-risk threats predicted in the next hour';
    } else if (avgRisk > 4) {
      level = 'high';
      message = 'Elevated threat activity expected';
    } else if (avgRisk > 2) {
      level = 'medium';
      message = 'Moderate threat activity expected';
    } else {
      level = 'low';
      message = 'Low threat activity expected';
    }
    
    return {
      level,
      score: avgRisk,
      message,
      predictions: predictions.slice(0, 5), // Top 5 threats
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = ThreatPredictor;
