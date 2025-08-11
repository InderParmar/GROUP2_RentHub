// Course: Mobile Applications
// Assignment: Rental Property Management - App Navigation System

// Week 1: Basic React component structure 
import React from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html

// React Navigation
// React Navigation Stack Navigator - Official docs: https://reactnavigation.org/docs/stack-navigator/
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Custom authentication context hook
import { useAuth } from '../context/AuthContext';

// Screen component imports following project structure
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import LandlordTabNavigator from './LandlordTabNavigator';
import TenantTabNavigator from './TenantTabNavigator';

// Week 1: Core React Native components 
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis

// React Navigation Stack Navigator instance creation
// Official React Navigation docs: https://reactnavigation.org/docs/hello-react-navigation
const Stack = createNativeStackNavigator();

// Main navigation component with role-based routing
export default function AppNavigator() {
  // Custom hook usage for authentication state management
  const { user, userRole, loading } = useAuth();

  // Loading state UI implementation
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        {/* ActivityIndicator - Official React Native docs: https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // Conditional navigation based on authentication and user role
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user && userRole ? (
        userRole === 'landlord' ? (
          <Stack.Screen name="LandlordTabs" component={LandlordTabNavigator} />
        ) : (
          <Stack.Screen name="TenantTabs" component={TenantTabNavigator} />
        )
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

// Week 1: StyleSheet.create() method 
const styles = StyleSheet.create({
  loadingContainer: {
    // Week 1: Flex properties pattern
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // Week 1: backgroundColor property 
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 18,
    color: '#333',
  },
});
