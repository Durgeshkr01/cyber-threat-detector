const admin = require('firebase-admin');
require('dotenv').config();

// Initialize Firebase Admin SDK
let db, realtimeDb;

const initializeFirebase = () => {
  try {
    // Load service account file
    const serviceAccount = require('../../firebase-credentials.json');
    
    if (!serviceAccount.private_key || !serviceAccount.client_email) {
      throw new Error('Invalid Firebase credentials');
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.FIREBASE_DATABASE_URL || 'https://cybersecurity-detector-default-rtdb.firebaseio.com'
    });

    db = admin.firestore();
    realtimeDb = admin.database();

    console.log('✅ Firebase initialized successfully with full credentials');
    console.log('✅ Firestore connected');
    console.log('✅ Realtime Database connected');
    
    return { db, realtimeDb, admin };
  } catch (error) {
    console.error('❌ Firebase initialization error:', error.message);
    console.error('❌ Make sure firebase-credentials.json exists with valid credentials');
    process.exit(1);
  }
};

module.exports = { initializeFirebase, getDb: () => db, getRealtimeDb: () => realtimeDb };
