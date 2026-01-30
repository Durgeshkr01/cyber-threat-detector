# Firebase Setup Guide

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `cybersecurity-threat-detection`
4. Enable Google Analytics (optional)
5. Create project

## Step 2: Set up Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Start in **production mode** or **test mode** (for development)
4. Choose your location
5. Click "Enable"

## Step 3: Set up Realtime Database

1. Go to **Realtime Database** in Firebase Console
2. Click "Create Database"
3. Choose location
4. Start in **locked mode** or **test mode** (for development)
5. Click "Enable"

## Step 4: Get Service Account Credentials

1. Go to **Project Settings** (gear icon)
2. Navigate to **Service accounts** tab
3. Click "Generate new private key"
4. Save the JSON file as `firebase-credentials.json` in the project root
5. **DO NOT commit this file to Git** (already in .gitignore)

## Step 5: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Firebase credentials in `.env`:
   ```
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
   ```

## Step 6: Update Client Firebase Config

1. Go to **Project Settings** → **General**
2. Scroll to "Your apps" section
3. Click Web icon (</>) to add a web app
4. Register app with nickname "Threat Detection Dashboard"
5. Copy the Firebase configuration
6. Update `client/src/config/firebase.js` with your config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Step 7: Set Database Rules (Optional for Development)

### Firestore Rules (Test Mode):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

### Realtime Database Rules (Test Mode):
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

**⚠️ Note:** These rules allow public access. For production, implement proper authentication and security rules.

## Step 8: Verify Setup

1. Install dependencies:
   ```bash
   npm run install-all
   ```

2. Start the backend server:
   ```bash
   npm start
   ```

3. In another terminal, start the frontend:
   ```bash
   npm run client
   ```

4. Check if Firebase is connected properly in the server logs

## Troubleshooting

- **Error: "Could not load the default credentials"**
  - Make sure `firebase-credentials.json` exists in root directory
  - Or verify environment variables in `.env` are correct

- **Database connection error**
  - Check `FIREBASE_DATABASE_URL` format
  - Ensure Realtime Database is enabled in Firebase Console

- **Frontend can't connect**
  - Verify `client/src/config/firebase.js` has correct credentials
  - Check browser console for CORS or connection errors
