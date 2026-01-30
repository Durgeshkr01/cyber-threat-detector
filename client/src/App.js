import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, limitToLast, query } from 'firebase/database';
import io from 'socket.io-client';
import axios from 'axios';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ThreatList from './components/ThreatList';
import NetworkMonitor from './components/NetworkMonitor';
import ThreatStats from './components/ThreatStats';
import AlertPanel from './components/AlertPanel';
import ThreatTimeline from './components/ThreatTimeline';
import ThreatIntelligence from './components/ThreatIntelligence';
import ExportReport from './components/ExportReport';
import ManualScanPanel from './components/ManualScanPanel';
import ThreatHistory from './components/ThreatHistory';
import InstallPWA from './components/InstallPWA';
import firebaseConfig from './config/firebase';
import './App.css';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Connect to Socket.io server
const socket = io('http://localhost:5000');

function App() {
  const [user, setUser] = useState(null);
  const [threats, setThreats] = useState([]);
  const [trafficData, setTrafficData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    malware: 0,
    phishing: 0,
    unauthorized: 0,
    bySeverity: { critical: 0, high: 0, medium: 0, low: 0 }
  });

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('cyberShieldUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('cyberShieldUser');
  };

  useEffect(() => {
    // Check for saved user session
    const savedUser = localStorage.getItem('cyberShieldUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    // Listen to Firebase Realtime Database
    const threatsRef = ref(database, 'live-threats');
    const threatsQuery = query(threatsRef, limitToLast(50));
    
    onValue(threatsQuery, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const threatsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setThreats(threatsArray.reverse());
      }
    });

    const trafficRef = ref(database, 'traffic-analysis');
    const trafficQuery = query(trafficRef, limitToLast(20));
    
    onValue(trafficQuery, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const trafficArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setTrafficData(trafficArray);
      }
    });

    // Socket.io listeners
    socket.on('new-threat', (threat) => {
      setThreats(prev => [threat, ...prev].slice(0, 50));
      setAlerts(prev => [{
        id: Date.now(),
        message: `New ${threat.type} threat detected!`,
        severity: threat.severity,
        timestamp: new Date().toISOString()
      }, ...prev].slice(0, 10));
    });

    socket.on('traffic-update', (traffic) => {
      setTrafficData(prev => [...prev, traffic].slice(-20));
    });

    socket.on('new-threat-alert', (threat) => {
      setAlerts(prev => [{
        id: Date.now(),
        message: `⚠️ ${threat.type.toUpperCase()}: ${threat.confidence}% confidence`,
        severity: threat.severity,
        timestamp: new Date().toISOString()
      }, ...prev].slice(0, 10));
    });

    // Fetch stats from API
    fetchStats();
    const statsInterval = setInterval(fetchStats, 30000); // Update every 30s

    return () => {
      clearInterval(statsInterval);
      socket.off('new-threat');
      socket.off('traffic-update');
      socket.off('new-threat-alert');
    };
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/threats/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const runDetection = async (scanType = 'all') => {
    setIsScanning(true);
    
    try {
      const scenarios = [];
      
      // Add scenarios based on scanType
      if (scanType === 'all' || scanType === 'malware') {
        scenarios.push({
          type: 'malware',
          data: {
            fileSize: Math.random() > 0.5 ? 0.85 : 0.3,
            executionAttempts: Math.random() > 0.5 ? 0.9 : 0.2,
            systemCalls: Math.random() > 0.5 ? 0.88 : 0.25,
            networkActivity: Math.random() > 0.5 ? 0.75 : 0.3
          }
        });
      }
      
      if (scanType === 'all' || scanType === 'phishing') {
        scenarios.push({
          type: 'phishing',
          data: {
            suspiciousLinks: Math.random() > 0.6 ? 0.9 : 0.15,
            urgentLanguage: Math.random() > 0.6 ? 0.85 : 0.2,
            spoofedDomain: Math.random() > 0.6 ? 0.8 : 0.1,
            requestsCredentials: Math.random() > 0.6 ? 0.95 : 0.15
          }
        });
      }
      
      if (scanType === 'all' || scanType === 'unauthorized') {
        scenarios.push({
          type: 'unauthorized',
          data: {
            failedLoginAttempts: Math.floor(Math.random() * 10),
            unusualTimeAccess: Math.random() > 0.5,
            unknownLocation: Math.random() > 0.5,
            privilegeEscalation: Math.random() > 0.7,
            suspiciousIP: Math.random() > 0.6
          }
        });
      }
      
      if (scanType === 'all' || scanType === 'network') {
        scenarios.push({
          type: 'traffic',
          data: Math.random() > 0.5 ? {
            packetsPerSecond: 1500 + Math.random() * 1000,
            bandwidth: 20000000 + Math.random() * 30000000,
            activeConnections: 300 + Math.floor(Math.random() * 200),
            destinationPort: 8080,
            protocol: 'UNKNOWN'
          } : {
            packetsPerSecond: 80 + Math.random() * 40,
            bandwidth: 800000 + Math.random() * 400000,
            activeConnections: 40 + Math.floor(Math.random() * 20),
            destinationPort: 443,
            protocol: 'HTTPS'
          }
        });
      }

      // Run selected detections
      for (const scenario of scenarios) {
        if (scenario.type === 'malware') {
          await axios.post('http://localhost:5000/api/detect/malware', scenario.data);
        } else if (scenario.type === 'phishing') {
          await axios.post('http://localhost:5000/api/detect/phishing', scenario.data);
        } else if (scenario.type === 'unauthorized') {
          await axios.post('http://localhost:5000/api/detect/unauthorized-access', scenario.data);
        } else if (scenario.type === 'traffic') {
          await axios.post('http://localhost:5000/api/analyze/traffic', scenario.data);
        }
        
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      fetchStats();
      
      setAlerts(prev => [{
        id: Date.now(),
        message: `✅ ${scanType === 'all' ? 'All scans' : scanType + ' scan'} completed successfully`,
        severity: 'low',
        timestamp: new Date().toISOString()
      }, ...prev].slice(0, 10));

    } catch (error) {
      console.error('Detection error:', error);
      setAlerts(prev => [{
        id: Date.now(),
        message: '❌ Detection scan failed',
        severity: 'high',
        timestamp: new Date().toISOString()
      }, ...prev].slice(0, 10));
    } finally {
      setIsScanning(false);
    }
  };

  // Show login page if not authenticated
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      <header className="app-header">
        <div>
          <h1>🛡️ Cybersecurity Threat Detection Agent</h1>
          <p className="tagline">Real-time AI-powered threat monitoring & analysis</p>
        </div>
        <div className="user-info">
          <div className="user-details">
            <span className="user-name">👤 {user.name}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </header>

      <div className="container">
        <Dashboard stats={stats} threats={threats} />
        <ManualScanPanel onScan={runDetection} scanning={isScanning} />
        <AlertPanel alerts={alerts} />
        
        <div className="content-grid">
          <div className="left-panel">
            <ThreatStats stats={stats} />
            <NetworkMonitor trafficData={trafficData} />
          </div>
          
          <div className="right-panel">
            <ThreatList threats={threats} />
          </div>
        </div>

        {/* Timeline and Intelligence Section */}
        <div className="features-section">
          <ThreatTimeline threats={threats} />
          <ThreatIntelligence />
        </div>

        {/* Threat History Section */}
        <ThreatHistory />

        {/* Export Report Section */}
        <div className="export-section">
          <ExportReport threats={threats} stats={stats} />
        </div>
      </div>

      <footer className="app-footer">
        <p>Powered by Firebase, TensorFlow.js & React | Hackathon 2026</p>
      </footer>

      {/* PWA Install Button */}
      <InstallPWA />
    </div>
  );
}

export default App;