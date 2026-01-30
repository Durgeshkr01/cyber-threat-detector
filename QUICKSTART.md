# Quick Start Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Firebase account

## Installation

### 1. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

Or use the quick install command:
```bash
npm run install-all
```

### 2. Firebase Setup

Follow the detailed guide in `FIREBASE_SETUP.md` to:
1. Create Firebase project
2. Enable Firestore and Realtime Database
3. Download service account credentials
4. Configure environment variables

Quick setup:
```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your Firebase credentials
# Then save your firebase-credentials.json in the root directory
```

### 3. Update Firebase Config

Edit `client/src/config/firebase.js` with your Firebase web app credentials from Firebase Console.

### 4. Start the Application

**Terminal 1 - Backend Server:**
```bash
npm start
```

**Terminal 2 - Frontend Dashboard:**
```bash
npm run client
```

The backend will run on `http://localhost:5000`
The frontend will run on `http://localhost:3000`

## Testing the System

### Option 1: Automatic Demo Mode
The system automatically generates demo threats every 15 seconds when running in development mode.

### Option 2: Manual API Testing
Run the test script:
```bash
node src/utils/testApi.js
```

### Option 3: API Endpoints

Test individual endpoints using curl or Postman:

```bash
# Health check
curl http://localhost:5000/health

# Detect malware
curl -X POST http://localhost:5000/api/detect/malware \
  -H "Content-Type: application/json" \
  -d '{
    "fileSize": 0.85,
    "executionAttempts": 0.9,
    "systemCalls": 0.88,
    "networkActivity": 0.75
  }'

# Detect phishing
curl -X POST http://localhost:5000/api/detect/phishing \
  -H "Content-Type: application/json" \
  -d '{
    "suspiciousLinks": 0.9,
    "urgentLanguage": 0.85,
    "spoofedDomain": 0.8,
    "requestsCredentials": 0.95
  }'

# Analyze network traffic
curl -X POST http://localhost:5000/api/analyze/traffic \
  -H "Content-Type: application/json" \
  -d '{
    "packetsPerSecond": 2500,
    "bandwidth": 50000000,
    "activeConnections": 450,
    "destinationPort": 80,
    "protocol": "HTTP"
  }'

# Get threat statistics
curl http://localhost:5000/api/threats/stats

# Get threat history
curl http://localhost:5000/api/threats/history?limit=10

# Run demo simulation
curl -X POST http://localhost:5000/api/demo/simulate-traffic
```

## Features to Demonstrate

1. **Real-time Threat Detection**
   - Open the dashboard at http://localhost:3000
   - Watch as threats are detected and displayed in real-time

2. **Multiple Threat Types**
   - Malware detection using ML models
   - Phishing attempt identification
   - Unauthorized access detection
   - Network anomaly detection

3. **Live Dashboard**
   - Threat statistics and analytics
   - Network traffic monitoring
   - Real-time alerts
   - Severity-based visualization

4. **Firebase Integration**
   - Real-time database updates
   - Historical threat storage in Firestore
   - Socket.io for instant notifications

## Hackathon Presentation Tips

### Demo Flow:
1. Show the dashboard with live monitoring
2. Trigger a malware detection via API
3. Show real-time alert appearing
4. Display threat analytics and statistics
5. Demonstrate network traffic monitoring
6. Show Firebase database with stored threats

### Key Highlights:
- ✅ AI/ML-based threat detection
- ✅ Real-time monitoring and alerts
- ✅ Firebase integration (as required)
- ✅ Professional dashboard UI
- ✅ Multiple detection mechanisms
- ✅ Scalable architecture
- ✅ Production-ready structure

### Talking Points:
- Neural networks trained for malware and phishing detection
- Real-time anomaly detection algorithms
- Firebase for scalable, real-time data synchronization
- Socket.io for instant threat notifications
- Modular architecture for easy expansion
- Can detect DDoS, port scans, data exfiltration, etc.

## Troubleshooting

### Backend won't start:
- Check if port 5000 is available
- Verify Firebase credentials are correct
- Ensure all dependencies are installed

### Frontend won't connect:
- Verify backend is running on port 5000
- Check Firebase config in client/src/config/firebase.js
- Check browser console for errors

### No threats appearing:
- Wait 15 seconds for auto-generated demo threats
- Run manual test script: `node src/utils/testApi.js`
- Check Firebase Console to verify database is accessible

## Next Steps for Production

1. Implement user authentication
2. Add proper Firebase security rules
3. Integrate with real network monitoring tools
4. Add more sophisticated ML models
5. Implement automated response mechanisms
6. Add email/SMS notifications
7. Create admin panel for threat management

Good luck with your hackathon! 🚀
