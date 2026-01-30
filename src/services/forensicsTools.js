const crypto = require('crypto');

/**
 * Forensics Analysis Tools
 * Post-attack analysis and investigation
 */
class ForensicsTools {
  constructor() {
    this.evidence = new Map();
    this.investigations = new Map();
    this.artifactTypes = ['logs', 'memory', 'disk', 'network', 'registry'];
  }

  /**
   * Start new forensic investigation
   */
  startInvestigation(incidentId, description) {
    const investigationId = `FOREN-${Date.now().toString(36).toUpperCase()}`;

    const investigation = {
      id: investigationId,
      incidentId,
      description,
      status: 'active',
      startedAt: Date.now(),
      artifacts: [],
      findings: [],
      timeline: [],
      chainOfCustody: [],
      analysts: []
    };

    this.investigations.set(investigationId, investigation);
    console.log(`🔬 Forensic investigation started: ${investigationId}`);

    return investigation;
  }

  /**
   * Collect artifact/evidence
   */
  collectArtifact(investigationId, artifact) {
    const investigation = this.investigations.get(investigationId);
    
    if (!investigation) {
      throw new Error(`Investigation ${investigationId} not found`);
    }

    // Generate hash for integrity
    const hash = this.generateHash(JSON.stringify(artifact));

    const evidence = {
      id: `ART-${Date.now().toString(36).toUpperCase()}`,
      investigationId,
      type: artifact.type,
      source: artifact.source,
      data: artifact.data,
      collectedAt: Date.now(),
      collectedBy: artifact.collectedBy || 'system',
      hash,
      integrity: 'verified',
      metadata: artifact.metadata || {}
    };

    investigation.artifacts.push(evidence);
    investigation.chainOfCustody.push({
      artifactId: evidence.id,
      action: 'collected',
      timestamp: Date.now(),
      user: evidence.collectedBy,
      hash
    });

    this.evidence.set(evidence.id, evidence);
    console.log(`📦 Artifact collected: ${evidence.id} (${artifact.type})`);

    return evidence;
  }

  /**
   * Generate cryptographic hash for integrity
   */
  generateHash(data) {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }

  /**
   * Verify artifact integrity
   */
  verifyIntegrity(artifactId) {
    const artifact = this.evidence.get(artifactId);
    
    if (!artifact) {
      throw new Error(`Artifact ${artifactId} not found`);
    }

    const currentHash = this.generateHash(JSON.stringify(artifact.data));
    const isValid = currentHash === artifact.hash;

    return {
      artifactId,
      isValid,
      originalHash: artifact.hash,
      currentHash,
      status: isValid ? 'INTACT' : 'TAMPERED'
    };
  }

  /**
   * Analyze logs
   */
  analyzeLogs(logs) {
    const analysis = {
      totalEntries: logs.length,
      suspiciousActivities: [],
      patterns: [],
      timeline: [],
      anomalies: []
    };

    // Timeline analysis
    const sortedLogs = logs.sort((a, b) => a.timestamp - b.timestamp);
    analysis.timeline = sortedLogs.map(log => ({
      timestamp: new Date(log.timestamp).toISOString(),
      event: log.event,
      source: log.source
    }));

    // Pattern detection
    const eventCounts = {};
    logs.forEach(log => {
      eventCounts[log.event] = (eventCounts[log.event] || 0) + 1;
    });

    // Find repeated events (potential attack patterns)
    Object.entries(eventCounts).forEach(([event, count]) => {
      if (count > 10) {
        analysis.patterns.push({
          event,
          count,
          suspicious: count > 50
        });
      }
    });

    // Detect anomalies
    logs.forEach(log => {
      // Failed login attempts
      if (log.event.includes('failed') && log.event.includes('login')) {
        analysis.suspiciousActivities.push({
          type: 'failed_login',
          timestamp: log.timestamp,
          details: log
        });
      }

      // Unusual hours activity
      const hour = new Date(log.timestamp).getHours();
      if (hour < 6 || hour > 22) {
        analysis.anomalies.push({
          type: 'unusual_hours',
          timestamp: log.timestamp,
          hour
        });
      }

      // Privilege escalation
      if (log.event.includes('privilege') || log.event.includes('admin')) {
        analysis.suspiciousActivities.push({
          type: 'privilege_change',
          timestamp: log.timestamp,
          details: log
        });
      }
    });

    return analysis;
  }

  /**
   * Analyze network traffic
   */
  analyzeNetworkTraffic(packets) {
    const analysis = {
      totalPackets: packets.length,
      uniqueIPs: new Set(),
      protocols: {},
      ports: {},
      suspicious: [],
      dataTransfer: {
        sent: 0,
        received: 0
      }
    };

    packets.forEach(packet => {
      // Collect unique IPs
      analysis.uniqueIPs.add(packet.sourceIP);
      analysis.uniqueIPs.add(packet.destinationIP);

      // Protocol distribution
      analysis.protocols[packet.protocol] = (analysis.protocols[packet.protocol] || 0) + 1;

      // Port usage
      analysis.ports[packet.destinationPort] = (analysis.ports[packet.destinationPort] || 0) + 1;

      // Data transfer
      analysis.dataTransfer.sent += packet.sent || 0;
      analysis.dataTransfer.received += packet.received || 0;

      // Suspicious indicators
      if (packet.destinationPort && this.isSuspiciousPort(packet.destinationPort)) {
        analysis.suspicious.push({
          type: 'suspicious_port',
          port: packet.destinationPort,
          sourceIP: packet.sourceIP,
          timestamp: packet.timestamp
        });
      }

      // Large data transfers
      if (packet.sent > 10000000) { // 10MB
        analysis.suspicious.push({
          type: 'large_upload',
          size: packet.sent,
          destinationIP: packet.destinationIP,
          timestamp: packet.timestamp
        });
      }
    });

    analysis.uniqueIPs = analysis.uniqueIPs.size;

    return analysis;
  }

  /**
   * Check if port is suspicious
   */
  isSuspiciousPort(port) {
    const suspiciousPorts = [
      23,    // Telnet
      69,    // TFTP
      135,   // RPC
      139,   // NetBIOS
      445,   // SMB
      1433,  // MSSQL
      3389,  // RDP
      5900,  // VNC
      6379,  // Redis
      27017  // MongoDB
    ];

    return suspiciousPorts.includes(port) || port > 49152; // Ephemeral ports
  }

  /**
   * Memory forensics analysis
   */
  analyzeMemory(memoryDump) {
    const analysis = {
      processes: [],
      suspiciousProcesses: [],
      networkConnections: [],
      loadedDlls: [],
      injectedCode: []
    };

    // Analyze running processes
    if (memoryDump.processes) {
      memoryDump.processes.forEach(process => {
        analysis.processes.push({
          pid: process.pid,
          name: process.name,
          path: process.path,
          parentPid: process.parentPid
        });

        // Detect suspicious processes
        if (this.isSuspiciousProcess(process)) {
          analysis.suspiciousProcesses.push({
            ...process,
            reasons: this.getSuspiciousReasons(process)
          });
        }
      });
    }

    // Analyze network connections from memory
    if (memoryDump.connections) {
      analysis.networkConnections = memoryDump.connections.map(conn => ({
        localAddress: conn.localAddress,
        remoteAddress: conn.remoteAddress,
        state: conn.state,
        pid: conn.pid
      }));
    }

    return analysis;
  }

  /**
   * Check if process is suspicious
   */
  isSuspiciousProcess(process) {
    const suspiciousIndicators = [
      // Running from temp directory
      process.path?.includes('\\Temp\\'),
      process.path?.includes('\\AppData\\'),
      
      // Unusual process names
      process.name?.match(/^[a-z0-9]{8,}\.exe$/i), // Random name
      
      // No parent process
      process.parentPid === 0,
      
      // Hidden process
      process.hidden === true
    ];

    return suspiciousIndicators.some(indicator => indicator);
  }

  /**
   * Get reasons why process is suspicious
   */
  getSuspiciousReasons(process) {
    const reasons = [];

    if (process.path?.includes('\\Temp\\')) {
      reasons.push('Running from Temp directory');
    }

    if (process.name?.match(/^[a-z0-9]{8,}\.exe$/i)) {
      reasons.push('Random-looking process name');
    }

    if (process.parentPid === 0) {
      reasons.push('No parent process');
    }

    if (process.hidden) {
      reasons.push('Hidden process');
    }

    return reasons;
  }

  /**
   * Create forensic timeline
   */
  createTimeline(investigationId) {
    const investigation = this.investigations.get(investigationId);
    
    if (!investigation) {
      throw new Error(`Investigation ${investigationId} not found`);
    }

    const events = [];

    // Add artifacts collection to timeline
    investigation.artifacts.forEach(artifact => {
      events.push({
        timestamp: artifact.collectedAt,
        type: 'artifact_collected',
        description: `Artifact collected: ${artifact.type} from ${artifact.source}`,
        source: 'forensics'
      });
    });

    // Add findings to timeline
    investigation.findings.forEach(finding => {
      events.push({
        timestamp: finding.discoveredAt,
        type: 'finding',
        description: finding.description,
        severity: finding.severity,
        source: 'analysis'
      });
    });

    // Sort by timestamp
    events.sort((a, b) => a.timestamp - b.timestamp);

    return events;
  }

  /**
   * Add finding to investigation
   */
  addFinding(investigationId, finding) {
    const investigation = this.investigations.get(investigationId);
    
    if (!investigation) {
      throw new Error(`Investigation ${investigationId} not found`);
    }

    const forensicFinding = {
      id: `FIND-${Date.now().toString(36).toUpperCase()}`,
      ...finding,
      discoveredAt: Date.now(),
      investigationId
    };

    investigation.findings.push(forensicFinding);
    console.log(`🔍 Finding added: ${forensicFinding.id}`);

    return forensicFinding;
  }

  /**
   * Generate forensic report
   */
  generateForensicReport(investigationId) {
    const investigation = this.investigations.get(investigationId);
    
    if (!investigation) {
      throw new Error(`Investigation ${investigationId} not found`);
    }

    const report = {
      investigationId: investigation.id,
      incidentId: investigation.incidentId,
      description: investigation.description,
      
      period: {
        startedAt: new Date(investigation.startedAt).toISOString(),
        duration: Date.now() - investigation.startedAt
      },

      summary: {
        totalArtifacts: investigation.artifacts.length,
        artifactTypes: this.getArtifactTypeCounts(investigation.artifacts),
        totalFindings: investigation.findings.length,
        criticalFindings: investigation.findings.filter(f => f.severity === 'critical').length
      },

      artifacts: investigation.artifacts.map(a => ({
        id: a.id,
        type: a.type,
        source: a.source,
        collectedAt: new Date(a.collectedAt).toISOString(),
        collectedBy: a.collectedBy,
        integrity: this.verifyIntegrity(a.id).status
      })),

      findings: investigation.findings,

      timeline: this.createTimeline(investigationId),

      chainOfCustody: investigation.chainOfCustody,

      conclusions: this.generateConclusions(investigation)
    };

    return report;
  }

  /**
   * Get artifact type counts
   */
  getArtifactTypeCounts(artifacts) {
    const counts = {};
    artifacts.forEach(a => {
      counts[a.type] = (counts[a.type] || 0) + 1;
    });
    return counts;
  }

  /**
   * Generate conclusions based on findings
   */
  generateConclusions(investigation) {
    const conclusions = [];

    const criticalCount = investigation.findings.filter(f => f.severity === 'critical').length;
    const highCount = investigation.findings.filter(f => f.severity === 'high').length;

    if (criticalCount > 0) {
      conclusions.push(`Found ${criticalCount} critical security issue(s) requiring immediate attention`);
    }

    if (highCount > 0) {
      conclusions.push(`Identified ${highCount} high-severity issue(s) that should be addressed`);
    }

    if (investigation.findings.length === 0) {
      conclusions.push('No significant security issues identified in forensic analysis');
    }

    return conclusions;
  }

  /**
   * Close investigation
   */
  closeInvestigation(investigationId, summary) {
    const investigation = this.investigations.get(investigationId);
    
    if (!investigation) {
      throw new Error(`Investigation ${investigationId} not found`);
    }

    investigation.status = 'closed';
    investigation.closedAt = Date.now();
    investigation.summary = summary;

    console.log(`✅ Investigation closed: ${investigationId}`);
    return investigation;
  }
}

module.exports = ForensicsTools;
