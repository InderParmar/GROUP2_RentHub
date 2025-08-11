// Course: Mobile Applications
// Assignment: Rental Property Management - Main Application Entry Point

// Week 1: Basic React Native component structure 
import React from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html

// React Navigation
// React Navigation Container - Official docs: https://reactnavigation.org/docs/navigation-container
import { NavigationContainer } from '@react-navigation/native';

// Custom authentication context provider
import { AuthProvider } from './context/AuthContext';

// Custom navigation structure
import AppNavigator from './navigation/AppNavigator';

// Week 1: StatusBar import - import { StatusBar } from "expo-status-bar";
import { StatusBar } from 'expo-status-bar'; // Official Expo docs: https://docs.expo.dev/versions/latest/sdk/status-bar/

// Week 1: Basic component export structure - exportdefaultfunctionApp()
export default function App() {
  // Week 1: JSX return structure with component composition pattern
  return (
    //  Authentication context wrapper for app-wide user state management
    <AuthProvider>
      {/* React Navigation container for app navigation - Official docs: https://reactnavigation.org/docs/navigation-container */}
      <NavigationContainer>
        {/*  Custom navigation component handling app routing */}
        <AppNavigator />
        {/* Week 1: StatusBar component */}
        <StatusBar style="auto" />
      </NavigationContainer>
    </AuthProvider>
  );
}
