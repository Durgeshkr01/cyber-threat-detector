const express = require('express');
const router = express.Router();
const ThreatDetector = require('../models/threatDetector');
const AnomalyDetector = require('../models/anomalyDetector');
const AdvancedMLModel = require('../models/advancedMLModel');
const PatternRecognition = require('../models/patternRecognition');
const ThreatPredictor = require('../models/threatPredictor');
const AutoLearningSystem = require('../models/autoLearning');
const PortScanner = require('../services/portScanner');
const VulnerabilityScanner = require('../services/vulnerabilityScanner');
const AlertSystem = require('../services/alertSystem');
const IncidentResponse = require('../services/incidentResponse');
const ForensicsTools = require('../services/forensicsTools');
const { getDb, getRealtimeDb } = require('../config/firebase');

const threatDetector = new ThreatDetector();
const anomalyDetector = new AnomalyDetector();
const advancedML = new AdvancedMLModel();
const patternRecognition = new PatternRecognition();
const threatPredictor = new ThreatPredictor();
const autoLearning = new AutoLearningSystem();
const portScanner = new PortScanner();
const vulnScanner = new VulnerabilityScanner();
const alertSystem = new AlertSystem();
const incidentResponse = new IncidentResponse();
const forensics = new ForensicsTools();

// Fake data generators for system monitoring endpoints
const generateFakeSystemHealth = () => ({
  cpu: { usage: 20 + Math.random() * 60, cores: 4, temperature: 50 + Math.random() * 20 },
  memory: { usage: 30 + Math.random() * 50, total: 16384, used: 6000 + Math.random() * 4000, free: 6000 + Math.random() * 4000 },
  disk: { usage: 40 + Math.random() * 40, total: 512000, used: 200000 + Math.random() * 100000, free: 200000 + Math.random() * 100000 },
  uptime: Math.floor(Math.random() * 1000000),
  timestamp: new Date().toISOString()
});

const generateFakeNetworkConnections = () => {
  const connections = [];
  const count = 5 + Math.floor(Math.random() * 15);
  for (let i = 0; i < count; i++) {
    connections.push({
      protocol: ['TCP', 'UDP'][Math.floor(Math.random() * 2)],
      localAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
      localPort: 1024 + Math.floor(Math.random() * 64000),
      peerAddress: `10.0.0.${Math.floor(Math.random() * 255)}`,
      peerPort: [80, 443, 22, 3306, 5432][Math.floor(Math.random() * 5)],
      state: ['ESTABLISHED', 'LISTEN', 'TIME_WAIT'][Math.floor(Math.random() * 3)]
    });
  }
  return connections;
};

const generateFakeProcessList = () => {
  const processes = [];
  const names = ['chrome.exe', 'node.exe', 'vscode.exe', 'system', 'explorer.exe', 'svchost.exe'];
  names.forEach((name, i) => {
    processes.push({
      pid: 1000 + i * 100 + Math.floor(Math.random() * 100),
      name: name,
      cpu: Math.random() * 30,
      memory: 100 + Math.random() * 500,
      state: 'running'
    });
  });
  return processes;
};


// Get Socket.io instance
let io;
const setIO = (socketIO) => {
  io = socketIO;
};

// Analyze network traffic for threats (PROTOTYPE - Simulated Data)
router.post('/analyze/traffic', async (req, res) => {
  try {
    console.log('📡 Network scan triggered with data:', req.body);
    
    const trafficData = req.body;
    const anomalyResult = anomalyDetector.detectNetworkAnomaly(trafficData);

    console.log('✅ Network analysis complete:', {
      isAnomaly: anomalyResult.isAnomaly,
      score: anomalyResult.anomalyScore,
      severity: anomalyResult.severity
    });

    // Store in Firebase Realtime Database for live updates
    const realtimeDb = getRealtimeDb();
    await realtimeDb.ref('traffic-analysis').push({
      ...anomalyResult,
      timestamp: Date.now()
    });

    // Emit to connected clients
    if (io) {
      io.emit('traffic-update', anomalyResult);
    }

    res.json({
      success: true,
      result: anomalyResult
    });
  } catch (error) {
    console.error('❌ Network analysis error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Detect malware
router.post('/detect/malware', async (req, res) => {
  try {
    const features = req.body;
    const result = await threatDetector.detectMalware(features);

    // Push to realtime database for live dashboard
    if (result.isThreat) {
      const realtimeDb = getRealtimeDb();
      await realtimeDb.ref('live-threats').push({
        ...result,
        timestamp: Date.now()
      });

      // Emit to connected clients
      if (io) {
        io.emit('new-threat', result);
      }
    }

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Detect phishing
router.post('/detect/phishing', async (req, res) => {
  try {
    const features = req.body;
    const result = await threatDetector.detectPhishing(features);

    if (result.isThreat) {
      const realtimeDb = getRealtimeDb();
      await realtimeDb.ref('live-threats').push({
        ...result,
        timestamp: Date.now()
      });

      // Emit to connected clients
      if (io) {
        io.emit('new-threat', result);
      }
    }

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Detect unauthorized access
router.post('/detect/unauthorized-access', async (req, res) => {
  try {
    const accessData = req.body;
    const result = await threatDetector.detectUnauthorizedAccess(accessData);

    if (result.isThreat) {
      const realtimeDb = getRealtimeDb();
      await realtimeDb.ref('live-threats').push({
        ...result,
        timestamp: Date.now()
      });
    }

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analyze behavior patterns
router.post('/analyze/behavior', async (req, res) => {
  try {
    const behaviorData = req.body;
    const result = anomalyDetector.detectBehaviorAnomaly(behaviorData);

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get threat history
router.get('/threats/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const realtimeDb = getRealtimeDb();
    
    const snapshot = await realtimeDb.ref('live-threats').limitToLast(limit).once('value');
    const threatsData = snapshot.val() || {};
    
    // Convert to array with IDs
    const threats = Object.keys(threatsData).map(key => ({
      id: key,
      ...threatsData[key]
    })).reverse();

    res.json({ success: true, threats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get threat statistics
router.get('/threats/stats', async (req, res) => {
  try {
    // Use Realtime Database instead of Firestore
    const realtimeDb = getRealtimeDb();
    const snapshot = await realtimeDb.ref('live-threats').limitToLast(100).once('value');
    const threats = snapshot.val() || {};
    
    const stats = {
      total: Object.keys(threats).length,
      malware: 0,
      phishing: 0,
      unauthorized: 0,
      bySeverity: { critical: 0, high: 0, medium: 0, low: 0 }
    };

    Object.values(threats).forEach(threat => {
      if (threat.type === 'malware') stats.malware++;
      if (threat.type === 'phishing') stats.phishing++;
      if (threat.type === 'unauthorized_access') stats.unauthorized++;
      
      if (threat.severity) {
        stats.bySeverity[threat.severity] = (stats.bySeverity[threat.severity] || 0) + 1;
      }
    });

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Simulate traffic for demo
router.post('/demo/simulate-traffic', async (req, res) => {
  try {
    const scenarios = [
      {
        name: 'Normal Traffic',
        data: {
          packetsPerSecond: 95,
          bandwidth: 980000,
          activeConnections: 48,
          destinationPort: 443,
          protocol: 'HTTPS'
        }
      },
      {
        name: 'DDoS Attack',
        data: {
          packetsPerSecond: 2500,
          bandwidth: 50000000,
          activeConnections: 450,
          destinationPort: 80,
          protocol: 'HTTP'
        }
      },
      {
        name: 'Port Scan',
        data: {
          packetsPerSecond: 150,
          bandwidth: 500000,
          activeConnections: 120,
          destinationPort: 8888,
          protocol: 'UNKNOWN'
        }
      }
    ];

    const results = scenarios.map(scenario => ({
      scenario: scenario.name,
      analysis: anomalyDetector.detectNetworkAnomaly(scenario.data)
    }));

    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// NEW: Get real-time network scan data
router.get('/scan/network-live', async (req, res) => {
  try {
    const networkData = await networkScanner.scanNetworkConnections();
    const networkStats = await networkScanner.getNetworkStatistics();

    res.json({
      success: true,
      data: {
        connections: networkData,
        statistics: networkStats,
        timestamp: Date.now()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete a specific threat from history
router.delete('/threats/:id', async (req, res) => {
  try {
    const threatId = req.params.id;
    const realtimeDb = getRealtimeDb();
    
    await realtimeDb.ref(`live-threats/${threatId}`).remove();
    
    res.json({ 
      success: true, 
      message: 'Threat deleted successfully',
      deletedId: threatId
    });
  } catch (error) {
    console.error('Error deleting threat:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Clear all threat history
router.delete('/threats/clear-all', async (req, res) => {
  try {
    const realtimeDb = getRealtimeDb();
    
    await realtimeDb.ref('live-threats').remove();
    
    res.json({ 
      success: true, 
      message: 'All threat history cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing history:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= ADVANCED ML ENDPOINTS =============

// Train ML model
router.post('/ml/train', async (req, res) => {
  try {
    const { threats, epochs } = req.body;
    const history = await advancedML.trainModel(threats, epochs || 50);
    
    res.json({ 
      success: true, 
      message: 'Model trained successfully',
      trainingHistory: history 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Predict using ML model
router.post('/ml/predict', async (req, res) => {
  try {
    const { features } = req.body;
    const prediction = await advancedML.predict(features);
    
    res.json({ success: true, prediction });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= PATTERN RECOGNITION ENDPOINTS =============

// Analyze event for patterns
router.post('/patterns/analyze', async (req, res) => {
  try {
    const event = req.body;
    const patterns = patternRecognition.analyzeEvent(event);
    
    // Check for attack chains
    const chain = patternRecognition.detectAttackChain();
    
    res.json({ 
      success: true, 
      detectedPatterns: patterns,
      attackChain: chain,
      stats: patternRecognition.getPatternStats()
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get pattern statistics
router.get('/patterns/stats', (req, res) => {
  try {
    const timeWindow = parseInt(req.query.timeWindow) || 3600000;
    const stats = patternRecognition.getPatternStats(timeWindow);
    
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= THREAT PREDICTION ENDPOINTS =============

// Get threat predictions
router.get('/predict/threats', (req, res) => {
  try {
    const hoursAhead = parseInt(req.query.hours) || 1;
    const predictions = threatPredictor.predictThreats(hoursAhead);
    
    res.json({ success: true, predictions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get threat forecast
router.get('/predict/forecast', (req, res) => {
  try {
    const forecast = threatPredictor.getForecast();
    const overallLevel = threatPredictor.getOverallThreatLevel();
    
    res.json({ 
      success: true, 
      forecast,
      overallThreatLevel: overallLevel
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Detect prediction anomalies
router.get('/predict/anomalies', (req, res) => {
  try {
    const anomalies = threatPredictor.detectAnomalies();
    
    res.json({ success: true, anomalies });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= AUTO-LEARNING ENDPOINTS =============

// Submit feedback for learning
router.post('/learning/feedback', async (req, res) => {
  try {
    const { threat, feedback } = req.body;
    const result = await autoLearning.processAndLearn(threat, feedback);
    
    res.json({ success: true, learningResult: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get learning statistics
router.get('/learning/stats', (req, res) => {
  try {
    const stats = autoLearning.getStats();
    
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export learned model
router.get('/learning/export', (req, res) => {
  try {
    const model = autoLearning.exportModel();
    
    res.json({ success: true, model });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= PORT SCANNER ENDPOINTS =============

// Quick port scan
router.post('/scanner/ports/quick', async (req, res) => {
  try {
    const { host } = req.body;
    const results = await portScanner.quickScan(host);
    const report = portScanner.generateReport(results);
    
    res.json({ success: true, ...report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Custom port scan
router.post('/scanner/ports/custom', async (req, res) => {
  try {
    const { host, ports, options } = req.body;
    const results = await portScanner.scanPorts(host, ports, options);
    const report = portScanner.generateReport(results);
    
    res.json({ success: true, ...report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Port range scan
router.post('/scanner/ports/range', async (req, res) => {
  try {
    const { host, startPort, endPort } = req.body;
    const results = await portScanner.rangeScan(host, startPort, endPort);
    const report = portScanner.generateReport(results);
    
    res.json({ success: true, ...report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= VULNERABILITY SCANNER ENDPOINTS =============

// Perform vulnerability scan
router.post('/scanner/vulnerabilities', async (req, res) => {
  try {
    const { target, options } = req.body;
    const results = await vulnScanner.performScan(target, options);
    
    res.json({ success: true, ...results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get remediation plan
router.post('/scanner/remediation', async (req, res) => {
  try {
    const { scanResults } = req.body;
    const plan = vulnScanner.generateRemediationPlan(scanResults);
    
    res.json({ success: true, remediationPlan: plan });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export vulnerability report
router.post('/scanner/report', async (req, res) => {
  try {
    const { scanResults, format } = req.body;
    const report = await vulnScanner.exportReport(scanResults, format || 'json');
    
    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html');
      res.send(report);
    } else {
      res.json({ success: true, report });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= ALERT SYSTEM ENDPOINTS =============

// Initialize alert system
router.post('/alerts/initialize', async (req, res) => {
  try {
    const { emailConfig, smsConfig } = req.body;
    
    if (emailConfig) {
      await alertSystem.initializeEmail(emailConfig);
    }
    
    if (smsConfig) {
      alertSystem.initializeSMS(smsConfig);
    }
    
    res.json({ success: true, message: 'Alert system initialized' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Process alert for threat
router.post('/alerts/process', async (req, res) => {
  try {
    const { threat } = req.body;
    const result = await alertSystem.processAlert(threat);
    
    res.json({ success: true, alertResult: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add webhook
router.post('/alerts/webhooks', (req, res) => {
  try {
    const { name, url, events } = req.body;
    alertSystem.addWebhook(name, url, events);
    
    res.json({ success: true, message: 'Webhook added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get alert history
router.get('/alerts/history', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const history = alertSystem.getAlertHistory(limit);
    
    res.json({ success: true, alerts: history });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get alert statistics
router.get('/alerts/stats', (req, res) => {
  try {
    const stats = alertSystem.getAlertStats();
    
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= INCIDENT RESPONSE ENDPOINTS =============

// Create incident
router.post('/incidents', (req, res) => {
  try {
    const { threat } = req.body;
    const incident = incidentResponse.createIncident(threat);
    
    res.json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all incidents
router.get('/incidents', (req, res) => {
  try {
    const filters = req.query;
    const incidents = incidentResponse.getIncidents(filters);
    
    res.json({ success: true, incidents });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get incident details
router.get('/incidents/:id', (req, res) => {
  try {
    const incident = incidentResponse.getIncident(req.params.id);
    
    res.json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update incident status
router.patch('/incidents/:id/status', (req, res) => {
  try {
    const { status, user } = req.body;
    const incident = incidentResponse.updateStatus(req.params.id, status, user);
    
    res.json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Complete playbook step
router.post('/incidents/:id/steps/:stepOrder', (req, res) => {
  try {
    const { notes, user } = req.body;
    const incident = incidentResponse.completeStep(
      req.params.id, 
      parseInt(req.params.stepOrder), 
      notes, 
      user
    );
    
    res.json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add containment action
router.post('/incidents/:id/containment', (req, res) => {
  try {
    const { action, user } = req.body;
    const incident = incidentResponse.addContainmentAction(req.params.id, action, user);
    
    res.json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate incident report
router.get('/incidents/:id/report', (req, res) => {
  try {
    const report = incidentResponse.generateReport(req.params.id);
    
    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get incident statistics
router.get('/incidents/stats/summary', (req, res) => {
  try {
    const timeWindow = parseInt(req.query.timeWindow) || 86400000;
    const stats = incidentResponse.getStats(timeWindow);
    
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============= FORENSICS ENDPOINTS =============

// Start forensic investigation
router.post('/forensics/investigations', (req, res) => {
  try {
    const { incidentId, description } = req.body;
    const investigation = forensics.startInvestigation(incidentId, description);
    
    res.json({ success: true, investigation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Collect artifact
router.post('/forensics/investigations/:id/artifacts', (req, res) => {
  try {
    const artifact = forensics.collectArtifact(req.params.id, req.body);
    
    res.json({ success: true, artifact });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analyze logs
router.post('/forensics/analyze/logs', (req, res) => {
  try {
    const { logs } = req.body;
    const analysis = forensics.analyzeLogs(logs);
    
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analyze network traffic
router.post('/forensics/analyze/network', (req, res) => {
  try {
    const { packets } = req.body;
    const analysis = forensics.analyzeNetworkTraffic(packets);
    
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analyze memory dump
router.post('/forensics/analyze/memory', (req, res) => {
  try {
    const { memoryDump } = req.body;
    const analysis = forensics.analyzeMemory(memoryDump);
    
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add finding
router.post('/forensics/investigations/:id/findings', (req, res) => {
  try {
    const finding = forensics.addFinding(req.params.id, req.body);
    
    res.json({ success: true, finding });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate forensic report
router.get('/forensics/investigations/:id/report', (req, res) => {
  try {
    const report = forensics.generateForensicReport(req.params.id);
    
    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Close investigation
router.patch('/forensics/investigations/:id/close', (req, res) => {
  try {
    const { summary } = req.body;
    const investigation = forensics.closeInvestigation(req.params.id, summary);
    
    res.json({ success: true, investigation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========================================
// REAL SYSTEM MONITORING ENDPOINTS
// ========================================

// Get real-time system health (FAKE DATA)
router.get('/system/health', async (req, res) => {
  try {
    const health = generateFakeSystemHealth();
    res.json({ success: true, data: health });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get CPU usage (FAKE DATA)
router.get('/system/cpu', async (req, res) => {
  try {
    const cpu = { usage: 20 + Math.random() * 60, cores: 4, temperature: 50 + Math.random() * 20 };
    res.json({ success: true, data: cpu });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get memory usage (FAKE DATA)
router.get('/system/memory', async (req, res) => {
  try {
    const memory = { usage: 30 + Math.random() * 50, total: 16384, used: 6000 + Math.random() * 4000, free: 6000 + Math.random() * 4000 };
    res.json({ success: true, data: memory });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get disk usage (FAKE DATA)
router.get('/system/disk', async (req, res) => {
  try {
    const disk = { usage: 40 + Math.random() * 40, total: 512000, used: 200000 + Math.random() * 100000, free: 200000 + Math.random() * 100000 };
    res.json({ success: true, data: disk });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get network statistics (FAKE DATA)
router.get('/system/network', async (req, res) => {
  try {
    const network = { sent: Math.random() * 1000000, received: Math.random() * 5000000, connections: 10 + Math.floor(Math.random() * 50) };
    res.json({ success: true, data: network });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get system information (FAKE DATA)
router.get('/system/info', async (req, res) => {
  try {
    const info = { platform: 'Windows', arch: 'x64', hostname: 'DESKTOP-PC', uptime: Math.floor(Math.random() * 1000000) };
    res.json({ success: true, data: info });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get active network connections (FAKE DATA)
router.get('/network/connections', async (req, res) => {
  try {
    const connections = generateFakeNetworkConnections();
    res.json({ success: true, data: connections });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get open ports (FAKE DATA)
router.get('/network/ports', async (req, res) => {
  try {
    const ports = [80, 443, 22, 3306, 5432].map(port => ({ port, protocol: 'TCP', state: 'LISTEN' }));
    res.json({ success: true, data: ports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analyze network for threats (FAKE DATA)
router.get('/network/analyze', async (req, res) => {
  try {
    const analysis = { totalConnections: 20 + Math.floor(Math.random() * 30), suspiciousConnections: Math.floor(Math.random() * 5), threats: [] };
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all running processes (FAKE DATA)
router.get('/processes', async (req, res) => {
  try {
    const processes = generateFakeProcessList();
    res.json({ success: true, data: processes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get detailed process analysis (FAKE DATA)
router.get('/processes/analyze', async (req, res) => {
  try {
    const analysis = { totalProcesses: 150 + Math.floor(Math.random() * 50), suspiciousProcesses: Math.floor(Math.random() * 3), highCPU: Math.floor(Math.random() * 5) };
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get process by PID (FAKE DATA)
router.get('/processes/:pid', async (req, res) => {
  try {
    const process = { pid: req.params.pid, name: 'sample.exe', cpu: Math.random() * 30, memory: 100 + Math.random() * 500, state: 'running' };
    res.json({ success: true, data: process });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Search processes (FAKE DATA)
router.get('/processes/search/:term', async (req, res) => {
  try {
    const processes = generateFakeProcessList().filter(p => p.name.includes(req.params.term));
    res.json({ success: true, data: processes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get comprehensive system dashboard data
router.get('/dashboard/real-time', async (req, res) => {
  try {
    const [systemHealth, networkAnalysis, processAnalysis] = await Promise.all([
      systemMonitor.getSystemHealth(),
      networkMonitor.analyzeConnections(),
      processMonitor.analyzeProcesses()
    ]);

    const dashboardData = {
      system: systemHealth,
      network: networkAnalysis,
      processes: processAnalysis,
      timestamp: new Date(),
      alerts: [
        ...(systemMonitor.checkForAlerts(systemHealth) || []),
        ...(networkAnalysis.threats || []),
        ...(processAnalysis.threats || [])
      ]
    };

    res.json({ success: true, data: dashboardData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
module.exports.setIO = setIO;
