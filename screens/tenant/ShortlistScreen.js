// Course: Mobile Applications
// Assignment: Rental Property Management - Tenant Shortlist Screen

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
  deleteDoc
} from 'firebase/firestore';

//  Custom PropertyCard component
import PropertyCard from '../../components/PropertyCard';

//  Tenant shortlist management screen
export default function ShortlistScreen({ navigation }) {
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management 
  const [shortlistedProperties, setShortlistedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    // Firebase Firestore query - Official docs: https://firebase.google.com/docs/firestore/query-data/queries
    const q = query(
      collection(db, 'shortlists'),
      where('tenantId', '==', user.uid)
    );

    // Firebase Firestore onSnapshot - Official docs: https://firebase.google.com/docs/firestore/query-data/listen
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const shortlistData = [];
      
      //  Process each shortlist document with property data aggregation
      for (const docSnap of snapshot.docs) {
        const shortlistItem = { id: docSnap.id, ...docSnap.data() };
        
        // Get property details
        // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
        const propertyDoc = await getDoc(doc(db, 'properties', shortlistItem.propertyId));
        if (propertyDoc.exists()) {
          const propertyData = propertyDoc.data();
          
          // Auto-remove if property is delisted
          if (propertyData.status === 'delisted') {
            // Firebase Firestore deleteDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/delete-data
            await deleteDoc(docSnap.ref);
            continue;
          }
          
          shortlistData.push({
            ...shortlistItem,
            property: {
              id: propertyDoc.id,
              ...propertyData
            }
          });
        } else {
          // Property doesn't exist anymore, remove from shortlist
          await deleteDoc(docSnap.ref);
        }
      }
      
      // Sort by creation date (newest first)
      shortlistData.sort((a, b) => b.createdAt?.toDate() - a.createdAt?.toDate());
      setShortlistedProperties(shortlistData);
      setLoading(false);
    });

    return unsubscribe;
  }, [user.uid]);

  //  Remove property from shortlist with confirmation
  const removeFromShortlist = async (shortlistId) => {
    // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
    Alert.alert(
      'Remove from Shortlist',
      'Are you sure you want to remove this property from your shortlist?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'shortlists', shortlistId));
              Alert.alert('Success', 'Property removed from shortlist');
            } catch (error) {
              Alert.alert('Error', 'Failed to remove property from shortlist');
            }
          }
        }
      ]
    );
  };

  //  Shortlist item rendering function with navigation
  const renderShortlistItem = ({ item }) => (
    <View style={styles.shortlistItem}>
      {/* TouchableOpacity for property navigation - Official docs: https://reactnative.dev/docs/touchableopacity */}
      <TouchableOpacity
        onPress={() => navigation.navigate('Search', {
          screen: 'PropertyDetails',
          params: { propertyId: item.property.id }
        })}
        style={styles.propertyContainer}
      >
        <PropertyCard property={item.property} />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeFromShortlist(item.id)}
      >
        <Text style={styles.removeButtonText}>Remove from Shortlist</Text>
      </TouchableOpacity>
    </View>
  );

  // Conditional rendering for loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading shortlist...</Text>
      </View>
    );
  }

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>
          {shortlistedProperties.length} saved properties
        </Text>
      </View>

      {/* FlatList for shortlist rendering - Official docs: https://reactnative.dev/docs/flatlist */}
      <FlatList
        data={shortlistedProperties}
        renderItem={renderShortlistItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No shortlisted properties</Text>
            <Text style={styles.emptySubtext}>
              Properties you shortlist will appear here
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
  shortlistItem: {
    marginBottom: 15,
  },
  propertyContainer: {
    marginBottom: 10,
  },
  removeButton: {
    backgroundColor: '#dc3545',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  removeButtonText: {
    color: 'white',
    fontWeight: 'bold',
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
  browseButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
