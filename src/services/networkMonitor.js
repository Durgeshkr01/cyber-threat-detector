const netstat = require('node-netstat');
const si = require('systeminformation');

/**
 * Real Network Monitor Service
 * Monitors network connections, ports, and traffic in real-time
 */
class NetworkMonitor {
  constructor() {
    this.activeConnections = [];
    this.suspiciousIPs = [];
    this.knownMaliciousIPs = [
      // Add known malicious IPs here
      '0.0.0.0',
      '127.0.0.1' // Localhost (for demo purposes)
    ];
    
    this.suspiciousPorts = [
      23,   // Telnet
      135,  // RPC
      139,  // NetBIOS
      445,  // SMB
      1433, // MSSQL
      3389, // RDP (if not expected)
      4444, // Metasploit default
      5555, // Android Debug Bridge
      6667, // IRC
      31337 // Back Orifice
    ];
  }

  /**
   * Get all active network connections
   */
  async getActiveConnections() {
    return new Promise((resolve) => {
      const connections = [];
      
      netstat({
        filter: {
          state: ['ESTABLISHED', 'LISTENING', 'TIME_WAIT']
        },
        limit: 100
      }, (data) => {
        if (data) {
          connections.push({
            protocol: data.protocol,
            localAddress: data.local.address,
            localPort: data.local.port,
            remoteAddress: data.remote ? data.remote.address : null,
            remotePort: data.remote ? data.remote.port : null,
            state: data.state,
            pid: data.pid,
            process: data.process || 'Unknown'
          });
        }
      }, () => {
        resolve(connections);
      });
      
      // Timeout after 3 seconds
      setTimeout(() => resolve(connections), 3000);
    });
  }

  /**
   * Get open ports on the system
   */
  async getOpenPorts() {
    return new Promise((resolve) => {
      const openPorts = [];
      
      netstat({
        filter: {
          state: 'LISTENING'
        },
        limit: 50
      }, (data) => {
        if (data && data.local) {
          openPorts.push({
            port: data.local.port,
            protocol: data.protocol,
            address: data.local.address,
            pid: data.pid,
            process: data.process || 'Unknown',
            isSuspicious: this.suspiciousPorts.includes(parseInt(data.local.port))
          });
        }
      }, () => {
        // Remove duplicates
        const uniquePorts = openPorts.filter((port, index, self) =>
          index === self.findIndex(p => p.port === port.port && p.protocol === port.protocol)
        );
        resolve(uniquePorts);
      });
      
      // Timeout after 3 seconds
      setTimeout(() => resolve(openPorts), 3000);
    });
  }

  /**
   * Analyze network connections for threats
   */
  async analyzeConnections() {
    try {
      const connections = await this.getActiveConnections();
      const openPorts = await this.getOpenPorts();
      
      const threats = [];
      
      // Check for suspicious connections
      connections.forEach(conn => {
        // Check for connections to known malicious IPs
        if (conn.remoteAddress && this.knownMaliciousIPs.includes(conn.remoteAddress)) {
          threats.push({
            type: 'malicious_ip',
            severity: 'high',
            message: `Connection to known malicious IP: ${conn.remoteAddress}`,
            details: conn,
            timestamp: new Date()
          });
        }

        // Check for unusual ports
        if (conn.remotePort && this.suspiciousPorts.includes(parseInt(conn.remotePort))) {
          threats.push({
            type: 'suspicious_port',
            severity: 'medium',
            message: `Connection to suspicious port: ${conn.remotePort}`,
            details: conn,
            timestamp: new Date()
          });
        }

        // Check for too many connections from same process
        const sameProcessConnections = connections.filter(c => c.process === conn.process);
        if (sameProcessConnections.length > 20 && conn.process !== 'Unknown') {
          threats.push({
            type: 'excessive_connections',
            severity: 'medium',
            message: `Process "${conn.process}" has ${sameProcessConnections.length} active connections`,
            details: conn,
            timestamp: new Date()
          });
        }
      });

      // Check for suspicious open ports
      openPorts.forEach(port => {
        if (port.isSuspicious) {
          threats.push({
            type: 'suspicious_listening_port',
            severity: 'high',
            message: `Suspicious port ${port.port} is listening (${port.process})`,
            details: port,
            timestamp: new Date()
          });
        }
      });

      return {
        connections,
        openPorts,
        threats,
        stats: {
          totalConnections: connections.length,
          establishedConnections: connections.filter(c => c.state === 'ESTABLISHED').length,
          listeningPorts: openPorts.length,
          suspiciousPorts: openPorts.filter(p => p.isSuspicious).length,
          threatsDetected: threats.length
        }
      };
    } catch (error) {
      console.error('Error analyzing network connections:', error);
      return {
        connections: [],
        openPorts: [],
        threats: [],
        error: error.message
      };
    }
  }

  /**
   * Get network interface details
   */
  async getNetworkInterfaces() {
    try {
      const interfaces = await si.networkInterfaces();
      return interfaces.map(iface => ({
        name: iface.iface,
        ip4: iface.ip4,
        ip6: iface.ip6,
        mac: iface.mac,
        internal: iface.internal,
        virtual: iface.virtual,
        operstate: iface.operstate,
        type: iface.type,
        speed: iface.speed,
        mtu: iface.mtu
      }));
    } catch (error) {
      console.error('Error getting network interfaces:', error);
      return [];
    }
  }

  /**
   * Get current network traffic statistics
   */
  async getNetworkTraffic() {
    try {
      const stats = await si.networkStats();
      return stats.map(stat => ({
        interface: stat.iface,
        operstate: stat.operstate,
        rxBytes: stat.rx_bytes,
        txBytes: stat.tx_bytes,
        rxSec: stat.rx_sec,
        txSec: stat.tx_sec,
        rxDropped: stat.rx_dropped,
        txDropped: stat.tx_dropped,
        rxErrors: stat.rx_errors,
        txErrors: stat.tx_errors
      }));
    } catch (error) {
      console.error('Error getting network traffic:', error);
      return [];
    }
  }

  /**
   * Start continuous network monitoring
   */
  startMonitoring(callback, interval = 10000) {
    console.log('🌐 Real Network Monitoring Started...');
    
    // Initial analysis
    this.analyzeConnections().then(analysis => {
      callback(analysis);
    });

    // Continuous monitoring
    this.monitoringInterval = setInterval(async () => {
      try {
        const analysis = await this.analyzeConnections();
        callback(analysis);
      } catch (error) {
        console.error('Network monitoring error:', error);
      }
    }, interval);
  }

  /**
   * Stop network monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      console.log('🌐 Network Monitoring Stopped');
    }
  }

  /**
   * Add IP to suspicious list
   */
  addSuspiciousIP(ip) {
    if (!this.knownMaliciousIPs.includes(ip)) {
      this.knownMaliciousIPs.push(ip);
      console.log(`⚠️  Added ${ip} to suspicious IPs list`);
    }
  }

  /**
   * Remove IP from suspicious list
   */
  removeSuspiciousIP(ip) {
    const index = this.knownMaliciousIPs.indexOf(ip);
    if (index > -1) {
      this.knownMaliciousIPs.splice(index, 1);
      console.log(`✅ Removed ${ip} from suspicious IPs list`);
    }
  }
}

module.exports = NetworkMonitor;
