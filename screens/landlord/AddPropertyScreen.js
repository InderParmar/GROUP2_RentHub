// Course: Mobile Applications 
// Assignment: Rental Property Management - Add Property Screen

// Week 1: Basic React Native component structure
import React, { useState } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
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

//  Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

// Firebase
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { db, storage } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';
// Firebase Storage - Official docs: https://firebase.google.com/docs/storage
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

//  Expo ImagePicker
// Expo ImagePicker - Official docs: https://docs.expo.dev/versions/latest/sdk/imagepicker/
import * as ImagePicker from 'expo-image-picker';

//  Expo Location
// Expo Location - Official docs: https://docs.expo.dev/versions/latest/sdk/location/
import * as Location from 'expo-location';

//  Custom PropertyCard component
import PropertyCard from '../../components/PropertyCard';

//  React Native Maps
// React Native Maps - Official docs: https://github.com/react-native-maps/react-native-maps
import MapView, { Marker } from 'react-native-maps';

//  Property creation screen with image upload and location features
export default function AddPropertyScreen({ navigation }) {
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
    lng: null
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Image selection functionality using Expo ImagePicker
  const pickImage = async () => {
    if (images.length >= 5) {
      // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
      Alert.alert('Limit Reached', 'You can only upload 5 images per property');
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
        setImages([...images, result.assets[0]]);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  //  Image removal functionality
  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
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
        Alert.alert('Success', 'Location coordinates found!');
      } else {
        Alert.alert('Error', 'Could not find location for this address. Please check the address.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      Alert.alert('Error', 'Failed to get location: ' + error.message);
    }
  };

  // Firebase Storage image upload functionality
  const uploadImages = async () => {
    try {
      console.log('Starting image upload...');
      const uploadPromises = images.map(async (image, index) => {
        console.log(`Uploading image ${index + 1}...`);
        
        // Fetch API for converting image to blob - Web API: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
        const response = await fetch(image.uri);
        const blob = await response.blob();
        
        const filename = `properties/${user.uid}/${Date.now()}_${index}.jpg`;
        // Firebase Storage ref and uploadBytes - Official docs: https://firebase.google.com/docs/storage/web/upload-files
        const imageRef = ref(storage, filename);
        
        await uploadBytes(imageRef, blob);
        const downloadURL = await getDownloadURL(imageRef);
        
        console.log(`Image ${index + 1} uploaded successfully`);
        return downloadURL;
      });

      const imageUrls = await Promise.all(uploadPromises);
      console.log('All images uploaded successfully');
      return imageUrls;
    } catch (error) {
      console.error('Image upload error:', error);
      throw new Error('Failed to upload images: ' + error.message);
    }
  };

  //  Form validation logic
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

  //  Form submission with Firebase integration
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
      console.log('Property data:', property);
      console.log('Number of images:', images.length);
  
      // Upload images first
      const imageUrls = await uploadImages();
  
      // Create property document
      const propertyData = {
        title: property.title.trim(),
        description: property.description.trim(),
        city: property.city.trim(),
        address: property.address.trim(),
        price: parseFloat(property.price),
        size: parseFloat(property.size),
        lat: property.lat,
        lng: property.lng,
        ownerId: user.uid,
        images: imageUrls,
        status: 'listed',
        createdAt: new Date()
      };
  
      console.log('Adding property to Firestore...');
      // Firebase Firestore addDoc - Official docs: https://firebase.google.com/docs/firestore/manage-data/add-data
      const docRef = await addDoc(collection(db, 'properties'), propertyData);
      console.log('Property added with ID:', docRef.id);
  
      // Success - navigate back properly using goBack()
      Alert.alert('Success', 'Property added successfully!', [
        { 
          text: 'OK', 
          onPress: () => {
            // React Navigation goBack() - Official docs: https://reactnavigation.org/docs/navigation-prop#goback
            navigation.goBack();
          } 
        }
      ]);
    } catch (error) {
      console.error('Error adding property:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      let errorMessage = 'Failed to add property';
      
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
          
          {/* TouchableOpacity for location button - Official docs: https://reactnative.dev/docs/touchableopacity */}
          <TouchableOpacity style={styles.locationButton} onPress={getLocation}>
            <Text style={styles.locationButtonText}>Get Coordinates</Text>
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
            {images.map((image, index) => (
              <View key={index} style={styles.imageContainer}>
                {/* Image component - Official docs: https://reactnative.dev/docs/image */}
                <Image source={{ uri: image.uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeImage(index)}
                >
                  <Text style={styles.removeButtonText}>×</Text>
                </TouchableOpacity>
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
              {/* ActivityIndicator - Official docs: https://reactnative.dev/docs/activityindicator */}
              <ActivityIndicator size="small" color="white" style={styles.loadingSpinner} />
              <Text style={styles.submitButtonText}>Adding Property...</Text>
            </View>
          ) : (
            <Text style={styles.submitButtonText}>Add Property</Text>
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
            <Text style={styles.loadingText}>Adding Property...</Text>
            <Text style={styles.loadingSubtext}>Uploading images and saving details</Text>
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
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    // Gap property - https://reactnative.dev/docs/layout-props#gap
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
    // Week 1: justifyContent property - justifyContent:"center"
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
  submitButton: {
    backgroundColor: '#007AFF',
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
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
  loadingText: {
    marginTop: 15,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  loadingSubtext: {
    marginTop: 5,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
