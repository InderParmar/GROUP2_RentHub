// Course: Mobile Applications
// Assignment: Rental Property Management - Edit Property Screen

// Week 1: Basic React Native component structure 
import React, { useState, useEffect } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Week 1: Core React Native components 
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
  Modal
} from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components - App.js example

// Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

//  Firebase
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { db, storage } from '../../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
// Firebase Storage - Official docs: https://firebase.google.com/docs/storage
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

//  Expo ImagePicker 
// Expo ImagePicker - Official docs: https://docs.expo.dev/versions/latest/sdk/imagepicker/
import * as ImagePicker from 'expo-image-picker';

// Expo Location
// Expo Location - Official docs: https://docs.expo.dev/versions/latest/sdk/location/
import * as Location from 'expo-location';

//  React Native Maps
// React Native Maps - Official docs: https://github.com/react-native-maps/react-native-maps
import MapView, { Marker } from 'react-native-maps';

//  Custom PropertyCard component
import PropertyCard from '../../components/PropertyCard';

//  Property editing screen with data loading and update functionality
export default function EditPropertyScreen({ route, navigation }) {
  const { propertyId } = route.params;
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management
  const [property, setProperty] = useState({
    title: '',
    description: '',
    city: '',
    price: '',
    size: '',
    address: '',
    lat: null,
    lng: null,
    status: 'listed'
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    loadPropertyData();
  }, []);

  //  Property data loading from Firestore
  const loadPropertyData = async () => {
    try {
      console.log('Loading property data for ID:', propertyId);
      // Firebase Firestore getDoc - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
      const propertyDoc = await getDoc(doc(db, 'properties', propertyId));
      
      if (propertyDoc.exists()) {
        const data = propertyDoc.data();
        console.log('Property data loaded:', data);
        
        setProperty({
          title: data.title || '',
          description: data.description || '',
          city: data.city || '',
          price: data.price?.toString() || '',
          size: data.size?.toString() || '',
          address: data.address || '',
          lat: data.lat || null,
          lng: data.lng || null,
          status: data.status || 'listed'
        });
        
        // Convert existing image URLs to image objects
        if (data.images && data.images.length > 0) {
          const imageObjects = data.images.map((url, index) => ({
            uri: url,
            isExisting: true,
            id: `existing_${index}`
          }));
          setImages(imageObjects);
        }
      } else {
        // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
        Alert.alert('Error', 'Property not found');
        // React Navigation goBack() - Official docs: https://reactnavigation.org/docs/navigation-prop#goback
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error loading property:', error);
      Alert.alert('Error', 'Failed to load property data');
      navigation.goBack();
    }
    setInitialLoading(false);
  };

  //  Image selection functionality using Expo ImagePicker
  const pickImage = async () => {
    if (images.length >= 5) {
      Alert.alert('Limit Reached', 'You can only have 5 images per property');
      return;
    }

    try {
      // Expo ImagePicker.launchImageLibraryAsync - Official docs: https://docs.expo.dev/versions/latest/sdk/imagepicker/
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        const newImage = {
          ...result.assets[0],
          isExisting: false,
          id: `new_${Date.now()}`
        };
        setImages([...images, newImage]);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Image removal functionality
  const removeImage = (imageId) => {
    const newImages = images.filter(img => img.id !== imageId);
    setImages(newImages);
  };

  //  Location services integration using Expo Location
  const getLocation = async () => {
    try {
      console.log('Requesting location permission...');
      // Expo Location permission request - Official docs: https://docs.expo.dev/versions/latest/sdk/location/
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        return;
      }

      if (!property.address) {
        Alert.alert('Error', 'Please enter an address first');
        return;
      }

      console.log('Geocoding address:', property.address);
      // Expo Location geocoding - Official docs: https://docs.expo.dev/versions/latest/sdk/location/
      const geocoded = await Location.geocodeAsync(property.address);
      if (geocoded.length > 0) {
        console.log('Geocoded result:', geocoded[0]);
        setProperty({
          ...property,
          lat: geocoded[0].latitude,
          lng: geocoded[0].longitude
        });
        Alert.alert('Success', 'Location coordinates updated!');
      } else {
        Alert.alert('Error', 'Could not find location for this address. Please check the address.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      Alert.alert('Error', 'Failed to get location: ' + error.message);
    }
  };

  //  Firebase Storage image upload with existing image handling
  const uploadNewImages = async () => {
    try {
      console.log('Starting image upload...');
      const newImages = images.filter(img => !img.isExisting);
      const existingImages = images.filter(img => img.isExisting);

      if (newImages.length === 0) {
        // No new images to upload, return existing URLs
        return existingImages.map(img => img.uri);
      }

      const uploadPromises = newImages.map(async (image, index) => {
        console.log(`Uploading new image ${index + 1}...`);
        
        // Fetch API for converting image to blob - Web API: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
        const response = await fetch(image.uri);
        const blob = await response.blob();
        
        const filename = `properties/${user.uid}/${propertyId}_${Date.now()}_${index}.jpg`;
        // Firebase Storage ref and uploadBytes - Official docs: https://firebase.google.com/docs/storage/web/upload-files
        const imageRef = ref(storage, filename);
        
        await uploadBytes(imageRef, blob);
        const downloadURL = await getDownloadURL(imageRef);
        
        console.log(`New image ${index + 1} uploaded successfully`);
        return downloadURL;
      });

      const newUploadedUrls = await Promise.all(uploadPromises);
      
      // Combine existing and new image URLs
      const existingUrls = existingImages.map(img => img.uri);
      const allImageUrls = [...existingUrls, ...newUploadedUrls];
      
      console.log('All images processed successfully');
      return allImageUrls;
    } catch (error) {
      console.error('Image upload error:', error);
      throw new Error('Failed to upload images: ' + error.message);
    }
  };

  // Form validation logic for property editing
  const validateForm = () => {
    const errors = [];
    
    if (!property.title.trim()) errors.push('Title');
    if (!property.description.trim()) errors.push('Description');
    if (!property.city.trim()) errors.push('City');
    if (!property.price || isNaN(parseFloat(property.price))) errors.push('Valid Price');
    if (!property.size || isNaN(parseFloat(property.size))) errors.push('Valid Size');
    if (!property.address.trim()) errors.push('Address');
    if (!property.lat || !property.lng) errors.push('Location coordinates (tap Get Coordinates)');
    if (images.length !== 5) errors.push('Exactly 5 images');

    if (errors.length > 0) {
      Alert.alert('Missing Information', `Please provide: ${errors.join(', ')}`);
      return false;
    }
    
    return true;
  };

  //  Form submission with Firebase update operations
  const handleSubmit = async () => {
    console.log('Form submission started...');
    
    if (!validateForm()) {
      return;
    }

    if (!user) {
      Alert.alert('Error', 'User not authenticated');
      return;
    }

    setLoading(true);
    
    try {
      console.log('User ID:', user.uid);
      console.log('Property ID:', propertyId);
      console.log('Property data:', property);
      console.log('Number of images:', images.length);

      // Upload new images and get all image URLs
      const imageUrls = await uploadNewImages();

      // Update property document
      const propertyData = {
        title: property.title.trim(),
        description: property.description.trim(),
        city: property.city.trim(),
        address: property.address.trim(),
        price: parseFloat(property.price),
        size: parseFloat(property.size),
        lat: property.lat,
        lng: property.lng,
        images: imageUrls,
        status: property.status,
        updatedAt: new Date()
      };

      console.log('Updating property in Firestore...');
      // Firebase Firestore updateDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/add-data
      await updateDoc(doc(db, 'properties', propertyId), propertyData);
      console.log('Property updated successfully');

      // Success - navigate back properly
      Alert.alert('Success', 'Property updated successfully!', [
        { 
          text: 'OK', 
          onPress: () => {
            // React Navigation navigate - Official docs: https://reactnavigation.org/docs/navigation-prop#navigate
            navigation.navigate('PropertiesList');
          } 
        }
      ]);
  
    } catch (error) {
      console.error('Error updating property:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      let errorMessage = 'Failed to update property';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Check Firebase security rules.';
      } else if (error.code === 'unauthenticated') {
        errorMessage = 'User not authenticated. Please log in again.';
      } else if (error.message.includes('network')) {
        errorMessage = 'Network error. Check your internet connection.';
      } else if (error.message.includes('images')) {
        errorMessage = error.message;
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Conditional rendering for initial loading state
  if (initialLoading) {
    return (
      <View style={styles.loadingContainer}>
        {/* ActivityIndicator - Official docs: https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading property details...</Text>
      </View>
    );
  }

  // Week 1: JSX return structure with View container 
  return (
    <SafeAreaView style={styles.container}>
      {/* ScrollView for form sections - Official docs: https://reactnative.dev/docs/scrollview */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Property Details</Text>
          
          {/* TextInput components - Official docs: https://reactnative.dev/docs/textinput */}
          <TextInput
            style={styles.input}
            placeholder="Property Title"
            value={property.title}
            onChangeText={(text) => setProperty({...property, title: text})}
            placeholderTextColor="#999"
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description"
            value={property.description}
            onChangeText={(text) => setProperty({...property, description: text})}
            multiline
            numberOfLines={4}
            placeholderTextColor="#999"
          />
          
          <TextInput
            style={styles.input}
            placeholder="City"
            value={property.city}
            onChangeText={(text) => setProperty({...property, city: text})}
            placeholderTextColor="#999"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Monthly Rent ($)"
            value={property.price}
            onChangeText={(text) => setProperty({...property, price: text})}
            keyboardType="numeric"
            placeholderTextColor="#999"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Size (sq ft)"
            value={property.size}
            onChangeText={(text) => setProperty({...property, size: text})}
            keyboardType="numeric"
            placeholderTextColor="#999"
          />

          {/* Property Status Toggle */}
          <View style={styles.statusContainer}>
            <Text style={styles.statusLabel}>Property Status:</Text>
            <View style={styles.statusButtons}>
              {/* TouchableOpacity for status buttons - Official docs: https://reactnative.dev/docs/touchableopacity */}
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  property.status === 'listed' && styles.statusButtonActive
                ]}
                onPress={() => setProperty({...property, status: 'listed'})}
              >
                <Text style={[
                  styles.statusButtonText,
                  property.status === 'listed' && styles.statusButtonTextActive
                ]}>
                  Listed
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  property.status === 'delisted' && styles.statusButtonActive
                ]}
                onPress={() => setProperty({...property, status: 'delisted'})}
              >
                <Text style={[
                  styles.statusButtonText,
                  property.status === 'delisted' && styles.statusButtonTextActive
                ]}>
                  Delisted
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Full Address"
            value={property.address}
            onChangeText={(text) => setProperty({...property, address: text})}
            placeholderTextColor="#999"
          />
          
          <TouchableOpacity style={styles.locationButton} onPress={getLocation}>
            <Text style={styles.locationButtonText}>Update Coordinates</Text>
          </TouchableOpacity>

          {/* Conditional rendering for MapView */}
          {property.lat && property.lng && (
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
                />
              </MapView>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Images (Required: 5)</Text>
          
          <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
            <Text style={styles.imageButtonText}>
              Add Image ({images.length}/5)
            </Text>
          </TouchableOpacity>

          <View style={styles.imageGrid}>
            {images.map((image) => (
              <View key={image.id} style={styles.imageContainer}>
                {/* Image component - Official docs: https://reactnative.dev/docs/image */}
                <Image source={{ uri: image.uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeImage(image.id)}
                >
                  <Text style={styles.removeButtonText}>×</Text>
                </TouchableOpacity>
                {image.isExisting && (
                  <View style={styles.existingBadge}>
                    <Text style={styles.existingBadgeText}>Existing</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="white" style={styles.loadingSpinner} />
              <Text style={styles.submitButtonText}>Updating Property...</Text>
            </View>
          ) : (
            <Text style={styles.submitButtonText}>Update Property</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Modal for loading overlay - Official docs: https://reactnative.dev/docs/modal */}
      <Modal
        visible={loading}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingModal}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Updating Property...</Text>
            <Text style={styles.loadingSubtext}>Saving changes and uploading images</Text>
          </View>
        </View>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    // Shadow properties for iOS - React Native docs: https://reactnative.dev/docs/shadow-props
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Elevation for Android - React Native docs: https://reactnative.dev/docs/view#elevation-android
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#e9ecef',
    fontSize: 16,
    marginBottom: 15,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  statusContainer: {
    marginBottom: 15,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  statusButtons: {
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    // Gap property  - https://reactnative.dev/docs/layout-props#gap
    gap: 10,
  },
  statusButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e9ecef',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  statusButtonActive: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  statusButtonTextActive: {
    color: 'white',
  },
  locationButton: {
    backgroundColor: '#17a2b8',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  locationButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  mapContainer: {
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  map: {
    flex: 1,
  },
  imageButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  imageButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  imageContainer: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  removeButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#dc3545',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  removeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  existingBadge: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    backgroundColor: 'rgba(40, 167, 69, 0.9)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  existingBadgeText: {
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#ffc107',
    margin: 15,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingSpinner: {
    marginRight: 10,
  },
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingModal: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 250,
  },
  loadingSubtext: {
    marginTop: 5,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
