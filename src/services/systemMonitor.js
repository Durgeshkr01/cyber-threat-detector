const si = require('systeminformation');
const os = require('os');
const osu = require('node-os-utils');

/**
 * Real System Monitor Service
 * Monitors CPU, RAM, Disk, and System Health in Real-Time
 */
class SystemMonitor {
  constructor() {
    this.cpu = osu.cpu;
    this.mem = osu.mem;
    this.drive = osu.drive;
    this.netstat = osu.netstat;
    this.os = osu.os;
    
    this.currentStats = {
      cpu: 0,
      memory: {},
      disk: {},
      network: {},
      system: {},
      timestamp: new Date()
    };

    this.thresholds = {
      cpuWarning: 70,
      cpuCritical: 90,
      memoryWarning: 75,
      memoryCritical: 90,
      diskWarning: 80,
      diskCritical: 95
    };
  }

  /**
   * Get real-time CPU usage
   */
  async getCPUUsage() {
    try {
      const cpuUsage = await this.cpu.usage();
      const cpuInfo = await si.cpu();
      const currentLoad = await si.currentLoad();
      
      return {
        usage: parseFloat(cpuUsage.toFixed(2)),
        cores: cpuInfo.cores,
        speed: cpuInfo.speed,
        model: cpuInfo.brand,
        temperature: currentLoad.currentLoad,
        status: this.getStatus(cpuUsage, this.thresholds.cpuWarning, this.thresholds.cpuCritical)
      };
    } catch (error) {
      console.error('Error getting CPU usage:', error);
      return { usage: 0, error: error.message };
    }
  }

  /**
   * Get real-time Memory (RAM) usage
   */
  async getMemoryUsage() {
    try {
      const memInfo = await this.mem.info();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      
      return {
        total: this.formatBytes(totalMem),
        used: this.formatBytes(usedMem),
        free: this.formatBytes(freeMem),
        usagePercent: parseFloat(memInfo.usedMemPercentage.toFixed(2)),
        totalBytes: totalMem,
        usedBytes: usedMem,
        freeBytes: freeMem,
        status: this.getStatus(memInfo.usedMemPercentage, this.thresholds.memoryWarning, this.thresholds.memoryCritical)
      };
    } catch (error) {
      console.error('Error getting memory usage:', error);
      return { error: error.message };
    }
  }

  /**
   * Get real-time Disk usage
   */
  async getDiskUsage() {
    try {
      const diskInfo = await si.fsSize();
      const drives = diskInfo.map(disk => ({
        drive: disk.fs,
        total: this.formatBytes(disk.size),
        used: this.formatBytes(disk.used),
        free: this.formatBytes(disk.available),
        usagePercent: parseFloat(disk.use.toFixed(2)),
        mount: disk.mount,
        status: this.getStatus(disk.use, this.thresholds.diskWarning, this.thresholds.diskCritical)
      }));
      
      return {
        drives,
        primaryDrive: drives[0] || null
      };
    } catch (error) {
      console.error('Error getting disk usage:', error);
      return { drives: [], error: error.message };
    }
  }

  /**
   * Get network statistics
   */
  async getNetworkStats() {
    try {
      const networkStats = await si.networkStats();
      const networkInterfaces = await si.networkInterfaces();
      
      const activeInterfaces = networkInterfaces.filter(iface => iface.operstate === 'up');
      
      const stats = networkStats.map(stat => ({
        interface: stat.iface,
        rxBytes: this.formatBytes(stat.rx_bytes),
        txBytes: this.formatBytes(stat.tx_bytes),
        rxSec: this.formatBytes(stat.rx_sec) + '/s',
        txSec: this.formatBytes(stat.tx_sec) + '/s',
        rxDropped: stat.rx_dropped,
        txDropped: stat.tx_dropped,
        rxErrors: stat.rx_errors,
        txErrors: stat.tx_errors
      }));

      return {
        interfaces: activeInterfaces.map(iface => ({
          name: iface.iface,
          ip4: iface.ip4,
          ip6: iface.ip6,
          mac: iface.mac,
          speed: iface.speed,
          type: iface.type
        })),
        stats,
        activeConnections: activeInterfaces.length
      };
    } catch (error) {
      console.error('Error getting network stats:', error);
      return { interfaces: [], stats: [], error: error.message };
    }
  }

  /**
   * Get complete system information
   */
  async getSystemInfo() {
    try {
      const system = await si.system();
      const osInfo = await si.osInfo();
      const time = await si.time();
      
      return {
        manufacturer: system.manufacturer,
        model: system.model,
        version: system.version,
        os: {
          platform: osInfo.platform,
          distro: osInfo.distro,
          release: osInfo.release,
          arch: osInfo.arch,
          hostname: osInfo.hostname
        },
        uptime: this.formatUptime(os.uptime()),
        uptimeSeconds: os.uptime(),
        timezone: time.timezone,
        timezoneName: time.timezoneName
      };
    } catch (error) {
      console.error('Error getting system info:', error);
      return { error: error.message };
    }
  }

  /**
   * Get comprehensive system health snapshot
   */
  async getSystemHealth() {
    try {
      const [cpu, memory, disk, network, system] = await Promise.all([
        this.getCPUUsage(),
        this.getMemoryUsage(),
        this.getDiskUsage(),
        this.getNetworkStats(),
        this.getSystemInfo()
      ]);

      const health = {
        cpu,
        memory,
        disk,
        network,
        system,
        timestamp: new Date(),
        overallStatus: this.calculateOverallStatus(cpu, memory, disk)
      };

      this.currentStats = health;
      return health;
    } catch (error) {
      console.error('Error getting system health:', error);
      return { error: error.message };
    }
  }

  /**
   * Monitor system continuously and emit alerts
   */
  startMonitoring(callback, interval = 5000) {
    console.log('🖥️  Real System Monitoring Started...');
    
    // Initial check
    this.getSystemHealth().then(health => {
      callback(health, this.checkForAlerts(health));
    });

    // Continuous monitoring
    this.monitoringInterval = setInterval(async () => {
      try {
        const health = await this.getSystemHealth();
        const alerts = this.checkForAlerts(health);
        callback(health, alerts);
      } catch (error) {
        console.error('Monitoring error:', error);
      }
    }, interval);
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      console.log('🖥️  System Monitoring Stopped');
    }
  }

  /**
   * Check for alerts based on thresholds
   */
  checkForAlerts(health) {
    const alerts = [];

    // CPU alerts
    if (health.cpu && health.cpu.usage >= this.thresholds.cpuCritical) {
      alerts.push({
        type: 'critical',
        category: 'cpu',
        message: `Critical CPU usage: ${health.cpu.usage}%`,
        value: health.cpu.usage,
        threshold: this.thresholds.cpuCritical,
        timestamp: new Date()
      });
    } else if (health.cpu && health.cpu.usage >= this.thresholds.cpuWarning) {
      alerts.push({
        type: 'warning',
        category: 'cpu',
        message: `High CPU usage: ${health.cpu.usage}%`,
        value: health.cpu.usage,
        threshold: this.thresholds.cpuWarning,
        timestamp: new Date()
      });
    }

    // Memory alerts
    if (health.memory && health.memory.usagePercent >= this.thresholds.memoryCritical) {
      alerts.push({
        type: 'critical',
        category: 'memory',
        message: `Critical memory usage: ${health.memory.usagePercent}%`,
        value: health.memory.usagePercent,
        threshold: this.thresholds.memoryCritical,
        timestamp: new Date()
      });
    } else if (health.memory && health.memory.usagePercent >= this.thresholds.memoryWarning) {
      alerts.push({
        type: 'warning',
        category: 'memory',
        message: `High memory usage: ${health.memory.usagePercent}%`,
        value: health.memory.usagePercent,
        threshold: this.thresholds.memoryWarning,
        timestamp: new Date()
      });
    }

    // Disk alerts
    if (health.disk && health.disk.primaryDrive) {
      const diskUsage = health.disk.primaryDrive.usagePercent;
      if (diskUsage >= this.thresholds.diskCritical) {
        alerts.push({
          type: 'critical',
          category: 'disk',
          message: `Critical disk usage: ${diskUsage}%`,
          value: diskUsage,
          threshold: this.thresholds.diskCritical,
          timestamp: new Date()
        });
      } else if (diskUsage >= this.thresholds.diskWarning) {
        alerts.push({
          type: 'warning',
          category: 'disk',
          message: `High disk usage: ${diskUsage}%`,
          value: diskUsage,
          threshold: this.thresholds.diskWarning,
          timestamp: new Date()
        });
      }
    }

    return alerts;
  }

  /**
   * Helper: Format bytes to human-readable format
   */
  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Helper: Format uptime
   */
  formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    
    return parts.join(' ') || '0m';
  }

  /**
   * Helper: Get status based on thresholds
   */
  getStatus(value, warningThreshold, criticalThreshold) {
    if (value >= criticalThreshold) return 'critical';
    if (value >= warningThreshold) return 'warning';
    return 'normal';
  }

  /**
   * Helper: Calculate overall system status
   */
  calculateOverallStatus(cpu, memory, disk) {
    const statuses = [
      cpu.status,
      memory.status,
      disk.primaryDrive ? disk.primaryDrive.status : 'normal'
    ];

    if (statuses.includes('critical')) return 'critical';
    if (statuses.includes('warning')) return 'warning';
    return 'healthy';
  }
}

module.exports = SystemMonitor;
