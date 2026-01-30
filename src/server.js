const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const { initializeFirebase, getRealtimeDb } = require('./config/firebase');
const apiRoutes = require('./routes/api');
const sampleData = require('./utils/sampleData');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Firebase
initializeFirebase();

// Set Socket.io instance to API routes
apiRoutes.setIO(io);

// Routes
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Cybersecurity Threat Detection Agent is running' });
});

// Socket.io for real-time updates
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Listen to Firebase Realtime Database changes
  const realtimeDb = getRealtimeDb();
  
  const threatsRef = realtimeDb.ref('live-threats');
  threatsRef.limitToLast(1).on('child_added', (snapshot) => {
    socket.emit('new-threat', snapshot.val());
  });

  const trafficRef = realtimeDb.ref('traffic-analysis');
  trafficRef.limitToLast(1).on('child_added', (snapshot) => {
    socket.emit('traffic-update', snapshot.val());
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Generate fake/sample monitoring data
const generateFakeSystemHealth = () => {
  const cpuUsage = 20 + Math.random() * 60;
  const memoryUsage = 30 + Math.random() * 50;
  const diskUsage = 40 + Math.random() * 40;
  
  return {
    timestamp: new Date().toISOString(),
    cpu: {
      usage: cpuUsage,
      cores: 4,
      temperature: 45 + Math.random() * 30
    },
    memory: {
      usage: memoryUsage,
      total: 16384,
      used: (16384 * memoryUsage) / 100,
      free: (16384 * (100 - memoryUsage)) / 100
    },
    disk: {
      usage: diskUsage,
      total: 512000,
      used: (512000 * diskUsage) / 100,
      free: (512000 * (100 - diskUsage)) / 100
    },
    alerts: cpuUsage > 70 || memoryUsage > 75 ? [{
      type: cpuUsage > 70 ? 'cpu' : 'memory',
      severity: 'warning',
      message: `${cpuUsage > 70 ? 'CPU' : 'Memory'} usage is high: ${cpuUsage > 70 ? cpuUsage.toFixed(1) : memoryUsage.toFixed(1)}%`,
      timestamp: new Date().toISOString()
    }] : []
  };
};

const generateFakeNetworkAnalysis = () => {
  const trafficData = sampleData.generateTrafficData(Math.random() > 0.7);
  const hasThreats = Math.random() > 0.6;
  
  return {
    timestamp: new Date().toISOString(),
    packetsPerSecond: trafficData.packetsPerSecond,
    bandwidth: trafficData.bandwidth,
    activeConnections: trafficData.activeConnections,
    protocol: trafficData.protocol,
    threats: hasThreats ? [{
      type: 'network',
      severity: trafficData.packetsPerSecond > 1000 ? 'high' : 'medium',
      message: `Suspicious network activity detected: ${trafficData.packetsPerSecond.toFixed(0)} packets/sec`,
      source: `192.168.1.${Math.floor(Math.random() * 255)}`,
      destination: `10.0.0.${Math.floor(Math.random() * 255)}`,
      port: trafficData.destinationPort,
      timestamp: new Date().toISOString()
    }] : []
  };
};

const generateFakeProcessAnalysis = () => {
  const processes = [
    { name: 'chrome.exe', cpu: 15 + Math.random() * 20, memory: 500 + Math.random() * 500 },
    { name: 'node.exe', cpu: 5 + Math.random() * 10, memory: 200 + Math.random() * 300 },
    { name: 'vscode.exe', cpu: 10 + Math.random() * 15, memory: 300 + Math.random() * 400 },
    { name: 'system', cpu: 2 + Math.random() * 5, memory: 100 + Math.random() * 100 }
  ];
  
  const hasSuspicious = Math.random() > 0.7;
  
  return {
    timestamp: new Date().toISOString(),
    totalProcesses: 150 + Math.floor(Math.random() * 50),
    topProcesses: processes,
    threats: hasSuspicious ? [{
      type: 'process',
      severity: 'medium',
      message: `Suspicious process detected: unknown_${Math.floor(Math.random() * 1000)}.exe`,
      processName: `unknown_${Math.floor(Math.random() * 1000)}.exe`,
      pid: Math.floor(Math.random() * 10000),
      cpu: 25 + Math.random() * 30,
      timestamp: new Date().toISOString()
    }] : []
  };
};

// Simulated System Monitoring with Fake Data
const startFakeMonitoring = () => {
  console.log('🚀 Starting SIMULATED System Monitoring with Fake Data...');
  
  // System Health Monitoring (every 5 seconds)
  setInterval(() => {
    const health = generateFakeSystemHealth();
    io.emit('system-health', health);
    
    if (health.alerts && health.alerts.length > 0) {
      health.alerts.forEach(alert => {
        io.emit('system-alert', alert);
        console.log(`⚠️  ${alert.type.toUpperCase()}: ${alert.message}`);
      });
    }
  }, 5000);

  // Network Monitoring (every 10 seconds)
  setInterval(() => {
    const analysis = generateFakeNetworkAnalysis();
    io.emit('network-analysis', analysis);
    
    if (analysis.threats && analysis.threats.length > 0) {
      analysis.threats.forEach(threat => {
        io.emit('network-threat', threat);
        console.log(`🌐 NETWORK THREAT: ${threat.message}`);
      });
    }
  }, 10000);

  // Process Monitoring (every 10 seconds)
  setInterval(() => {
    const analysis = generateFakeProcessAnalysis();
    io.emit('process-analysis', analysis);
    
    if (analysis.threats && analysis.threats.length > 0) {
      analysis.threats.forEach(threat => {
        io.emit('process-threat', threat);
        console.log(`⚙️  PROCESS THREAT: ${threat.message}`);
      });
    }
  }, 10000);

  console.log('✅ Simulated monitoring services started successfully!');
};

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║   🛡️  Cybersecurity Threat Detection Agent         ║
  ║                                                       ║
  ║   Server running on port ${PORT}                      ║
  ║   Environment: ${process.env.NODE_ENV || 'development'}                           ║
  ║                                                       ║
  ║   API: http://localhost:${PORT}/api                   ║
  ║   Health: http://localhost:${PORT}/health             ║
  ║                                                       ║
  ║   🎭 SIMULATED MONITORING ENABLED (Fake Data)       ║
  ║   ✅ Generating sample CPU, RAM, Disk data          ║
  ║   ✅ Generating sample network activity             ║
  ║   ✅ Generating sample process data                 ║
  ╚═══════════════════════════════════════════════════════╝
  `);

  // Start Simulated Monitoring with Fake Data
  startFakeMonitoring();
});

module.exports = { app, io };
