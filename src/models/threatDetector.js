const { getDb } = require('../config/firebase');

// Simple ML-like scoring system (no external dependencies)
class ThreatDetector {
  constructor() {
    console.log('✅ Threat detection models initialized');
  }

  // Weighted scoring for malware detection
  async detectMalware(features) {
    const { fileSize = 0, executionAttempts = 0, systemCalls = 0, networkActivity = 0 } = features;
    
    // Calculate threat score based on weighted features
    const score = (
      fileSize * 0.25 +
      executionAttempts * 0.35 +
      systemCalls * 0.30 +
      networkActivity * 0.10
    );
    
    const confidence = score * 100;
    const isThreat = score > 0.5;

    const result = {
      type: 'malware',
      isThreat,
      confidence: confidence.toFixed(2),
      severity: this.calculateSeverity(score),
      timestamp: new Date().toISOString(),
      features
    };

    if (isThreat) {
      await this.logThreat(result);
    }

    return result;
  }

  // Weighted scoring for phishing detection
  async detectPhishing(features) {
    const { suspiciousLinks = 0, urgentLanguage = 0, spoofedDomain = 0, requestsCredentials = 0 } = features;
    
    const score = (
      suspiciousLinks * 0.30 +
      urgentLanguage * 0.20 +
      spoofedDomain * 0.25 +
      requestsCredentials * 0.25
    );
    
    const confidence = score * 100;
    const isThreat = score > 0.5;

    const result = {
      type: 'phishing',
      isThreat,
      confidence: confidence.toFixed(2),
      severity: this.calculateSeverity(score),
      timestamp: new Date().toISOString(),
      features
    };

    if (isThreat) {
      await this.logThreat(result);
    }

    return result;
  }

  async detectUnauthorizedAccess(accessData) {
    // Rule-based detection for unauthorized access
    const {
      failedLoginAttempts = 0,
      unusualTimeAccess = false,
      unknownLocation = false,
      privilegeEscalation = false,
      suspiciousIP = false
    } = accessData;

    let riskScore = 0;

    if (failedLoginAttempts > 3) riskScore += 0.3;
    if (unusualTimeAccess) riskScore += 0.2;
    if (unknownLocation) riskScore += 0.25;
    if (privilegeEscalation) riskScore += 0.4;
    if (suspiciousIP) riskScore += 0.35;

    const isThreat = riskScore > 0.5;
    const confidence = Math.min(riskScore * 100, 100);

    const result = {
      type: 'unauthorized_access',
      isThreat,
      confidence: confidence.toFixed(2),
      severity: this.calculateSeverity(riskScore),
      timestamp: new Date().toISOString(),
      accessData
    };

    if (isThreat) {
      await this.logThreat(result);
    }

    return result;
  }

  calculateSeverity(confidence) {
    if (confidence > 0.8) return 'critical';
    if (confidence > 0.6) return 'high';
    if (confidence > 0.4) return 'medium';
    return 'low';
  }

  async logThreat(threat) {
    try {
      // Skip Firestore, use only Realtime Database
      console.log('⚠️ Threat logged (Firestore disabled)');
    } catch (error) {
      console.error('Error logging threat:', error);
    }
  }

  async getThreatHistory(limit = 50) {
    try {
      // Return empty for now since Firestore is disabled
      return [];
    } catch (error) {
      console.error('Error fetching threat history:', error);
      return [];
    }
  }
}

module.exports = ThreatDetector;
