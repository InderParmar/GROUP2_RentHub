// Course: Mobile Applications
// Assignment: Rental Property Management - Tenant Navigation System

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

// React Navigation Stack Actions 
// React Navigation Stack Actions - Official docs: https://reactnavigation.org/docs/stack-actions
import { StackActions } from '@react-navigation/native';

//  Screen component imports
import SearchScreen from '../screens/tenant/SearchScreen';
import PropertyDetailsScreen from '../screens/tenant/PropertyDetailsScreen';
import ShortlistScreen from '../screens/tenant/ShortlistScreen';
import TenantRequestsScreen from '../screens/tenant/RequestsScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

// React Navigation navigator instance creation
// Official React Navigation docs: https://reactnavigation.org/docs/hello-react-navigation
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Search functionality stack navigator with property details
function SearchStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="SearchList" 
        component={SearchScreen}
        options={{ title: 'Search Properties' }}
      />
      <Stack.Screen 
        name="PropertyDetails" 
        component={PropertyDetailsScreen}
        options={{ 
          title: 'Property Details',
          // React Navigation headerBackTitle - Official docs: https://reactnavigation.org/docs/stack-navigator#headerbacktitle
          headerBackTitle: 'Search Properties'
        }}
      />
    </Stack.Navigator>
  );
}

//  Main tenant tab navigation system
export default function TenantTabNavigator() {
  return (
    <Tab.Navigator
      // React Navigation screenOptions - Official docs: https://reactnavigation.org/docs/bottom-tab-navigator#screenoptions
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          //  Dynamic icon selection based on tab name and focus state
          let iconName;
          if (route.name === 'Search') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Shortlist') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'Requests') {
            iconName = focused ? 'mail' : 'mail-outline';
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
        name="Search" 
        component={SearchStack}
        options={{ headerShown: false }}
        // Custom tab press listener for search stack reset
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            console.log('Search tab pressed - resetting to SearchList');
            //  Reset search stack to initial screen on tab press
            const state = navigation.getState();
            if (state) {
              const searchTab = state.routes.find(route => route.name === 'Search');
              if (searchTab && searchTab.state) {
                const stackKey = searchTab.state.key;
                if (stackKey) {
                  // React Navigation StackActions.popToTop() - Official docs: https://reactnavigation.org/docs/stack-actions#poptotop
                  navigation.dispatch({
                    ...StackActions.popToTop(),
                    target: stackKey,
                  });
                }
              }
            }
          },
        })}
      />
      <Tab.Screen 
        name="Shortlist" 
        component={ShortlistScreen}
        options={{ headerShown: true, title: 'My Shortlist' }}
      />
      <Tab.Screen 
        name="Requests" 
        component={TenantRequestsScreen}
        options={{ headerShown: true, title: 'My Requests' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ headerShown: true }}
      />
    </Tab.Navigator>
  );
}
