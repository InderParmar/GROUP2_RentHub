// Course: Mobile Applications
// Assignment: Rental Property Management - Firebase Configuration

// External dependency: Firebase SDK 
// Firebase App initialization - Official docs: https://firebase.google.com/docs/web/setup
import { initializeApp, getApps, getApp } from 'firebase/app';

// Firebase Authentication - Official docs: https://firebase.google.com/docs/auth/web/start
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';

// Firebase Firestore Database - Official docs: https://firebase.google.com/docs/firestore
import { getFirestore } from 'firebase/firestore';

// Firebase Storage - Official docs: https://firebase.google.com/docs/storage
import { getStorage } from 'firebase/storage';

// External dependency: React Native AsyncStorage
// AsyncStorage for persistent data storage - Official docs: https://react-native-async-storage.github.io/async-storage/
import AsyncStorage from '@react-native-async-storage/async-storage';

//  Firebase project configuration
const firebaseConfig = {
  // Firebase project configuration from Firebase Console
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// Firebase app initialization with error handling
let app;
let auth;

// Firebase app initialization with duplicate prevention
// Official docs: https://firebase.google.com/docs/web/setup#multiple-projects
if (!getApps().length) {
  try {
    // Initialize Firebase app with configuration
    app = initializeApp(firebaseConfig);
    
    // Initialize Firebase Auth with React Native persistence
    // Official docs: https://firebase.google.com/docs/auth/web/auth-state-persistence
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
  } catch (error) {
    console.log('Error initializing app: ' + error);
  }
} else {
  // Use existing Firebase app instance
  app = getApp();
  auth = getAuth(app);
}

// Export Firebase services for use throughout the application
// Firebase Firestore Database instance - Official docs: https://firebase.google.com/docs/firestore/quickstart
export const db = getFirestore(app);

// Firebase Storage instance - Official docs: https://firebase.google.com/docs/storage/web/start
export const storage = getStorage(app);

// Firebase Authentication instance
export { auth };
