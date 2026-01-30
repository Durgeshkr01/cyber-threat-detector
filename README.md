# Cybersecurity Threat Detection Agent 🛡️

AI-powered real-time cybersecurity threat detection system using Firebase and Machine Learning.

## Features
- 🔍 **Real-time Threat Detection**: Monitors network traffic and identifies anomalies
- 🤖 **ML-based Analysis**: Detects malware, phishing attempts, and unauthorized access
- 🔥 **Firebase Integration**: Real-time database, authentication, and cloud functions
- 📊 **Live Dashboard**: Visual monitoring of threats and network activity
- 🚨 **Instant Alerts**: Real-time notifications for detected threats
- 📈 **Analytics**: Historical threat data and pattern analysis

## Tech Stack
- **Backend**: Node.js, Express.js, Firebase Admin SDK
- **Frontend**: React.js, Firebase SDK, Chart.js
- **ML Engine**: TensorFlow.js, Brain.js
- **Database**: Firebase Firestore & Realtime Database
- **Real-time**: Socket.io, Firebase Realtime Database

## Quick Start

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Firebase Setup
1. Create a Firebase project at https://console.firebase.google.com
2. Download service account credentials
3. Save as `firebase-credentials.json` in root directory
4. Copy `.env.example` to `.env` and fill in your Firebase config

### 3. Run the Application
```bash
# Start backend server
npm start

# Start frontend (in another terminal)
npm run client
```

## Project Structure
```
├── src/
│   ├── server.js              # Express server
│   ├── config/
│   │   └── firebase.js        # Firebase configuration
│   ├── models/
│   │   ├── threatDetector.js  # ML threat detection
│   │   └── anomalyDetector.js # Anomaly detection engine
│   ├── routes/
│   │   └── api.js             # API routes
│   └── utils/
│       └── logger.js          # Logging utility
├── client/                    # React frontend
└── data/                      # Sample datasets
```

## How It Works
1. **Traffic Monitoring**: Captures network traffic patterns
2. **ML Analysis**: Processes data through trained models
3. **Anomaly Detection**: Identifies deviations from normal behavior
4. **Threat Classification**: Categorizes threats (malware/phishing/unauthorized)
5. **Real-time Alerts**: Sends instant notifications via Firebase
6. **Dashboard Updates**: Live visualization of threat landscape

## License
MIT
