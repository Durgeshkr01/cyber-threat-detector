/**
 * Auto-Learning System
 * System that learns from threats and adapts detection strategies
 */
class AutoLearningSystem {
  constructor() {
    this.threatDatabase = [];
    this.falsePositives = [];
    this.truePositives = [];
    this.detectionRules = new Map();
    this.learningRate = 0.1;
    this.adaptiveThresholds = new Map();
    this.feedbackHistory = [];
  }

  /**
   * Process new threat and learn from it
   */
  async processAndLearn(threat, userFeedback = null) {
    // Add to database
    this.threatDatabase.push({
      ...threat,
      timestamp: Date.now(),
      feedback: userFeedback
    });

    // Learn from feedback
    if (userFeedback) {
      await this.learnFromFeedback(threat, userFeedback);
    }

    // Update detection patterns
    await this.updateDetectionPatterns();

    // Adapt thresholds
    await this.adaptThresholds();

    return {
      learned: true,
      updatedRules: this.detectionRules.size,
      confidence: this.getSystemConfidence()
    };
  }

  /**
   * Learn from user feedback
   */
  async learnFromFeedback(threat, feedback) {
    this.feedbackHistory.push({
      threat,
      feedback,
      timestamp: Date.now()
    });

    if (feedback.isTruePositive) {
      this.truePositives.push(threat);
      
      // Strengthen this detection pattern
      const pattern = this.extractPattern(threat);
      this.reinforcePattern(pattern, 1.2); // 20% increase
    } else {
      this.falsePositives.push(threat);
      
      // Weaken this detection pattern
      const pattern = this.extractPattern(threat);
      this.reinforcePattern(pattern, 0.8); // 20% decrease
    }

    console.log(`📚 Learned from feedback: ${feedback.isTruePositive ? 'True' : 'False'} Positive`);
  }

  /**
   * Extract pattern from threat
   */
  extractPattern(threat) {
    return {
      type: threat.type,
      severity: Math.floor(threat.severity),
      confidence: Math.floor(threat.confidence * 10) / 10,
      features: this.extractKeyFeatures(threat)
    };
  }

  /**
   * Extract key features from threat
   */
  extractKeyFeatures(threat) {
    const features = {};
    
    // Extract relevant features based on threat type
    if (threat.type === 'malware') {
      features.fileSize = threat.fileSize;
      features.executionAttempts = threat.executionAttempts;
      features.systemCalls = threat.systemCalls;
    } else if (threat.type === 'phishing') {
      features.suspiciousLinks = threat.suspiciousLinks;
      features.urgentLanguage = threat.urgentLanguage;
    } else if (threat.type === 'ddos') {
      features.connectionRate = threat.connectionRate;
      features.sourceIPs = threat.sourceIPs;
    }
    
    return features;
  }

  /**
   * Reinforce or weaken a pattern
   */
  reinforcePattern(pattern, factor) {
    const key = JSON.stringify(pattern);
    
    if (!this.detectionRules.has(key)) {
      this.detectionRules.set(key, {
        pattern,
        weight: 1.0,
        hits: 0,
        misses: 0
      });
    }

    const rule = this.detectionRules.get(key);
    rule.weight = Math.max(0.1, Math.min(2.0, rule.weight * factor));
    
    if (factor > 1) {
      rule.hits++;
    } else {
      rule.misses++;
    }
  }

  /**
   * Update detection patterns based on learned data
   */
  async updateDetectionPatterns() {
    // Analyze recent threats (last 100)
    const recentThreats = this.threatDatabase.slice(-100);
    
    // Group by type
    const threatGroups = {};
    recentThreats.forEach(threat => {
      if (!threatGroups[threat.type]) {
        threatGroups[threat.type] = [];
      }
      threatGroups[threat.type].push(threat);
    });

    // Update patterns for each type
    for (const [type, threats] of Object.entries(threatGroups)) {
      const avgSeverity = threats.reduce((sum, t) => sum + (t.severity || 0), 0) / threats.length;
      const avgConfidence = threats.reduce((sum, t) => sum + (t.confidence || 0), 0) / threats.length;
      
      // Create or update pattern
      const patternKey = `${type}_baseline`;
      this.detectionRules.set(patternKey, {
        type,
        avgSeverity,
        avgConfidence,
        sampleSize: threats.length,
        lastUpdated: Date.now()
      });
    }
  }

  /**
   * Adapt detection thresholds based on performance
   */
  async adaptThresholds() {
    const totalFeedback = this.truePositives.length + this.falsePositives.length;
    
    if (totalFeedback < 10) {
      return; // Need more data
    }

    // Calculate accuracy
    const accuracy = this.truePositives.length / totalFeedback;
    
    // Adjust thresholds for each threat type
    const threatTypes = ['malware', 'phishing', 'ddos', 'intrusion', 'ransomware'];
    
    threatTypes.forEach(type => {
      const typeTP = this.truePositives.filter(t => t.type === type).length;
      const typeFP = this.falsePositives.filter(t => t.type === type).length;
      const typeTotal = typeTP + typeFP;
      
      if (typeTotal > 0) {
        const typeAccuracy = typeTP / typeTotal;
        
        // Current threshold
        let currentThreshold = this.adaptiveThresholds.get(type) || 0.7;
        
        // If too many false positives, increase threshold
        if (typeAccuracy < 0.7) {
          currentThreshold = Math.min(0.95, currentThreshold + this.learningRate);
        }
        // If very accurate, can lower threshold to catch more
        else if (typeAccuracy > 0.9) {
          currentThreshold = Math.max(0.5, currentThreshold - this.learningRate);
        }
        
        this.adaptiveThresholds.set(type, currentThreshold);
        console.log(`🎯 Adapted threshold for ${type}: ${currentThreshold.toFixed(2)}`);
      }
    });
  }

  /**
   * Get adaptive threshold for threat type
   */
  getThreshold(threatType) {
    return this.adaptiveThresholds.get(threatType) || 0.7;
  }

  /**
   * Predict if new data is a threat using learned patterns
   */
  predictThreat(data) {
    const pattern = this.extractPattern(data);
    const key = JSON.stringify(pattern);
    
    // Check if we have a learned rule
    const rule = this.detectionRules.get(key);
    
    if (rule) {
      const baseConfidence = data.confidence || 0.5;
      const adjustedConfidence = baseConfidence * rule.weight;
      const threshold = this.getThreshold(data.type);
      
      return {
        isThreat: adjustedConfidence >= threshold,
        confidence: adjustedConfidence,
        threshold,
        ruleWeight: rule.weight,
        learned: true
      };
    }

    // No learned rule, use default
    return {
      isThreat: (data.confidence || 0) >= 0.7,
      confidence: data.confidence || 0,
      threshold: 0.7,
      ruleWeight: 1.0,
      learned: false
    };
  }

  /**
   * Get system confidence based on learning
   */
  getSystemConfidence() {
    const totalFeedback = this.truePositives.length + this.falsePositives.length;
    
    if (totalFeedback === 0) {
      return 0.5; // No data
    }

    const accuracy = this.truePositives.length / totalFeedback;
    const dataConfidence = Math.min(1, totalFeedback / 100); // More data = more confidence
    
    return accuracy * dataConfidence;
  }

  /**
   * Get learning statistics
   */
  getStats() {
    const totalFeedback = this.truePositives.length + this.falsePositives.length;
    const accuracy = totalFeedback > 0 ? this.truePositives.length / totalFeedback : 0;
    
    return {
      totalThreats: this.threatDatabase.length,
      totalFeedback,
      truePositives: this.truePositives.length,
      falsePositives: this.falsePositives.length,
      accuracy: (accuracy * 100).toFixed(2) + '%',
      learnedRules: this.detectionRules.size,
      adaptiveThresholds: Object.fromEntries(this.adaptiveThresholds),
      systemConfidence: (this.getSystemConfidence() * 100).toFixed(2) + '%'
    };
  }

  /**
   * Export learned model
   */
  exportModel() {
    return {
      detectionRules: Array.from(this.detectionRules.entries()),
      adaptiveThresholds: Object.fromEntries(this.adaptiveThresholds),
      stats: this.getStats(),
      exportedAt: new Date().toISOString()
    };
  }

  /**
   * Import learned model
   */
  importModel(modelData) {
    if (modelData.detectionRules) {
      this.detectionRules = new Map(modelData.detectionRules);
    }
    if (modelData.adaptiveThresholds) {
      this.adaptiveThresholds = new Map(Object.entries(modelData.adaptiveThresholds));
    }
    console.log('✅ Model imported successfully');
  }

  /**
   * Reset learning (clear all learned data)
   */
  reset() {
    this.threatDatabase = [];
    this.falsePositives = [];
    this.truePositives = [];
    this.detectionRules.clear();
    this.adaptiveThresholds.clear();
    this.feedbackHistory = [];
    console.log('🔄 Learning system reset');
  }
}

module.exports = AutoLearningSystem;
