// Course: Mobile Applications 
// Assignment: Rental Property Management - User Profile Screen

// Week 1: Basic React Native component structure 
import React, { useState, useEffect } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Week 1: Core React Native components 
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components - App.js example

// React Native Safe Area Context
// Safe Area Context - Official docs: https://github.com/th3rdwave/react-native-safe-area-context
import { SafeAreaView } from 'react-native-safe-area-context';

// Firebase Firestore
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { doc, getDoc } from 'firebase/firestore';

//  Firebase configuration import
import { db } from '../../firebase';

//  Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

//  User profile management screen
export default function ProfileScreen() {
  // Week 1: useState hook for state management 
  const [userData, setUserData] = useState(null);
  
  // Custom hook usage for authentication state management
  const { user, userRole, logout } = useAuth();

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    fetchUserData();
  }, []);

  //  User data fetching from Firestore
  const fetchUserData = async () => {
    try {
      // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      }
    } catch (error) {
      // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
      Alert.alert('Error', 'Failed to fetch user data');
    }
  };

  // Logout confirmation handler
  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout, style: 'destructive' }
      ]
    );
  };

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>        
        {/* Conditional rendering for user data display */}
        {userData && (
          <View style={styles.infoContainer}>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Name:</Text>
              <Text style={styles.value}>{userData.name}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{userData.email}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Role:</Text>
              <Text style={[styles.value, styles.roleText]}>
                {userRole?.charAt(0).toUpperCase() + userRole?.slice(1)}
              </Text>
            </View>
          </View>
        )}
        
        {/* TouchableOpacity for logout button - Official docs: https://reactnative.dev/docs/touchableopacity */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// Week 1: StyleSheet.create() method 
const styles = StyleSheet.create({
  container: {
    // Week 1: flex property - container pattern
    flex: 1,
    // Week 1: backgroundColor property - backgroundColor: "#fff"
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  infoContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
  },
  infoRow: {
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  roleText: {
    color: '#2196F3',
  },
  logoutButton: {
    backgroundColor: '#F44336',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
