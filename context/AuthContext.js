// Course: Mobile Applications
// Assignment: Rental Property Management - Authentication Context

// Week 1: Basic React Native component structure
import React, { createContext, useContext, useState, useEffect } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Firebase configuration
import { auth, db } from '../firebase';

//  Firebase Authentication
// Firebase Auth methods - Official Firebase docs: https://firebase.google.com/docs/auth/web/start
import { onAuthStateChanged, signOut } from 'firebase/auth';

// Firebase Firestore
// Firestore methods - Official Firebase docs: https://firebase.google.com/docs/firestore/quickstart
import { doc, getDoc } from 'firebase/firestore';

// React Context API - Official React docs: https://reactjs.org/docs/context.html#reactcreatecontext
//  Authentication context for app-wide user state management
const AuthContext = createContext();

//  Custom hook for consuming auth context
// React Custom Hooks - Official React docs: https://reactjs.org/docs/hooks-custom.html
export function useAuth() {
  // React useContext hook - Official docs: https://reactjs.org/docs/hooks-reference.html#usecontext
  return useContext(AuthContext);
}

// Week 1: StateProvider pattern -  import { StateProvider } from "./StateContext";
//  Authentication provider component
export function AuthProvider({ children }) {
  // Week 1: useState hook for state management
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    // Firebase Auth listener - Official Firebase docs: https://firebase.google.com/docs/auth/web/manage-users
    // Real-time authentication state monitoring
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          console.log('User authenticated:', firebaseUser.uid);
          setUser(firebaseUser);
          
          // Fetch user role from Firestore
          // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log('User role:', userData.role);
            setUserRole(userData.role);
          } else {
            console.log('User document not found in Firestore');
            setUser(null);
            setUserRole(null);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          setUser(null);
          setUserRole(null);
        }
      } else {
        console.log('User not authenticated');
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    // Cleanup function - React useEffect pattern
    // Official React docs: https://reactjs.org/docs/hooks-effect.html#effects-with-cleanup
    return unsubscribe;
  }, []);

  //  Logout functionality
  const logout = async () => {
    try {
      // Firebase signOut method - Official Firebase docs: https://firebase.google.com/docs/auth/web/password-auth
      await signOut(auth);
      console.log('User logged out successfully');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Context value object
  const value = {
    user,
    userRole,
    loading,
    logout
  };

  // Week 1: StateProvider pattern
  // Context.Provider - Official React docs: https://reactjs.org/docs/context.html#contextprovider
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
