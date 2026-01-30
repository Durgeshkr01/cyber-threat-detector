/**
 * Incident Response System
 * Handle and track security incidents
 */
class IncidentResponse {
  constructor() {
    this.incidents = new Map();
    this.incidentCounter = 1;
    this.playbooks = this.initializePlaybooks();
    this.responseTeam = new Map();
  }

  /**
   * Initialize incident response playbooks
   */
  initializePlaybooks() {
    return {
      malware: {
        name: 'Malware Incident Response',
        steps: [
          { order: 1, action: 'Isolate affected system from network', priority: 'critical' },
          { order: 2, action: 'Preserve evidence (memory dump, logs)', priority: 'high' },
          { order: 3, action: 'Identify malware type and indicators', priority: 'high' },
          { order: 4, action: 'Run antivirus/antimalware scan', priority: 'high' },
          { order: 5, action: 'Remove malware', priority: 'medium' },
          { order: 6, action: 'Restore from clean backup if needed', priority: 'medium' },
          { order: 7, action: 'Update security controls', priority: 'medium' },
          { order: 8, action: 'Monitor for reinfection', priority: 'low' }
        ],
        estimatedTime: '2-4 hours'
      },

      ransomware: {
        name: 'Ransomware Incident Response',
        steps: [
          { order: 1, action: 'Immediately disconnect affected systems', priority: 'critical' },
          { order: 2, action: 'Do NOT pay ransom - contact authorities', priority: 'critical' },
          { order: 3, action: 'Identify ransomware variant', priority: 'high' },
          { order: 4, action: 'Assess encrypted data and backups', priority: 'high' },
          { order: 5, action: 'Look for decryption tools', priority: 'high' },
          { order: 6, action: 'Restore from backups', priority: 'high' },
          { order: 7, action: 'Patch vulnerabilities', priority: 'medium' },
          { order: 8, action: 'Implement additional safeguards', priority: 'medium' }
        ],
        estimatedTime: '4-8 hours'
      },

      data_breach: {
        name: 'Data Breach Response',
        steps: [
          { order: 1, action: 'Contain the breach immediately', priority: 'critical' },
          { order: 2, action: 'Assess scope of compromised data', priority: 'critical' },
          { order: 3, action: 'Preserve forensic evidence', priority: 'high' },
          { order: 4, action: 'Notify legal and compliance teams', priority: 'high' },
          { order: 5, action: 'Reset compromised credentials', priority: 'high' },
          { order: 6, action: 'Notify affected parties (if required)', priority: 'high' },
          { order: 7, action: 'Document incident timeline', priority: 'medium' },
          { order: 8, action: 'Conduct post-incident review', priority: 'low' }
        ],
        estimatedTime: '6-12 hours'
      },

      ddos: {
        name: 'DDoS Attack Response',
        steps: [
          { order: 1, action: 'Activate DDoS mitigation service', priority: 'critical' },
          { order: 2, action: 'Identify attack vectors and sources', priority: 'high' },
          { order: 3, action: 'Block malicious IPs at firewall', priority: 'high' },
          { order: 4, action: 'Scale infrastructure if possible', priority: 'high' },
          { order: 5, action: 'Contact ISP for assistance', priority: 'medium' },
          { order: 6, action: 'Monitor attack patterns', priority: 'medium' },
          { order: 7, action: 'Implement rate limiting', priority: 'low' },
          { order: 8, action: 'Review and strengthen defenses', priority: 'low' }
        ],
        estimatedTime: '1-3 hours'
      },

      phishing: {
        name: 'Phishing Incident Response',
        steps: [
          { order: 1, action: 'Block phishing emails/URLs', priority: 'critical' },
          { order: 2, action: 'Identify compromised accounts', priority: 'high' },
          { order: 3, action: 'Reset affected user credentials', priority: 'high' },
          { order: 4, action: 'Notify all users about the phishing campaign', priority: 'high' },
          { order: 5, action: 'Check for unauthorized access', priority: 'high' },
          { order: 6, action: 'Report to email provider/authorities', priority: 'medium' },
          { order: 7, action: 'Conduct user awareness training', priority: 'low' },
          { order: 8, action: 'Update email filtering rules', priority: 'low' }
        ],
        estimatedTime: '1-2 hours'
      }
    };
  }

  /**
   * Create new incident
   */
  createIncident(threat) {
    const incidentId = `INC-${String(this.incidentCounter++).padStart(6, '0')}`;
    
    const incident = {
      id: incidentId,
      threat,
      status: 'open',
      severity: threat.severityLevel || 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      timeline: [{
        timestamp: Date.now(),
        event: 'Incident created',
        user: 'system'
      }],
      assignedTo: null,
      playbook: this.playbooks[threat.type] || null,
      completedSteps: [],
      notes: [],
      evidence: [],
      containmentActions: [],
      resolved: false
    };

    this.incidents.set(incidentId, incident);
    console.log(`📋 Incident created: ${incidentId}`);

    return incident;
  }

  /**
   * Assign incident to response team member
   */
  assignIncident(incidentId, userId, userName) {
    const incident = this.incidents.get(incidentId);
    
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    incident.assignedTo = { userId, userName };
    incident.updatedAt = Date.now();
    incident.timeline.push({
      timestamp: Date.now(),
      event: `Assigned to ${userName}`,
      user: 'system'
    });

    console.log(`👤 Incident ${incidentId} assigned to ${userName}`);
    return incident;
  }

  /**
   * Update incident status
   */
  updateStatus(incidentId, newStatus, user = 'system') {
    const validStatuses = ['open', 'investigating', 'contained', 'resolved', 'closed'];
    
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid status: ${newStatus}`);
    }

    const incident = this.incidents.get(incidentId);
    
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    const oldStatus = incident.status;
    incident.status = newStatus;
    incident.updatedAt = Date.now();
    incident.timeline.push({
      timestamp: Date.now(),
      event: `Status changed from ${oldStatus} to ${newStatus}`,
      user
    });

    if (newStatus === 'resolved' || newStatus === 'closed') {
      incident.resolved = true;
      incident.resolvedAt = Date.now();
    }

    console.log(`📝 Incident ${incidentId} status: ${oldStatus} → ${newStatus}`);
    return incident;
  }

  /**
   * Complete playbook step
   */
  completeStep(incidentId, stepOrder, notes = '', user = 'analyst') {
    const incident = this.incidents.get(incidentId);
    
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    if (!incident.playbook) {
      throw new Error('No playbook assigned to this incident');
    }

    const step = incident.playbook.steps.find(s => s.order === stepOrder);
    
    if (!step) {
      throw new Error(`Step ${stepOrder} not found in playbook`);
    }

    incident.completedSteps.push({
      stepOrder,
      action: step.action,
      completedAt: Date.now(),
      completedBy: user,
      notes
    });

    incident.updatedAt = Date.now();
    incident.timeline.push({
      timestamp: Date.now(),
      event: `Completed step ${stepOrder}: ${step.action}`,
      user
    });

    // Auto-update status based on progress
    const totalSteps = incident.playbook.steps.length;
    const completedCount = incident.completedSteps.length;

    if (completedCount === totalSteps) {
      this.updateStatus(incidentId, 'resolved', user);
    } else if (incident.status === 'open') {
      this.updateStatus(incidentId, 'investigating', user);
    }

    console.log(`✅ Step ${stepOrder} completed for ${incidentId}`);
    return incident;
  }

  /**
   * Add containment action
   */
  addContainmentAction(incidentId, action, user = 'analyst') {
    const incident = this.incidents.get(incidentId);
    
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    const containmentAction = {
      action,
      timestamp: Date.now(),
      user,
      id: Date.now().toString(36)
    };

    incident.containmentActions.push(containmentAction);
    incident.updatedAt = Date.now();
    incident.timeline.push({
      timestamp: Date.now(),
      event: `Containment action: ${action}`,
      user
    });

    return incident;
  }

  /**
   * Add evidence
   */
  addEvidence(incidentId, evidence, user = 'analyst') {
    const incident = this.incidents.get(incidentId);
    
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    const evidenceEntry = {
      ...evidence,
      collectedAt: Date.now(),
      collectedBy: user,
      id: Date.now().toString(36)
    };

    incident.evidence.push(evidenceEntry);
    incident.updatedAt = Date.now();

    console.log(`📎 Evidence added to ${incidentId}`);
    return incident;
  }

  /**
   * Add note to incident
   */
  addNote(incidentId, note, user = 'analyst') {
    const incident = this.incidents.get(incidentId);
    
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    incident.notes.push({
      note,
      timestamp: Date.now(),
      user
    });

    incident.updatedAt = Date.now();
    return incident;
  }

  /**
   * Get incident details
   */
  getIncident(incidentId) {
    const incident = this.incidents.get(incidentId);
    
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    return incident;
  }

  /**
   * Get all incidents with filters
   */
  getIncidents(filters = {}) {
    let incidents = Array.from(this.incidents.values());

    if (filters.status) {
      incidents = incidents.filter(i => i.status === filters.status);
    }

    if (filters.severity) {
      incidents = incidents.filter(i => i.severity === filters.severity);
    }

    if (filters.assignedTo) {
      incidents = incidents.filter(i => i.assignedTo?.userId === filters.assignedTo);
    }

    if (filters.resolved !== undefined) {
      incidents = incidents.filter(i => i.resolved === filters.resolved);
    }

    // Sort by most recent first
    incidents.sort((a, b) => b.createdAt - a.createdAt);

    return incidents;
  }

  /**
   * Get incident statistics
   */
  getStats(timeWindowMs = 86400000) { // 24 hours
    const now = Date.now();
    const recentIncidents = Array.from(this.incidents.values())
      .filter(i => now - i.createdAt < timeWindowMs);

    const stats = {
      total: recentIncidents.length,
      byStatus: {},
      bySeverity: {},
      byType: {},
      avgResolutionTime: 0,
      openIncidents: 0,
      resolvedIncidents: 0
    };

    let totalResolutionTime = 0;
    let resolvedCount = 0;

    recentIncidents.forEach(incident => {
      // By status
      stats.byStatus[incident.status] = (stats.byStatus[incident.status] || 0) + 1;

      // By severity
      stats.bySeverity[incident.severity] = (stats.bySeverity[incident.severity] || 0) + 1;

      // By type
      const type = incident.threat.type;
      stats.byType[type] = (stats.byType[type] || 0) + 1;

      // Resolution time
      if (incident.resolved && incident.resolvedAt) {
        totalResolutionTime += (incident.resolvedAt - incident.createdAt);
        resolvedCount++;
        stats.resolvedIncidents++;
      } else {
        stats.openIncidents++;
      }
    });

    if (resolvedCount > 0) {
      stats.avgResolutionTime = Math.round(totalResolutionTime / resolvedCount / 1000 / 60); // minutes
    }

    return stats;
  }

  /**
   * Generate incident report
   */
  generateReport(incidentId) {
    const incident = this.getIncident(incidentId);

    const report = {
      incidentId: incident.id,
      title: `Security Incident Report - ${incident.id}`,
      severity: incident.severity,
      status: incident.status,
      threatType: incident.threat.type,
      
      summary: {
        createdAt: new Date(incident.createdAt).toISOString(),
        resolvedAt: incident.resolvedAt ? new Date(incident.resolvedAt).toISOString() : null,
        duration: incident.resolvedAt ? 
          Math.round((incident.resolvedAt - incident.createdAt) / 1000 / 60) + ' minutes' : 
          'Ongoing',
        assignedTo: incident.assignedTo?.userName || 'Unassigned'
      },

      threatDetails: incident.threat,
      
      timeline: incident.timeline,
      
      responseActions: {
        playbookSteps: incident.completedSteps,
        containmentActions: incident.containmentActions,
        totalSteps: incident.playbook?.steps.length || 0,
        completedSteps: incident.completedSteps.length
      },

      evidence: incident.evidence,
      
      notes: incident.notes,

      recommendations: this.generateRecommendations(incident)
    };

    return report;
  }

  /**
   * Generate recommendations based on incident
   */
  generateRecommendations(incident) {
    const recommendations = [];

    // Generic recommendations based on threat type
    if (incident.threat.type === 'malware') {
      recommendations.push('Update antivirus signatures regularly');
      recommendations.push('Implement application whitelisting');
      recommendations.push('Conduct security awareness training');
    } else if (incident.threat.type === 'ransomware') {
      recommendations.push('Implement offline backup strategy');
      recommendations.push('Enable and test backup restoration regularly');
      recommendations.push('Restrict user permissions to minimum necessary');
    } else if (incident.threat.type === 'phishing') {
      recommendations.push('Implement email filtering and authentication (SPF, DKIM, DMARC)');
      recommendations.push('Conduct phishing simulation training');
      recommendations.push('Enable multi-factor authentication');
    }

    // Add based on severity
    if (incident.severity === 'critical') {
      recommendations.push('Conduct immediate security audit');
      recommendations.push('Review and update incident response plan');
    }

    return recommendations;
  }
}

module.exports = IncidentResponse;
