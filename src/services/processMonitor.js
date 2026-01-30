const psList = require('ps-list');
const si = require('systeminformation');

/**
 * Real Process Monitor Service
 * Monitors running processes and detects suspicious activity
 */
class ProcessMonitor {
  constructor() {
    this.processHistory = new Map();
    this.suspiciousProcesses = [];
    
    // Known suspicious process names
    this.suspiciousNames = [
      'nc.exe',
      'ncat.exe',
      'mimikatz',
      'powersploit',
      'metasploit',
      'meterpreter',
      'psexec',
      'procdump',
      'keylogger',
      'backdoor'
    ];

    // High resource usage thresholds
    this.thresholds = {
      cpuPercent: 80,
      memoryMB: 1000
    };
  }

  /**
   * Get all running processes
   */
  async getAllProcesses() {
    try {
      const processes = await psList();
      return processes.map(proc => ({
        pid: proc.pid,
        name: proc.name,
        cmd: proc.cmd || '',
        cpu: proc.cpu || 0,
        memory: proc.memory || 0,
        ppid: proc.ppid || 0
      }));
    } catch (error) {
      console.error('Error getting process list:', error);
      return [];
    }
  }

  /**
   * Get detailed process information
   */
  async getProcessDetails() {
    try {
      const processes = await si.processes();
      return {
        all: processes.all,
        running: processes.running,
        blocked: processes.blocked,
        sleeping: processes.sleeping,
        list: processes.list.map(proc => ({
          pid: proc.pid,
          parentPid: proc.parentPid,
          name: proc.name,
          cpu: parseFloat(proc.cpu.toFixed(2)),
          cpuu: parseFloat(proc.cpuu.toFixed(2)),
          cpus: parseFloat(proc.cpus.toFixed(2)),
          mem: parseFloat(proc.mem.toFixed(2)),
          priority: proc.priority,
          memVsz: proc.memVsz,
          memRss: proc.memRss,
          nice: proc.nice,
          started: proc.started,
          state: proc.state,
          tty: proc.tty,
          user: proc.user,
          command: proc.command
        })).filter(p => p.name) // Filter out processes without names
      };
    } catch (error) {
      console.error('Error getting process details:', error);
      return { all: 0, running: 0, list: [] };
    }
  }

  /**
   * Analyze processes for suspicious activity
   */
  async analyzeProcesses() {
    try {
      const processDetails = await this.getProcessDetails();
      const threats = [];

      processDetails.list.forEach(proc => {
        // Check for suspicious process names
        const isSuspiciousName = this.suspiciousNames.some(name => 
          proc.name.toLowerCase().includes(name.toLowerCase()) ||
          (proc.command && proc.command.toLowerCase().includes(name.toLowerCase()))
        );

        if (isSuspiciousName) {
          threats.push({
            type: 'suspicious_process',
            severity: 'critical',
            message: `Suspicious process detected: ${proc.name}`,
            details: proc,
            timestamp: new Date()
          });
        }

        // Check for high CPU usage
        if (proc.cpu > this.thresholds.cpuPercent) {
          threats.push({
            type: 'high_cpu_usage',
            severity: 'medium',
            message: `Process "${proc.name}" using ${proc.cpu}% CPU`,
            details: proc,
            timestamp: new Date()
          });
        }

        // Check for high memory usage
        const memoryMB = proc.memRss / 1024; // Convert to MB
        if (memoryMB > this.thresholds.memoryMB) {
          threats.push({
            type: 'high_memory_usage',
            severity: 'medium',
            message: `Process "${proc.name}" using ${memoryMB.toFixed(2)} MB memory`,
            details: proc,
            timestamp: new Date()
          });
        }

        // Check for processes with no parent (potential orphans or rootkits)
        if (proc.parentPid === 0 && proc.pid !== 0 && proc.name !== 'System') {
          threats.push({
            type: 'orphan_process',
            severity: 'high',
            message: `Orphan process detected: ${proc.name} (PID: ${proc.pid})`,
            details: proc,
            timestamp: new Date()
          });
        }

        // Track process for history
        this.processHistory.set(proc.pid, {
          name: proc.name,
          lastSeen: new Date(),
          cpu: proc.cpu,
          memory: proc.mem
        });
      });

      // Get top processes by CPU and Memory
      const topByCPU = [...processDetails.list]
        .sort((a, b) => b.cpu - a.cpu)
        .slice(0, 10);

      const topByMemory = [...processDetails.list]
        .sort((a, b) => b.mem - a.mem)
        .slice(0, 10);

      return {
        total: processDetails.all,
        running: processDetails.running,
        processes: processDetails.list,
        topByCPU,
        topByMemory,
        threats,
        stats: {
          totalProcesses: processDetails.all,
          runningProcesses: processDetails.running,
          suspiciousProcesses: threats.filter(t => t.type === 'suspicious_process').length,
          highCPUProcesses: threats.filter(t => t.type === 'high_cpu_usage').length,
          highMemoryProcesses: threats.filter(t => t.type === 'high_memory_usage').length,
          threatsDetected: threats.length
        }
      };
    } catch (error) {
      console.error('Error analyzing processes:', error);
      return {
        total: 0,
        running: 0,
        processes: [],
        topByCPU: [],
        topByMemory: [],
        threats: [],
        error: error.message
      };
    }
  }

  /**
   * Get process by PID
   */
  async getProcessByPID(pid) {
    try {
      const processes = await this.getAllProcesses();
      return processes.find(p => p.pid === parseInt(pid));
    } catch (error) {
      console.error('Error getting process by PID:', error);
      return null;
    }
  }

  /**
   * Search processes by name
   */
  async searchProcesses(searchTerm) {
    try {
      const processes = await this.getAllProcesses();
      return processes.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.cmd && p.cmd.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    } catch (error) {
      console.error('Error searching processes:', error);
      return [];
    }
  }

  /**
   * Start continuous process monitoring
   */
  startMonitoring(callback, interval = 10000) {
    console.log('⚙️  Real Process Monitoring Started...');
    
    // Initial analysis
    this.analyzeProcesses().then(analysis => {
      callback(analysis);
    });

    // Continuous monitoring
    this.monitoringInterval = setInterval(async () => {
      try {
        const analysis = await this.analyzeProcesses();
        callback(analysis);
      } catch (error) {
        console.error('Process monitoring error:', error);
      }
    }, interval);
  }

  /**
   * Stop process monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      console.log('⚙️  Process Monitoring Stopped');
    }
  }

  /**
   * Add process name to suspicious list
   */
  addSuspiciousProcess(processName) {
    if (!this.suspiciousNames.includes(processName)) {
      this.suspiciousNames.push(processName);
      console.log(`⚠️  Added "${processName}" to suspicious processes list`);
    }
  }

  /**
   * Remove process name from suspicious list
   */
  removeSuspiciousProcess(processName) {
    const index = this.suspiciousNames.indexOf(processName);
    if (index > -1) {
      this.suspiciousNames.splice(index, 1);
      console.log(`✅ Removed "${processName}" from suspicious processes list`);
    }
  }

  /**
   * Clean up old process history
   */
  cleanupHistory(olderThanMinutes = 60) {
    const cutoffTime = new Date(Date.now() - olderThanMinutes * 60 * 1000);
    for (const [pid, data] of this.processHistory.entries()) {
      if (data.lastSeen < cutoffTime) {
        this.processHistory.delete(pid);
      }
    }
  }
}

module.exports = ProcessMonitor;
