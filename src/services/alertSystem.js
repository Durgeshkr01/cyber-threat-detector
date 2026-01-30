const nodemailer = require('nodemailer');

/**
 * Email/SMS Alert System
 * Sends notifications for critical threats
 */
class AlertSystem {
  constructor() {
    this.emailTransporter = null;
    this.twilioClient = null;
    this.alertRules = new Map();
    this.alertHistory = [];
    this.escalationLevels = this.initializeEscalation();
    this.webhooks = new Map();
  }

  /**
   * Initialize email transporter
   */
  async initializeEmail(config) {
    this.emailTransporter = nodemailer.createTransporter({
      host: config.smtp?.host || process.env.SMTP_HOST || 'smtp.gmail.com',
      port: config.smtp?.port || process.env.SMTP_PORT || 587,
      secure: config.smtp?.secure || false,
      auth: {
        user: config.smtp?.user || process.env.SMTP_USER,
        pass: config.smtp?.pass || process.env.SMTP_PASS
      }
    });

    console.log('✅ Email transporter initialized');
  }

  /**
   * Initialize Twilio for SMS
   */
  initializeSMS(config) {
    try {
      // In production, use: const twilio = require('twilio');
      // this.twilioClient = twilio(config.accountSid, config.authToken);
      
      this.twilioConfig = {
        accountSid: config.accountSid || process.env.TWILIO_ACCOUNT_SID,
        authToken: config.authToken || process.env.TWILIO_AUTH_TOKEN,
        fromNumber: config.fromNumber || process.env.TWILIO_PHONE_NUMBER
      };

      console.log('✅ SMS service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize SMS:', error.message);
    }
  }

  /**
   * Initialize escalation levels
   */
  initializeEscalation() {
    return {
      level1: {
        name: 'Standard Alert',
        threshold: 0.5,
        channels: ['email'],
        recipients: ['security@company.com']
      },
      level2: {
        name: 'Elevated Alert',
        threshold: 0.7,
        channels: ['email', 'webhook'],
        recipients: ['security@company.com', 'admin@company.com']
      },
      level3: {
        name: 'Critical Alert',
        threshold: 0.85,
        channels: ['email', 'sms', 'webhook'],
        recipients: ['security@company.com', 'admin@company.com', 'cto@company.com'],
        smsRecipients: ['+1234567890']
      },
      level4: {
        name: 'Emergency',
        threshold: 0.95,
        channels: ['email', 'sms', 'webhook', 'call'],
        recipients: ['security@company.com', 'admin@company.com', 'cto@company.com', 'ceo@company.com'],
        smsRecipients: ['+1234567890', '+0987654321']
      }
    };
  }

  /**
   * Send email alert
   */
  async sendEmailAlert(threat, recipients) {
    if (!this.emailTransporter) {
      console.log('⚠️ Email not configured. Skipping email alert.');
      return { sent: false, reason: 'Email not configured' };
    }

    const mailOptions = {
      from: process.env.SMTP_USER || 'security@company.com',
      to: recipients.join(', '),
      subject: `🚨 Security Alert: ${threat.type.toUpperCase()} Detected`,
      html: this.generateEmailTemplate(threat)
    };

    try {
      const info = await this.emailTransporter.sendMail(mailOptions);
      console.log(`📧 Email alert sent: ${info.messageId}`);
      
      return {
        sent: true,
        messageId: info.messageId,
        recipients: recipients
      };
    } catch (error) {
      console.error('❌ Failed to send email:', error.message);
      return { sent: false, error: error.message };
    }
  }

  /**
   * Generate email template
   */
  generateEmailTemplate(threat) {
    const severityColor = {
      critical: '#d32f2f',
      high: '#f57c00',
      medium: '#ffa000',
      low: '#388e3c'
    };

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; }
    .header { background: ${severityColor[threat.severityLevel] || '#333'}; color: white; padding: 20px; }
    .content { padding: 20px; }
    .threat-box { border-left: 4px solid ${severityColor[threat.severityLevel] || '#333'}; padding-left: 15px; margin: 20px 0; }
    .detail { margin: 10px 0; }
    .label { font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🚨 Security Threat Detected</h1>
  </div>
  <div class="content">
    <div class="threat-box">
      <div class="detail">
        <span class="label">Threat Type:</span> ${threat.type.toUpperCase()}
      </div>
      <div class="detail">
        <span class="label">Severity:</span> ${threat.severityLevel?.toUpperCase() || 'UNKNOWN'}
      </div>
      <div class="detail">
        <span class="label">Confidence:</span> ${(threat.confidence * 100).toFixed(1)}%
      </div>
      <div class="detail">
        <span class="label">Description:</span> ${threat.description || 'No description available'}
      </div>
      <div class="detail">
        <span class="label">Detected At:</span> ${new Date(threat.timestamp).toLocaleString()}
      </div>
      ${threat.sourceIP ? `<div class="detail"><span class="label">Source IP:</span> ${threat.sourceIP}</div>` : ''}
      ${threat.targetIP ? `<div class="detail"><span class="label">Target IP:</span> ${threat.targetIP}</div>` : ''}
    </div>

    <h3>Recommended Actions:</h3>
    <ul>
      <li>Review threat details in the dashboard</li>
      <li>Investigate source of the threat</li>
      <li>Apply recommended mitigation measures</li>
      <li>Monitor for related activity</li>
    </ul>

    <p><strong>This is an automated alert from your Cybersecurity Threat Detection System.</strong></p>
  </div>
</body>
</html>
    `;
  }

  /**
   * Send SMS alert
   */
  async sendSMSAlert(threat, phoneNumbers) {
    if (!this.twilioConfig) {
      console.log('⚠️ SMS not configured. Skipping SMS alert.');
      return { sent: false, reason: 'SMS not configured' };
    }

    const message = `🚨 SECURITY ALERT: ${threat.type.toUpperCase()} detected with ${(threat.confidence * 100).toFixed(0)}% confidence. Severity: ${threat.severityLevel}. Check dashboard immediately.`;

    const results = [];

    for (const phoneNumber of phoneNumbers) {
      try {
        // In production with Twilio:
        // const result = await this.twilioClient.messages.create({
        //   body: message,
        //   from: this.twilioConfig.fromNumber,
        //   to: phoneNumber
        // });

        // Simulated for demo
        console.log(`📱 SMS sent to ${phoneNumber}: ${message}`);
        results.push({
          sent: true,
          to: phoneNumber,
          messageId: 'sim_' + Date.now()
        });
      } catch (error) {
        console.error(`❌ Failed to send SMS to ${phoneNumber}:`, error.message);
        results.push({ sent: false, to: phoneNumber, error: error.message });
      }
    }

    return results;
  }

  /**
   * Send webhook notification
   */
  async sendWebhookAlert(threat, webhookUrls) {
    const axios = require('axios');
    const results = [];

    for (const url of webhookUrls) {
      try {
        const payload = {
          type: 'security_alert',
          threat: {
            type: threat.type,
            severity: threat.severityLevel,
            confidence: threat.confidence,
            timestamp: threat.timestamp,
            description: threat.description
          },
          timestamp: new Date().toISOString()
        };

        const response = await axios.post(url, payload, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 5000
        });

        console.log(`🔗 Webhook sent to ${url}: ${response.status}`);
        results.push({ sent: true, url, status: response.status });
      } catch (error) {
        console.error(`❌ Failed to send webhook to ${url}:`, error.message);
        results.push({ sent: false, url, error: error.message });
      }
    }

    return results;
  }

  /**
   * Process alert with escalation
   */
  async processAlert(threat) {
    // Determine escalation level
    const level = this.determineEscalationLevel(threat);
    const escalation = this.escalationLevels[level];

    console.log(`🚨 Processing ${escalation.name} for ${threat.type}`);

    const results = {
      threat,
      escalationLevel: level,
      escalationName: escalation.name,
      notifications: {}
    };

    // Send alerts based on channels
    if (escalation.channels.includes('email')) {
      results.notifications.email = await this.sendEmailAlert(threat, escalation.recipients);
    }

    if (escalation.channels.includes('sms') && escalation.smsRecipients) {
      results.notifications.sms = await this.sendSMSAlert(threat, escalation.smsRecipients);
    }

    if (escalation.channels.includes('webhook')) {
      const webhookUrls = Array.from(this.webhooks.values());
      if (webhookUrls.length > 0) {
        results.notifications.webhooks = await this.sendWebhookAlert(threat, webhookUrls);
      }
    }

    // Record in history
    this.alertHistory.push({
      ...results,
      timestamp: Date.now()
    });

    return results;
  }

  /**
   * Determine escalation level based on threat
   */
  determineEscalationLevel(threat) {
    const score = threat.confidence * (threat.severity || 3) / 5;

    if (score >= this.escalationLevels.level4.threshold) return 'level4';
    if (score >= this.escalationLevels.level3.threshold) return 'level3';
    if (score >= this.escalationLevels.level2.threshold) return 'level2';
    return 'level1';
  }

  /**
   * Add custom alert rule
   */
  addAlertRule(ruleName, condition, actions) {
    this.alertRules.set(ruleName, {
      condition,
      actions,
      enabled: true,
      createdAt: Date.now()
    });

    console.log(`✅ Alert rule added: ${ruleName}`);
  }

  /**
   * Add webhook
   */
  addWebhook(name, url, events = ['all']) {
    this.webhooks.set(name, {
      url,
      events,
      enabled: true,
      addedAt: Date.now()
    });

    console.log(`✅ Webhook added: ${name}`);
  }

  /**
   * Get alert history
   */
  getAlertHistory(limit = 50) {
    return this.alertHistory.slice(-limit).reverse();
  }

  /**
   * Get alert statistics
   */
  getAlertStats(timeWindowMs = 3600000) {
    const now = Date.now();
    const recentAlerts = this.alertHistory.filter(
      a => now - a.timestamp < timeWindowMs
    );

    const stats = {
      total: recentAlerts.length,
      byLevel: {},
      byType: {},
      successRate: 0
    };

    let successCount = 0;

    recentAlerts.forEach(alert => {
      // Count by level
      stats.byLevel[alert.escalationLevel] = (stats.byLevel[alert.escalationLevel] || 0) + 1;
      
      // Count by type
      stats.byType[alert.threat.type] = (stats.byType[alert.threat.type] || 0) + 1;

      // Check if notifications were successful
      const emailSuccess = alert.notifications.email?.sent !== false;
      const smsSuccess = !alert.notifications.sms || 
        alert.notifications.sms.every(s => s.sent);
      
      if (emailSuccess && smsSuccess) {
        successCount++;
      }
    });

    stats.successRate = recentAlerts.length > 0 
      ? (successCount / recentAlerts.length * 100).toFixed(1) + '%'
      : 'N/A';

    return stats;
  }
}

module.exports = AlertSystem;
