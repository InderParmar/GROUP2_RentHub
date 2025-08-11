// Course: Mobile Applications
// Assignment: Rental Property Management - Tenant Requests Screen

// Week 1: Basic React Native component structure
import React, { useState, useEffect } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Week 1: Core React Native components
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert
} from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components - import { StyleSheet, Text, View, Button, ScrollView } from "react-native";

// Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

//  Firebase Firestore
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { db } from '../../firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot,
  doc,
  getDoc,
  deleteDoc
} from 'firebase/firestore';

//  Custom component imports
import RequestCard from '../../components/RequestCard';
import PropertyCard from '../../components/PropertyCard';

//  Tenant request management screen
export default function TenantRequestsScreen({ navigation }) {
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    // Firebase Firestore query - Official docs: https://firebase.google.com/docs/firestore/query-data/queries
    const q = query(
      collection(db, 'requests'),
      where('tenantId', '==', user.uid)
    );

    // Firebase Firestore onSnapshot - Official docs: https://firebase.google.com/docs/firestore/query-data/listen
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const requestsData = [];
      
      //  Process each request document with related data aggregation
      for (const docSnap of snapshot.docs) {
        const requestData = { id: docSnap.id, ...docSnap.data() };
        
        // Get property details
        // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
        const propertyDoc = await getDoc(doc(db, 'properties', requestData.propertyId));
        if (propertyDoc.exists()) {
          requestData.property = {
            id: propertyDoc.id,
            ...propertyDoc.data()
          };
          
          // Get landlord details
          const landlordDoc = await getDoc(doc(db, 'users', requestData.property.ownerId));
          requestData.landlord = landlordDoc.exists() ? landlordDoc.data() : null;
          
          requestsData.push(requestData);
        }
      }
      
      // Sort by creation date (newest first)
      requestsData.sort((a, b) => b.createdAt?.toDate() - a.createdAt?.toDate());
      setRequests(requestsData);
      setLoading(false);
    });

    return unsubscribe;
  }, [user.uid]);

  //  Request withdrawal functionality with confirmation
  const withdrawRequest = async (requestId) => {
    // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
    Alert.alert(
      'Withdraw Request',
      'Are you sure you want to withdraw this request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            try {
              // Firebase Firestore deleteDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/delete-data
              await deleteDoc(doc(db, 'requests', requestId));
              Alert.alert('Success', 'Request withdrawn successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to withdraw request');
            }
          }
        }
      ]
    );
  };

  //  Navigation to property details
  const viewProperty = (propertyId) => {
    // React Navigation navigate - Official docs: https://reactnavigation.org/docs/navigation-prop#navigate
    navigation.navigate('Search', {
      screen: 'PropertyDetails',
      params: { propertyId }
    });
  };

  //  Request item rendering function
  const renderRequest = ({ item }) => (
    <RequestCard
      request={item}
      isLandlord={false}
      onWithdraw={() => withdrawRequest(item.id)}
      onViewProperty={() => viewProperty(item.property.id)}
    />
  );

  // Conditional rendering for loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading requests...</Text>
      </View>
    );
  }

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>{requests.length} total requests</Text>
      </View>

      {/* FlatList for requests rendering - Official docs: https://reactnative.dev/docs/flatlist */}
      <FlatList
        data={requests}
        renderItem={renderRequest}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No requests sent</Text>
            <Text style={styles.emptySubtext}>
              Requests you send to landlords will appear here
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
    // Week 1: backgroundColor property - backgroundColor: "#fff"
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    // Week 1: justifyContent property - justifyContent:"center"
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  listContainer: {
    padding: 15,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
});
