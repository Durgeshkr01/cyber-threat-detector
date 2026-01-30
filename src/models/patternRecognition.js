/**
 * Pattern Recognition Engine
 * Identifies attack patterns and sequences
 */
class PatternRecognition {
  constructor() {
    this.patterns = new Map();
    this.sequences = [];
    this.knownAttackPatterns = this.initializeKnownPatterns();
  }

  /**
   * Initialize known attack patterns
   */
  initializeKnownPatterns() {
    return {
      // DDoS patterns
      ddos_flood: {
        name: 'DDoS Flood Attack',
        indicators: ['high_connection_rate', 'same_source', 'low_payload'],
        threshold: 0.8,
        severity: 'critical'
      },
      
      // Brute force patterns
      brute_force: {
        name: 'Brute Force Attack',
        indicators: ['multiple_failed_logins', 'same_username', 'different_ips'],
        threshold: 0.75,
        severity: 'high'
      },
      
      // Port scanning patterns
      port_scan: {
        name: 'Port Scanning',
        indicators: ['sequential_ports', 'rapid_connections', 'connection_failures'],
        threshold: 0.7,
        severity: 'medium'
      },
      
      // SQL injection patterns
      sql_injection: {
        name: 'SQL Injection Attempt',
        indicators: ['sql_keywords', 'special_characters', 'url_manipulation'],
        threshold: 0.85,
        severity: 'critical'
      },
      
      // XSS patterns
      xss_attack: {
        name: 'Cross-Site Scripting',
        indicators: ['script_tags', 'javascript_events', 'encoded_payload'],
        threshold: 0.8,
        severity: 'high'
      },
      
      // Ransomware patterns
      ransomware: {
        name: 'Ransomware Activity',
        indicators: ['file_encryption', 'extension_changes', 'ransom_note'],
        threshold: 0.9,
        severity: 'critical'
      },
      
      // Data exfiltration
      data_exfiltration: {
        name: 'Data Exfiltration',
        indicators: ['large_uploads', 'unusual_hours', 'encrypted_traffic'],
        threshold: 0.75,
        severity: 'critical'
      },
      
      // Lateral movement
      lateral_movement: {
        name: 'Lateral Movement',
        indicators: ['admin_tools', 'credential_access', 'remote_execution'],
        threshold: 0.8,
        severity: 'high'
      }
    };
  }

  /**
   * Analyze event for patterns
   */
  analyzeEvent(event) {
    const detectedPatterns = [];
    
    for (const [patternId, pattern] of Object.entries(this.knownAttackPatterns)) {
      const matchScore = this.calculatePatternMatch(event, pattern);
      
      if (matchScore >= pattern.threshold) {
        detectedPatterns.push({
          id: patternId,
          name: pattern.name,
          matchScore,
          severity: pattern.severity,
          confidence: matchScore,
          indicators: pattern.indicators,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Store in sequence for temporal analysis
    this.sequences.push({
      event,
      patterns: detectedPatterns,
      timestamp: Date.now()
    });

    // Keep only last 1000 events
    if (this.sequences.length > 1000) {
      this.sequences.shift();
    }

    return detectedPatterns;
  }

  /**
   * Calculate pattern match score
   */
  calculatePatternMatch(event, pattern) {
    let matchedIndicators = 0;
    const totalIndicators = pattern.indicators.length;

    pattern.indicators.forEach(indicator => {
      if (this.checkIndicator(event, indicator)) {
        matchedIndicators++;
      }
    });

    return matchedIndicators / totalIndicators;
  }

  /**
   * Check if event matches an indicator
   */
  checkIndicator(event, indicator) {
    switch (indicator) {
      case 'high_connection_rate':
        return event.connectionRate > 100;
      
      case 'same_source':
        return event.uniqueSources < 3;
      
      case 'low_payload':
        return event.payloadSize < 100;
      
      case 'multiple_failed_logins':
        return event.failedAttempts > 5;
      
      case 'same_username':
        return event.targetedAccounts && event.targetedAccounts.length === 1;
      
      case 'different_ips':
        return event.uniqueIPs > 3;
      
      case 'sequential_ports':
        return event.portSequential === true;
      
      case 'rapid_connections':
        return event.connectionInterval < 100;
      
      case 'connection_failures':
        return event.failureRate > 0.7;
      
      case 'sql_keywords':
        return /SELECT|UNION|DROP|INSERT|UPDATE|DELETE/i.test(event.payload || '');
      
      case 'special_characters':
        return /['"|;-]/.test(event.payload || '');
      
      case 'url_manipulation':
        return event.urlModified === true;
      
      case 'script_tags':
        return /<script|javascript:|onerror=/i.test(event.payload || '');
      
      case 'javascript_events':
        return /on\w+=/i.test(event.payload || '');
      
      case 'encoded_payload':
        return /%3C|%3E|&#/.test(event.payload || '');
      
      case 'file_encryption':
        return event.filesEncrypted > 0;
      
      case 'extension_changes':
        return event.extensionChanges > 5;
      
      case 'ransom_note':
        return event.ransomNoteDetected === true;
      
      case 'large_uploads':
        return event.uploadSize > 100000000; // 100MB
      
      case 'unusual_hours':
        const hour = new Date().getHours();
        return hour < 6 || hour > 22;
      
      case 'encrypted_traffic':
        return event.trafficEncrypted === true;
      
      case 'admin_tools':
        return /psexec|wmic|powershell/i.test(event.processName || '');
      
      case 'credential_access':
        return event.credentialAccess === true;
      
      case 'remote_execution':
        return event.remoteExecution === true;
      
      default:
        return false;
    }
  }

  /**
   * Detect attack chains (multi-stage attacks)
   */
  detectAttackChain(timeWindowMs = 300000) { // 5 minutes
    const now = Date.now();
    const recentEvents = this.sequences.filter(s => now - s.timestamp < timeWindowMs);

    if (recentEvents.length < 2) {
      return null;
    }

    // Look for common attack chains
    const chains = [
      {
        name: 'Advanced Persistent Threat (APT)',
        stages: ['port_scan', 'brute_force', 'lateral_movement', 'data_exfiltration'],
        severity: 'critical'
      },
      {
        name: 'Ransomware Attack Chain',
        stages: ['brute_force', 'lateral_movement', 'ransomware'],
        severity: 'critical'
      },
      {
        name: 'Web Application Attack',
        stages: ['port_scan', 'sql_injection', 'xss_attack'],
        severity: 'high'
      }
    ];

    for (const chain of chains) {
      const detectedStages = new Set();
      
      recentEvents.forEach(event => {
        event.patterns.forEach(pattern => {
          if (chain.stages.includes(pattern.id)) {
            detectedStages.add(pattern.id);
          }
        });
      });

      const matchPercentage = detectedStages.size / chain.stages.length;
      
      if (matchPercentage >= 0.6) { // 60% match
        return {
          chainName: chain.name,
          severity: chain.severity,
          matchPercentage,
          detectedStages: Array.from(detectedStages),
          totalStages: chain.stages.length,
          events: recentEvents,
          timestamp: new Date().toISOString()
        };
      }
    }

    return null;
  }

  /**
   * Get pattern statistics
   */
  getPatternStats(timeWindowMs = 3600000) { // 1 hour
    const now = Date.now();
    const recentEvents = this.sequences.filter(s => now - s.timestamp < timeWindowMs);

    const stats = {};
    
    recentEvents.forEach(event => {
      event.patterns.forEach(pattern => {
        if (!stats[pattern.id]) {
          stats[pattern.id] = {
            name: pattern.name,
            count: 0,
            totalConfidence: 0,
            severity: pattern.severity
          };
        }
        stats[pattern.id].count++;
        stats[pattern.id].totalConfidence += pattern.confidence;
      });
    });

    // Calculate averages
    Object.keys(stats).forEach(key => {
      stats[key].avgConfidence = stats[key].totalConfidence / stats[key].count;
    });

    return stats;
  }

  /**
   * Learn new pattern from user feedback
   */
  learnPattern(patternName, indicators, threshold = 0.7, severity = 'medium') {
    const patternId = patternName.toLowerCase().replace(/\s+/g, '_');
    
    this.knownAttackPatterns[patternId] = {
      name: patternName,
      indicators,
      threshold,
      severity,
      custom: true,
      createdAt: new Date().toISOString()
    };

    console.log(`✅ New pattern learned: ${patternName}`);
    return patternId;
  }

  /**
   * Clear old sequences
   */
  clearOldSequences(olderThanMs = 86400000) { // 24 hours
    const now = Date.now();
    this.sequences = this.sequences.filter(s => now - s.timestamp < olderThanMs);
  }
}

module.exports = PatternRecognition;
