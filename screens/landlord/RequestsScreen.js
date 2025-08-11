// Course: Mobile Applications
// Assignment: Rental Property Management - Landlord Requests Screen

// Week 1: Basic React Native component structure 
import React, { useState, useEffect } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Week 1: Core React Native components
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl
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
  getDoc,
  updateDoc,
  getDocs
} from 'firebase/firestore';

//  Custom RequestCard component
import RequestCard from '../../components/RequestCard';

// Landlord requests management screen
export default function RequestsScreen({ navigation }) {
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management 
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    if (user?.uid) {
      fetchRequests();
    }
  }, [user?.uid]);

  //  Complex request fetching with property aggregation and Firebase query optimization
  const fetchRequests = async () => {
    try {
      console.log('Fetching requests for landlord:', user.uid);
      
      // Step 1: Get all properties owned by this landlord
      // Firebase Firestore query - Official docs: https://firebase.google.com/docs/firestore/query-data/queries
      const propertiesQuery = query(
        collection(db, 'properties'),
        where('ownerId', '==', user.uid)
      );
      
      // Firebase Firestore getDocs - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
      const propertiesSnapshot = await getDocs(propertiesQuery);
      const propertyIds = [];
      
      propertiesSnapshot.forEach((doc) => {
        propertyIds.push(doc.id);
      });

      console.log('Found properties:', propertyIds.length);

      if (propertyIds.length === 0) {
        console.log('No properties found for landlord');
        setRequests([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      //  Handle Firebase "in" operator limit (max 30 items) with chunking
      const chunkSize = 30;
      let allRequests = [];

      // Process property IDs in chunks to handle Firebase limitations
      for (let i = 0; i < propertyIds.length; i += chunkSize) {
        const chunk = propertyIds.slice(i, i + chunkSize);
        
        console.log(`Processing chunk ${Math.floor(i/chunkSize) + 1}, properties: ${chunk.length}`);
        
        // Query requests for this chunk of properties
        const requestsQuery = query(
          collection(db, 'requests'),
          where('propertyId', 'in', chunk)
        );

        const requestsSnapshot = await getDocs(requestsQuery);
        
        //  Aggregate related data for each request
        for (const requestDoc of requestsSnapshot.docs) {
          const requestData = { id: requestDoc.id, ...requestDoc.data() };
          
          try {
            // Get property details
            // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
            const propertyDoc = await getDoc(doc(db, 'properties', requestData.propertyId));
            if (propertyDoc.exists()) {
              requestData.property = {
                id: propertyDoc.id,
                ...propertyDoc.data()
              };
            }
            
            // Get tenant details
            const tenantDoc = await getDoc(doc(db, 'users', requestData.tenantId));
            if (tenantDoc.exists()) {
              requestData.tenant = tenantDoc.data();
            }
            
            allRequests.push(requestData);
          } catch (error) {
            console.error('Error fetching request details:', error);
          }
        }
      }
      
      // Sort by creation date (newest first)
      allRequests.sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return b.createdAt.toDate() - a.createdAt.toDate();
        }
        return 0;
      });
      
      console.log('Total requests loaded:', allRequests.length);
      setRequests(allRequests);
      setLoading(false);
      setRefreshing(false);

    } catch (error) {
      console.error('Error setting up requests listener:', error);
      // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
      Alert.alert('Error', `Failed to fetch requests: ${error.message}`);
      setLoading(false);
      setRefreshing(false);
    }
  };

  //  Request approval/denial functionality
  const handleRequestAction = async (requestId, action) => {
    try {
      // Firebase Firestore updateDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/add-data
      await updateDoc(doc(db, 'requests', requestId), {
        status: action,
        updatedAt: new Date()
      });
      
      Alert.alert(
        'Success', 
        `Request ${action === 'approved' ? 'approved' : 'denied'} successfully`
      );
      
      // Refresh the requests list
      fetchRequests();
    } catch (error) {
      console.error('Error updating request:', error);
      Alert.alert('Error', `Failed to ${action} request: ${error.message}`);
    }
  };

  //  Pull-to-refresh functionality
  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  //  Request card rendering with navigation prop passing
  const renderRequest = ({ item }) => (
    <RequestCard
      request={item}
      isLandlord={true}
      navigation={navigation}
      onApprove={() => handleRequestAction(item.id, 'approved')}
      onDeny={() => handleRequestAction(item.id, 'denied')}
    />
  );

  // Conditional rendering for loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        {/* ActivityIndicator - Official docs: https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      {/*  Colorful Header Section */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Property Requests</Text>
          <Text style={styles.subtitle}>
            {requests.length} {requests.length === 1 ? 'request' : 'requests'}
          </Text>
        </View>
        
        {/* TouchableOpacity for refresh button - Official docs: https://reactnative.dev/docs/touchableopacity */}
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={onRefresh}
        >
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* FlatList for requests rendering - Official docs: https://reactnative.dev/docs/flatlist */}
      <FlatList
        data={requests}
        renderItem={renderRequest}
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
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No requests yet</Text>
            <Text style={styles.emptySubtext}>
              Requests for your properties will appear here
            </Text>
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
    // Week 1: backgroundColor property -  backgroundColor: "#fff"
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
    fontWeight: '500',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // Shadow properties for iOS - React Native docs: https://reactnative.dev/docs/shadow-props
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    // Elevation for Android - React Native docs: https://reactnative.dev/docs/view#elevation-android
    elevation: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  refreshButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 15,
    paddingTop: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 30,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});
