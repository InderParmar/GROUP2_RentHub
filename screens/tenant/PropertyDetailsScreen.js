// Course: Mobile Applications
// Assignment: Rental Property Management - Tenant Property Details Screen

// Week 1: Basic React Native component structure
import React, { useState, useEffect } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Week 1: Core React Native components 
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Dimensions,
  ActivityIndicator
} from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components - import { StyleSheet, Text, View, Button, ScrollView } from "react-native";

//  Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

// Firebase Firestore
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { db } from '../../firebase';
import { 
  doc, 
  getDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs,
  deleteDoc
} from 'firebase/firestore';

//  React Navigation
// React Navigation useFocusEffect - Official docs: https://reactnavigation.org/docs/use-focus-effect
import { useFocusEffect } from '@react-navigation/native';

// React Native Maps
// React Native Maps - Official docs: https://github.com/react-native-maps/react-native-maps
import MapView, { Marker } from 'react-native-maps';

// React Native Dimensions API - Official docs: https://reactnative.dev/docs/dimensions
const { width } = Dimensions.get('window');

// Tenant property details screen with shortlist and request functionality
export default function PropertyDetailsScreen({ route, navigation }) {
  const { propertyId } = route.params;
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management
  const [property, setProperty] = useState(null);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);
  const [requestStatus, setRequestStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  // Reset state when propertyId changes
  useEffect(() => {
    console.log('PropertyId changed to:', propertyId);
    resetScreenState();
    loadPropertyDetails();
  }, [propertyId]); // Listen for propertyId changes

  // React Navigation useFocusEffect for screen lifecycle management
  // Official docs: https://reactnavigation.org/docs/use-focus-effect
  // Reset state when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('PropertyDetailsScreen focused with propertyId:', propertyId);
      resetScreenState();
      loadPropertyDetails();
    }, [propertyId])
  );

  // React Navigation setOptions for header configuration
  useEffect(() => {
    // React Navigation setOptions - Official docs: https://reactnavigation.org/docs/navigation-prop#setoptions
    navigation.setOptions({
      headerBackTitle: 'Search Properties'
    });
  }, [navigation]);

  // Reset all state to initial values
  const resetScreenState = () => {
    console.log('Resetting screen state');
    setProperty(null);
    setIsShortlisted(false);
    setHasRequested(false);
    setRequestStatus(null);
    setCurrentImageIndex(0);
    setLoading(true);
  };

  // Property data loading with comprehensive error handling
  const loadPropertyDetails = async () => {
    // Add validation for propertyId
    if (!propertyId) {
      // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
      Alert.alert('Error', 'Property ID not provided');
      // React Navigation goBack() - Official docs: https://reactnavigation.org/docs/navigation-prop#goback
      navigation.goBack();
      return;
    }

    try {
      console.log('Loading property with ID:', propertyId);
      // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
      const propertyDoc = await getDoc(doc(db, 'properties', propertyId));
      if (propertyDoc.exists()) {
        const propertyData = {
          id: propertyDoc.id,
          ...propertyDoc.data()
        };
        console.log('Property loaded:', propertyData.title);
        setProperty(propertyData);
        
        // Check shortlist and request status after property is loaded
        if (user?.uid) {
          await checkShortlistStatus();
          await checkRequestStatus();
        }
      } else {
        Alert.alert('Error', 'Property not found');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error loading property:', error);
      Alert.alert('Error', 'Failed to load property details');
      navigation.goBack();
    }
    setLoading(false);
  };

  // Check if property is in user's shortlist
  const checkShortlistStatus = async () => {
    if (!user?.uid || !propertyId) {
      console.log('User ID or Property ID not available for shortlist check');
      return;
    }

    try {
      console.log('Checking shortlist status for:', propertyId);
      // Firebase Firestore query - Official docs: https://firebase.google.com/docs/firestore/query-data/queries
      const q = query(
        collection(db, 'shortlists'),
        where('tenantId', '==', user.uid),
        where('propertyId', '==', propertyId)
      );
      // Firebase Firestore getDocs - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
      const snapshot = await getDocs(q);
      setIsShortlisted(!snapshot.empty);
      console.log('Shortlist status:', !snapshot.empty);
    } catch (error) {
      console.error('Error checking shortlist status:', error);
    }
  };

  // Check user's request status for this property
  const checkRequestStatus = async () => {
    if (!user?.uid || !propertyId) {
      console.log('User ID or Property ID not available for request check');
      return;
    }

    try {
      console.log('Checking request status for:', propertyId);
      const q = query(
        collection(db, 'requests'),
        where('tenantId', '==', user.uid),
        where('propertyId', '==', propertyId)
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const requestData = snapshot.docs[0].data();
        setHasRequested(true);
        setRequestStatus(requestData.status);
        console.log('Request status:', requestData.status);
      } else {
        setHasRequested(false);
        setRequestStatus(null);
        console.log('No request found');
      }
    } catch (error) {
      console.error('Error checking request status:', error);
    }
  };

  // Toggle shortlist functionality
  const toggleShortlist = async () => {
    if (!user?.uid || !propertyId) {
      Alert.alert('Error', 'Unable to update shortlist. Please try again.');
      return;
    }

    try {
      if (isShortlisted) {
        const q = query(
          collection(db, 'shortlists'),
          where('tenantId', '==', user.uid),
          where('propertyId', '==', propertyId)
        );
        const snapshot = await getDocs(q);
        snapshot.forEach(async (doc) => {
          // Firebase Firestore deleteDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/delete-data
          await deleteDoc(doc.ref);
        });
        setIsShortlisted(false);
        Alert.alert('Success', 'Removed from shortlist');
      } else {
        // Firebase Firestore addDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/add-data
        await addDoc(collection(db, 'shortlists'), {
          tenantId: user.uid,
          propertyId: propertyId,
          createdAt: new Date()
        });
        setIsShortlisted(true);
        Alert.alert('Success', 'Added to shortlist');
      }
    } catch (error) {
      console.error('Error updating shortlist:', error);
      Alert.alert('Error', 'Failed to update shortlist');
    }
  };

  // Send rental request to landlord
  const sendRequest = async () => {
    if (!user?.uid || !propertyId) {
      Alert.alert('Error', 'Unable to send request. Please try again.');
      return;
    }

    if (property?.ownerId === user.uid) {
      Alert.alert('Error', 'You cannot request your own property');
      return;
    }

    if (property?.status !== 'listed') {
      Alert.alert('Error', 'This property is not available for requests');
      return;
    }

    try {
      await addDoc(collection(db, 'requests'), {
        propertyId: propertyId,
        tenantId: user.uid,
        status: 'pending',
        createdAt: new Date()
      });
      setHasRequested(true);
      setRequestStatus('pending');
      Alert.alert('Success', 'Request sent to landlord');
    } catch (error) {
      console.error('Error sending request:', error);
      Alert.alert('Error', 'Failed to send request');
    }
  };

  // Withdraw rental request functionality
  const withdrawRequest = async () => {
    Alert.alert(
      'Withdraw Request',
      'Are you sure you want to withdraw your request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            if (!user?.uid || !propertyId) {
              Alert.alert('Error', 'Unable to withdraw request');
              return;
            }

            try {
              const q = query(
                collection(db, 'requests'),
                where('tenantId', '==', user.uid),
                where('propertyId', '==', propertyId)
              );
              const snapshot = await getDocs(q);
              snapshot.forEach(async (doc) => {
                await deleteDoc(doc.ref);
              });
              setHasRequested(false);
              setRequestStatus(null);
              Alert.alert('Success', 'Request withdrawn');
            } catch (error) {
              console.error('Error withdrawing request:', error);
              Alert.alert('Error', 'Failed to withdraw request');
            }
          }
        }
      ]
    );
  };

  // Dynamic button text based on request status
  const getRequestButtonText = () => {
    if (!hasRequested) return 'Send Request';
    switch (requestStatus) {
      case 'pending':
        return 'Request Pending';
      case 'approved':
        return 'Request Approved';
      case 'denied':
        return 'Request Denied';
      default:
        return 'Send Request';
    }
  };

  // Dynamic button styling based on request status
  const getRequestButtonStyle = () => {
    if (!hasRequested) return styles.requestButton;
    switch (requestStatus) {
      case 'pending':
        return styles.pendingButton;
      case 'approved':
        return styles.approvedButton;
      case 'denied':
        return styles.deniedButton;
      default:
        return styles.requestButton;
    }
  };

  // Conditional rendering for loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        {/* ActivityIndicator - Official docs: https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading property...</Text>
      </View>
    );
  }

  // Conditional rendering for error state
  if (!property) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Property not found</Text>
        {/* TouchableOpacity for back button - Official docs: https://reactnative.dev/docs/touchableopacity */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.debugContainer}>
        <Text style={styles.debugText}>Title: {property.title}</Text>
      </View>

      {/* ScrollView for content scrolling - Official docs: https://reactnative.dev/docs/scrollview */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        {property.images && property.images.length > 0 && (
          <View style={styles.imageContainer}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(event.nativeEvent.contentOffset.x / width);
                setCurrentImageIndex(index);
              }}
            >
              {property.images.map((image, index) => (
                // Image component - Official docs: https://reactnative.dev/docs/image
                <Image key={index} source={{ uri: image }} style={styles.propertyImage} />
              ))}
            </ScrollView>
            <View style={styles.imageIndicator}>
              <Text style={styles.imageIndicatorText}>
                {currentImageIndex + 1}/{property.images.length}
              </Text>
            </View>
          </View>
        )}

        {/* Property Information */}
        <View style={styles.infoSection}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>{property.title}</Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: property.status === 'listed' ? '#28a745' : '#dc3545' }
            ]}>
              <Text style={styles.statusText}>
                {property.status?.toUpperCase()}
              </Text>
            </View>
          </View>
          
          <Text style={styles.price}>${property.price}/month</Text>
          <Text style={styles.location}>{property.city}</Text>
          <Text style={styles.size}>{property.size} sq ft</Text>
          
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{property.description}</Text>
        </View>

        {/* Map Section */}
        {property.lat && property.lng && (
          <View style={styles.mapSection}>
            <Text style={styles.sectionTitle}>Location</Text>
            <View style={styles.mapContainer}>
              {/* React Native Maps MapView - Official docs: https://github.com/react-native-maps/react-native-maps */}
              <MapView
                style={styles.map}
                region={{
                  latitude: property.lat,
                  longitude: property.lng,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: property.lat,
                    longitude: property.lng,
                  }}
                  title={property.title}
                  description={`$${property.price}/month`}
                />
              </MapView>
            </View>
            {property.address && (
              <Text style={styles.address}>{property.address}</Text>
            )}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          {/* Shortlist Button */}
          <TouchableOpacity
            style={[
              styles.actionButton,
              isShortlisted ? styles.shortlistedButton : styles.shortlistButton
            ]}
            onPress={toggleShortlist}
          >
            <Text style={styles.actionButtonText}>
              {isShortlisted ? 'Shortlisted' : 'Add to Shortlist'}
            </Text>
          </TouchableOpacity>

          {/* Request Button */}
          {property.status === 'listed' && property.ownerId !== user.uid && (
            <>
              {!hasRequested ? (
                <TouchableOpacity
                  style={[styles.actionButton, getRequestButtonStyle()]}
                  onPress={sendRequest}
                >
                  <Text style={styles.actionButtonText}>
                    {getRequestButtonText()}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.requestStatusContainer}>
                  <TouchableOpacity
                    style={[styles.actionButton, getRequestButtonStyle()]}
                    disabled={true}
                  >
                    <Text style={styles.actionButtonText}>
                      {getRequestButtonText()}
                    </Text>
                  </TouchableOpacity>
                  
                  {requestStatus === 'pending' && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.withdrawButton]}
                      onPress={withdrawRequest}
                    >
                      <Text style={styles.actionButtonText}>
                        Withdraw Request
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </>
          )}

          {/* Property not available message */}
          {property.status !== 'listed' && (
            <View style={styles.unavailableContainer}>
              <Text style={styles.unavailableText}>
                This property is currently not available for requests
              </Text>
            </View>
          )}

          {/* Own property message */}
          {property.ownerId === user.uid && (
            <View style={styles.ownPropertyContainer}>
              <Text style={styles.ownPropertyText}>
                This is your own property
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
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
  debugContainer: {
    backgroundColor: '#fff3cd',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ffeaa7',
  },
  debugText: {
    fontSize: 12,
    color: '#856404',
    fontWeight: 'bold',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    height: 250,
  },
  propertyImage: {
    width: width,
    height: 250,
    resizeMode: 'cover',
  },
  imageIndicator: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  imageIndicatorText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoSection: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    // Shadow properties for iOS - React Native docs: https://reactnative.dev/docs/shadow-props
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    // Elevation for Android - React Native docs: https://reactnative.dev/docs/view#elevation-android
    elevation: 3,
  },
  headerRow: {
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  location: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  size: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  mapSection: {
    backgroundColor: 'white',
    margin: 15,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  mapContainer: {
    height: 200,
  },
  map: {
    flex: 1,
  },
  address: {
    padding: 20,
    paddingTop: 10,
    fontSize: 14,
    color: '#666',
  },
  actionsSection: {
    padding: 15,
    paddingBottom: 30,
  },
  actionButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  shortlistButton: {
    backgroundColor: '#6c757d',
  },
  shortlistedButton: {
    backgroundColor: '#dc3545',
  },
  requestButton: {
    backgroundColor: '#28a745',
  },
  pendingButton: {
    backgroundColor: '#ffc107',
  },
  approvedButton: {
    backgroundColor: '#28a745',
  },
  deniedButton: {
    backgroundColor: '#dc3545',
  },
  withdrawButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  requestStatusContainer: {
    gap: 10,
  },
  unavailableContainer: {
    backgroundColor: '#f8d7da',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  unavailableText: {
    color: '#721c24',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  ownPropertyContainer: {
    backgroundColor: '#d4edda',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  ownPropertyText: {
    color: '#155724',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
