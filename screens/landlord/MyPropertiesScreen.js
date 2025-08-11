// Course: Mobile Applications
// Assignment: Rental Property Management - My Properties Screen

// Week 1: Basic React Native component structure
import React, { useState, useEffect, useCallback } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Week 1: Core React Native components
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView,
  Alert,
  RefreshControl,
  ActivityIndicator
} from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components - App.js example

//  Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

// Firebase Firestore
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { db } from '../../firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';

// React Navigation
// React Navigation useFocusEffect - Official docs: https://reactnavigation.org/docs/use-focus-effect
import { useFocusEffect } from '@react-navigation/native';

// Custom PropertyCard component
import PropertyCard from '../../components/PropertyCard';

//  Property management screen for landlords
export default function MyPropertiesScreen({ navigation }) {
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // React Navigation useFocusEffect for screen lifecycle management
  // Official docs: https://reactnavigation.org/docs/use-focus-effect
  useFocusEffect(
    useCallback(() => {
      console.log('MyPropertiesScreen focused, fetching properties...');
      if (user?.uid) {
        fetchProperties();
      }
    }, [user?.uid])
  );

  //  Real-time property data fetching using Firebase Firestore
  const fetchProperties = () => {
    if (!user?.uid) {
      console.log('No user ID available');
      setLoading(false);
      return;
    }

    console.log('Setting up real-time listener for user:', user.uid);
    
    // Firebase Firestore query - Official docs: https://firebase.google.com/docs/firestore/query-data/queries
    const q = query(
      collection(db, 'properties'),
      where('ownerId', '==', user.uid)
    );

    // Firebase Firestore onSnapshot - Official docs: https://firebase.google.com/docs/firestore/query-data/listen
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        console.log('Properties snapshot received, size:', snapshot.size);
        const propertiesData = [];
        snapshot.forEach((doc) => {
          const data = { id: doc.id, ...doc.data() };
          console.log('Property loaded:', data.title);
          propertiesData.push(data);
        });
        
        //  Sort by creation date (newest first)
        propertiesData.sort((a, b) => {
          if (a.createdAt && b.createdAt) {
            return b.createdAt.toDate() - a.createdAt.toDate();
          }
          return 0;
        });
        
        console.log('Total properties loaded:', propertiesData.length);
        setProperties(propertiesData);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error fetching properties:', error);
        // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
        Alert.alert('Error', 'Failed to fetch properties');
        setLoading(false);
        setRefreshing(false);
      }
    );

    return unsubscribe;
  };

  // React useCallback hook for performance optimization - Official docs: https://reactjs.org/docs/hooks-reference.html#usecallback
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  // Property status toggle functionality
  const togglePropertyStatus = async (propertyId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'listed' ? 'delisted' : 'listed';
      // Firebase Firestore updateDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/add-data
      await updateDoc(doc(db, 'properties', propertyId), {
        status: newStatus,
        updatedAt: new Date()
      });
      console.log('Property status updated:', propertyId, newStatus);
      
      Alert.alert(
        'Success', 
        `Property ${newStatus === 'listed' ? 'listed' : 'delisted'} successfully!`
      );
    } catch (error) {
      console.error('Error updating property status:', error);
      Alert.alert('Error', 'Failed to update property status');
    }
  };

  //  Property deletion functionality with confirmation
  const deleteProperty = async (propertyId) => {
    Alert.alert(
      'Delete Property',
      'Are you sure you want to delete this property? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Firebase Firestore deleteDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/delete-data
              await deleteDoc(doc(db, 'properties', propertyId));
              console.log('Property deleted:', propertyId);
              Alert.alert('Success', 'Property deleted successfully');
            } catch (error) {
              console.error('Error deleting property:', error);
              Alert.alert('Error', 'Failed to delete property');
            }
          }
        }
      ]
    );
  };

  // Property editing navigation with error handling
  const editProperty = (propertyId) => {
    console.log('=== EDIT PROPERTY DEBUG ===');
    console.log('Property ID:', propertyId);
    console.log('Navigation object available:', !!navigation);
    
    try {
      // React Navigation navigate - Official docs: https://reactnavigation.org/docs/navigation-prop#navigate
      navigation.navigate('EditProperty', { propertyId });
      console.log('Navigation to EditProperty successful');
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert('Navigation Error', 'Unable to navigate to edit screen');
    }
  };

  // Navigation to add property screen
  const navigateToAddProperty = () => {
    navigation.navigate('AddProperty');
  };
  
  // Navigation back to properties list
  const navigateBackToList = () => {
    navigation.navigate('PropertiesList');
  };

  // Navigation debugging utility
  const debugNavigation = () => {
    console.log('=== NAVIGATION DEBUG ===');
    console.log('Current navigation state:', navigation.getState());
    console.log('Available routes:', navigation.getState().routeNames);
    console.log('Current route:', navigation.getState().routes[navigation.getState().index]);
  };
  
  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    debugNavigation();
  }, []);
  
  // Property card rendering function
  const renderProperty = ({ item }) => (
    <PropertyCard
      property={item}
      showActions={true}
      onToggleStatus={() => togglePropertyStatus(item.id, item.status)}
      onDelete={() => deleteProperty(item.id)}
      onEdit={() => editProperty(item.id)}
    />
  );

  // Conditional rendering for loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        {/* ActivityIndicator - Official docs: https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading your properties...</Text>
      </View>
    );
  }

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>
          {properties.length} {properties.length === 1 ? 'property' : 'properties'}
        </Text>
        {/* TouchableOpacity for navigation - Official docs: https://reactnative.dev/docs/touchableopacity */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddProperty')}
        >
          <Text style={styles.addButtonText}>+ Add Property</Text>
        </TouchableOpacity>
      </View>

      {/* FlatList for property list rendering - Official docs: https://reactnative.dev/docs/flatlist */}
      <FlatList
        data={properties}
        renderItem={renderProperty}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          // RefreshControl for pull-to-refresh - Official docs: https://reactnative.dev/docs/refreshcontrol
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
            colors={["#007AFF"]}
            title="Pull to refresh"
            titleColor="#666"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>House</Text>
            <Text style={styles.emptyText}>No properties yet</Text>
            <Text style={styles.emptySubtext}>
              Start by adding your first rental property
            </Text>
            <TouchableOpacity
              style={styles.emptyAddButton}
              onPress={() => navigation.navigate('AddProperty')}
            >
              <Text style={styles.emptyAddButtonText}>Add Your First Property</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

// Week 1: StyleSheet.create() method
const styles = StyleSheet.create({
  container: {
    // Week 1: flex property - container pattern
    flex: 1,
    // Week 1: backgroundColor property - backgroundColor: "#fff"
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    // Week 1: justifyContent property - justifyContent:"center"
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  header: {
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    // Shadow properties for iOS - React Native docs: https://reactnative.dev/docs/shadow-props
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    // Elevation for Android - React Native docs: https://reactnative.dev/docs/view#elevation-android
    elevation: 3,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listContainer: {
    padding: 20,
    paddingTop: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  emptyAddButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  emptyAddButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
