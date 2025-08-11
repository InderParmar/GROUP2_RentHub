// Course: Mobile Applications 
// Assignment: Rental Property Management - View Property Screen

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
  Image,
  Dimensions,
  ActivityIndicator
} from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components - App.js example

//  Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

// Firebase Firestore 
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';

// React Native Maps 
// React Native Maps - Official docs: https://github.com/react-native-maps/react-native-maps
import MapView, { Marker } from 'react-native-maps';

// React Native Dimensions API - Official docs: https://reactnative.dev/docs/dimensions
const { width } = Dimensions.get('window');

//  Read-only property viewing screen for landlords
export default function ViewPropertyScreen({ route, navigation }) {
  const { propertyId } = route.params;
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    loadPropertyDetails();
  }, [propertyId]);

  useEffect(() => {
    // React Navigation setOptions - Official docs: https://reactnavigation.org/docs/navigation-prop#setoptions
    navigation.setOptions({
      headerBackTitle: 'Search Properties'
    });
  }, [navigation]);

  //  Property data loading from Firestore
  const loadPropertyDetails = async () => {
    if (!propertyId) {
      // React Navigation goBack() - Official docs: https://reactnavigation.org/docs/navigation-prop#goback
      navigation.goBack();
      return;
    }

    try {
      console.log('Loading property for landlord view:', propertyId);
      // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
      const propertyDoc = await getDoc(doc(db, 'properties', propertyId));
      if (propertyDoc.exists()) {
        const propertyData = {
          id: propertyDoc.id,
          ...propertyDoc.data()
        };
        console.log('Property loaded for landlord:', propertyData.title);
        setProperty(propertyData);
      } else {
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error loading property for landlord:', error);
      navigation.goBack();
    }
    setLoading(false);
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
      </View>
    );
  }

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      {/* ScrollView for content scrolling - Official docs: https://reactnative.dev/docs/scrollview */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Image Gallery Section */}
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

        {/* Property Information Section */}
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
                scrollEnabled={false}
                zoomEnabled={false}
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

        {/* Read-Only Notice */}
        <View style={styles.noticeContainer}>
          <Text style={styles.noticeText}>
            This is a read-only view of another landlord's property
          </Text>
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
  noticeContainer: {
    backgroundColor: '#e3f2fd',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2196f3',
  },
  noticeIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  noticeText: {
    fontSize: 16,
    color: '#1976d2',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
