const net = require('net');
const dns = require('dns').promises;

/**
 * Port Scanner Tool
 * Network port scanning functionality
 */
class PortScanner {
  constructor() {
    this.commonPorts = {
      20: 'FTP Data',
      21: 'FTP Control',
      22: 'SSH',
      23: 'Telnet',
      25: 'SMTP',
      53: 'DNS',
      80: 'HTTP',
      110: 'POP3',
      143: 'IMAP',
      443: 'HTTPS',
      465: 'SMTPS',
      587: 'SMTP',
      993: 'IMAPS',
      995: 'POP3S',
      3306: 'MySQL',
      3389: 'RDP',
      5432: 'PostgreSQL',
      5900: 'VNC',
      6379: 'Redis',
      8080: 'HTTP Proxy',
      8443: 'HTTPS Alt',
      27017: 'MongoDB'
    };

    this.scanResults = [];
    this.isScanning = false;
  }

  /**
   * Scan a single port
   */
  async scanPort(host, port, timeout = 2000) {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      let status = 'closed';
      let service = this.commonPorts[port] || 'Unknown';

      socket.setTimeout(timeout);

      socket.on('connect', () => {
        status = 'open';
        socket.destroy();
      });

      socket.on('timeout', () => {
        status = 'filtered';
        socket.destroy();
      });

      socket.on('error', () => {
        status = 'closed';
      });

      socket.on('close', () => {
        resolve({
          port,
          status,
          service,
          timestamp: Date.now()
        });
      });

      socket.connect(port, host);
    });
  }

  /**
   * Scan multiple ports
   */
  async scanPorts(host, ports, options = {}) {
    this.isScanning = true;
    const { timeout = 2000, concurrent = 10 } = options;
    const results = [];

    console.log(`🔍 Starting port scan on ${host}...`);

    // Scan in batches
    for (let i = 0; i < ports.length; i += concurrent) {
      const batch = ports.slice(i, i + concurrent);
      const batchResults = await Promise.all(
        batch.map(port => this.scanPort(host, port, timeout))
      );
      results.push(...batchResults);

      // Progress update
      if ((i + concurrent) % 50 === 0) {
        console.log(`Progress: ${Math.min(i + concurrent, ports.length)}/${ports.length} ports scanned`);
      }
    }

    this.isScanning = false;
    this.scanResults = results;

    const openPorts = results.filter(r => r.status === 'open');
    console.log(`✅ Scan complete. Found ${openPorts.length} open ports`);

    return {
      host,
      totalPorts: ports.length,
      openPorts: openPorts.length,
      closedPorts: results.filter(r => r.status === 'closed').length,
      filteredPorts: results.filter(r => r.status === 'filtered').length,
      results: results,
      openPortDetails: openPorts,
      scanTime: Date.now()
    };
  }

  /**
   * Quick scan of common ports
   */
  async quickScan(host) {
    const commonPorts = Object.keys(this.commonPorts).map(Number);
    return await this.scanPorts(host, commonPorts, { concurrent: 20 });
  }

  /**
   * Full scan of all ports (1-65535)
   */
  async fullScan(host) {
    const allPorts = Array.from({ length: 65535 }, (_, i) => i + 1);
    return await this.scanPorts(host, allPorts, { concurrent: 50, timeout: 1000 });
  }

  /**
   * Scan specific port range
   */
  async rangeScan(host, startPort, endPort) {
    const ports = Array.from(
      { length: endPort - startPort + 1 },
      (_, i) => startPort + i
    );
    return await this.scanPorts(host, ports);
  }

  /**
   * Detect OS based on open ports
   */
  detectOS(scanResults) {
    const openPorts = scanResults.openPortDetails.map(p => p.port);
    
    const signatures = [
      {
        os: 'Windows Server',
        ports: [135, 139, 445, 3389],
        confidence: 0
      },
      {
        os: 'Linux Server',
        ports: [22, 80, 443],
        confidence: 0
      },
      {
        os: 'macOS',
        ports: [22, 548, 5900],
        confidence: 0
      },
      {
        os: 'Database Server',
        ports: [3306, 5432, 27017, 6379],
        confidence: 0
      }
    ];

    signatures.forEach(sig => {
      const matches = sig.ports.filter(p => openPorts.includes(p)).length;
      sig.confidence = matches / sig.ports.length;
    });

    const bestMatch = signatures.reduce((best, current) => 
      current.confidence > best.confidence ? current : best
    );

    return {
      detectedOS: bestMatch.confidence > 0.5 ? bestMatch.os : 'Unknown',
      confidence: bestMatch.confidence,
      allMatches: signatures.filter(s => s.confidence > 0)
    };
  }

  /**
   * Identify vulnerabilities based on open ports
   */
  identifyVulnerabilities(scanResults) {
    const vulnerabilities = [];
    const openPorts = scanResults.openPortDetails;

    openPorts.forEach(portInfo => {
      const { port, service } = portInfo;

      // Check for common vulnerabilities
      if (port === 23) {
        vulnerabilities.push({
          port,
          service,
          vulnerability: 'Telnet - Unencrypted Protocol',
          severity: 'high',
          recommendation: 'Disable Telnet and use SSH instead'
        });
      }

      if (port === 21) {
        vulnerabilities.push({
          port,
          service,
          vulnerability: 'FTP - Unencrypted File Transfer',
          severity: 'medium',
          recommendation: 'Use SFTP or FTPS instead'
        });
      }

      if (port === 3389) {
        vulnerabilities.push({
          port,
          service,
          vulnerability: 'RDP Exposed - Brute Force Risk',
          severity: 'high',
          recommendation: 'Use VPN or restrict access by IP'
        });
      }

      if (port === 27017) {
        vulnerabilities.push({
          port,
          service,
          vulnerability: 'MongoDB Exposed - Potential Data Leak',
          severity: 'critical',
          recommendation: 'Bind to localhost only and use authentication'
        });
      }

      if (port === 6379) {
        vulnerabilities.push({
          port,
          service,
          vulnerability: 'Redis Exposed - Unauthorized Access Risk',
          severity: 'critical',
          recommendation: 'Configure password and bind to localhost'
        });
      }

      if (port === 3306 || port === 5432) {
        vulnerabilities.push({
          port,
          service,
          vulnerability: 'Database Port Exposed',
          severity: 'high',
          recommendation: 'Restrict access to application servers only'
        });
      }
    });

    return {
      totalVulnerabilities: vulnerabilities.length,
      critical: vulnerabilities.filter(v => v.severity === 'critical').length,
      high: vulnerabilities.filter(v => v.severity === 'high').length,
      medium: vulnerabilities.filter(v => v.severity === 'medium').length,
      vulnerabilities
    };
  }

  /**
   * Resolve hostname to IP
   */
  async resolveHost(hostname) {
    try {
      const addresses = await dns.resolve4(hostname);
      return addresses[0];
    } catch (error) {
      throw new Error(`Failed to resolve hostname: ${hostname}`);
    }
  }

  /**
   * Generate scan report
   */
  generateReport(scanResults) {
    const osInfo = this.detectOS(scanResults);
    const vulnerabilities = this.identifyVulnerabilities(scanResults);

    return {
      summary: {
        host: scanResults.host,
        scanTime: new Date(scanResults.scanTime).toISOString(),
        totalPorts: scanResults.totalPorts,
        openPorts: scanResults.openPorts,
        closedPorts: scanResults.closedPorts,
        filteredPorts: scanResults.filteredPorts
      },
      osDetection: osInfo,
      vulnerabilities,
      portDetails: scanResults.openPortDetails,
      riskScore: this.calculateRiskScore(scanResults, vulnerabilities)
    };
  }

  /**
   * Calculate overall risk score
   */
  calculateRiskScore(scanResults, vulnerabilities) {
    let score = 0;

    // More open ports = higher risk
    score += Math.min(scanResults.openPorts * 2, 30);

    // Vulnerabilities add to risk
    score += vulnerabilities.critical * 20;
    score += vulnerabilities.high * 10;
    score += vulnerabilities.medium * 5;

    return {
      score: Math.min(score, 100),
      level: score > 70 ? 'critical' : score > 40 ? 'high' : score > 20 ? 'medium' : 'low'
    };
  }

  /**
   * Stop ongoing scan
   */
  stopScan() {
    this.isScanning = false;
    console.log('⏹️ Port scan stopped');
  }
}

module.exports = PortScanner;
