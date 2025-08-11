// Course: Mobile Applications
// Assignment: Rental Property Management - Landlord Navigation System

// Week 1: Basic React component structure 
import React from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html

//  React Navigation 
// React Navigation Tab Navigator - Official docs: https://reactnavigation.org/docs/bottom-tab-navigator
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// React Navigation Stack Navigator - Official docs: https://reactnavigation.org/docs/stack-navigator
import { createNativeStackNavigator } from '@react-navigation/native-stack';

//  Expo Vector Icons 
// Expo Icons documentation: https://docs.expo.dev/guides/icons/
import { Ionicons } from '@expo/vector-icons';

import MyPropertiesScreen from '../screens/landlord/MyPropertiesScreen';
import AddPropertyScreen from '../screens/landlord/AddPropertyScreen';
import EditPropertyScreen from '../screens/landlord/EditPropertyScreen';
import RequestsScreen from '../screens/landlord/RequestsScreen';
import LandlordSearchScreen from '../screens/landlord/SearchScreen';
import ViewPropertyScreen from '../screens/landlord/ViewPropertyScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

// React Navigation navigator instance creation
// Official React Navigation docs: https://reactnavigation.org/docs/hello-react-navigation
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Properties management stack navigator
function PropertiesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="PropertiesList" 
        component={MyPropertiesScreen}
        options={{ title: 'My Properties' }}
      />
      <Stack.Screen 
        name="AddProperty" 
        component={AddPropertyScreen}
        options={{ title: 'Add Property' }}
      />
      <Stack.Screen 
        name="EditProperty" 
        component={EditPropertyScreen}
        options={{ title: 'Edit Property' }}
      />
    </Stack.Navigator>
  );
}

// Search functionality stack navigator for landlord property browsing
function SearchStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="SearchList" 
        component={LandlordSearchScreen}
        options={{ title: 'Browse Properties' }}
      />
      <Stack.Screen 
        name="ViewProperty" 
        component={ViewPropertyScreen}
        options={{ 
          title: 'Property Details',
          // React Navigation headerBackTitle - Official docs: https://reactnavigation.org/docs/stack-navigator#headerbacktitle
          headerBackTitle: 'Browse Properties'
        }}
      />
    </Stack.Navigator>
  );
}

// Main landlord tab navigation system
export default function LandlordTabNavigator() {
  return (
    <Tab.Navigator
      // React Navigation screenOptions - Official docs: https://reactnavigation.org/docs/bottom-tab-navigator#screenoptions
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          // Icon selection based on tab name
          let iconName;
          if (route.name === 'Properties') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Requests') {
            iconName = focused ? 'mail' : 'mail-outline';
          } else if (route.name === 'Search') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          // Expo Vector Icons Ionicons component - https://icons.expo.fyi/
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        // Tab bar styling configuration
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen 
        name="Properties" 
        component={PropertiesStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen name="Requests" component={RequestsScreen} />
      <Tab.Screen 
        name="Search" 
        component={SearchStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
