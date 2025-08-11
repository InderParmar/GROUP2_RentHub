// Course: Mobile Applications
// Assignment: Rental Property Management - Landlord Search Screen

// Week 1: Basic React Native component structure 
import React, { useState, useEffect } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook - import { useState } from "react";

// Week 1: Core React Native components
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components - App.js example

// React Native Safe Area Context
// Safe Area Context - Official docs: https://github.com/th3rdwave/react-native-safe-area-context
import { SafeAreaView } from 'react-native-safe-area-context';

// Firebase Firestore
// Firebase Firestore - Official docs: https://firebase.google.com/docs/firestore
import { collection, query, where, getDocs } from 'firebase/firestore';

//  Firebase configuration import
import { db } from '../../firebase';

//  Custom authentication context hook
import { useAuth } from '../../context/AuthContext';

//  Custom PropertyCard component
import PropertyCard from '../../components/PropertyCard';

// Landlord property browsing screen
export default function LandlordSearchScreen({ navigation }) {
  // Custom hook usage for authentication state
  const { user } = useAuth();
  
  // Week 1: useState hook for state management 
  const [properties, setProperties] = useState([]);
  const [searchCity, setSearchCity] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minSize, setMinSize] = useState('');
  const [loading, setLoading] = useState(true);

  // React useEffect hook for component lifecycle - Official docs: https://reactjs.org/docs/hooks-effect.html
  useEffect(() => {
    fetchOtherLandlordProperties();
  }, []);

  //  Fetch properties from other landlords excluding own properties
  const fetchOtherLandlordProperties = async () => {
    try {
      console.log('Fetching properties from other landlords...');
      // Firebase Firestore query - Official docs: https://firebase.google.com/docs/firestore/query-data/queries
      const q = query(
        collection(db, 'properties'),
        where('status', '==', 'listed')
      );
      // Firebase Firestore getDocs - Official docs: https://firebase.google.com/docs/firestore/query-data/get-data
      const querySnapshot = await getDocs(q);
      const propertiesData = [];
      querySnapshot.forEach((doc) => {
        const propertyData = { id: doc.id, ...doc.data() };
        //  Exclude own properties from search results
        if (propertyData.ownerId !== user.uid) {
          propertiesData.push(propertyData);
        }
      });
      console.log('Found other landlord properties:', propertiesData.length);
      setProperties(propertiesData);
    } catch (error) {
      console.error('Error fetching other landlord properties:', error);
      // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
      Alert.alert('Error', 'Failed to fetch properties');
    }
    setLoading(false);
  };

  // Property filtering functionality based on search criteria
  const filterProperties = () => {
    let filtered = properties;

    if (searchCity) {
      filtered = filtered.filter(property => 
        property.city.toLowerCase().includes(searchCity.toLowerCase())
      );
    }

    if (maxPrice) {
      filtered = filtered.filter(property => 
        property.price <= parseFloat(maxPrice)
      );
    }

    if (minSize) {
      filtered = filtered.filter(property => 
        property.size >= parseFloat(minSize)
      );
    }

    return filtered;
  };

  // Navigation to property view screen
  const navigateToPropertyView = (property) => {
    if (!property?.id) {
      Alert.alert('Error', 'Invalid property selected');
      return;
    }
    
    console.log('Landlord viewing property:', property.id);
    // React Navigation navigate - Official docs: https://reactnavigation.org/docs/navigation-prop#navigate
    navigation.navigate('ViewProperty', { 
      propertyId: property.id 
    });
  };

  // Property item rendering function
  const renderProperty = ({ item }) => (
    // TouchableOpacity for property interaction - Official docs: https://reactnative.dev/docs/touchableopacity
    <TouchableOpacity
      style={styles.propertyItem}
      onPress={() => navigateToPropertyView(item)}
      activeOpacity={0.8}
    >
      <PropertyCard property={item} />
    </TouchableOpacity>
  );

  // Apply filtering to properties list
  const filteredProperties = filterProperties();

  // Conditional rendering for loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          {/* ActivityIndicator - Official docs: https://reactnative.dev/docs/activityindicator */}
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading properties...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchSection}>
        <Text style={styles.title}>Browse Other Properties</Text>
        
        {/* TextInput components for search filters - Official docs: https://reactnative.dev/docs/textinput */}
        <TextInput
          style={styles.input}
          placeholder="Search by city..."
          value={searchCity}
          onChangeText={setSearchCity}
          placeholderTextColor="#999"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Max Price ($)"
          value={maxPrice}
          onChangeText={setMaxPrice}
          keyboardType="numeric"
          placeholderTextColor="#999"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Min Size (sq ft)"
          value={minSize}
          onChangeText={setMinSize}
          keyboardType="numeric"
          placeholderTextColor="#999"
        />

        <View style={styles.resultsHeader}>
          <Text style={styles.resultsText}>
            {filteredProperties.length} {filteredProperties.length === 1 ? 'property' : 'properties'} found
          </Text>
          {/* Conditional rendering for clear filters button */}
          {(searchCity || maxPrice || minSize) && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                setSearchCity('');
                setMaxPrice('');
                setMinSize('');
              }}
            >
              <Text style={styles.clearButtonText}>Clear Filters</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* FlatList for property list rendering - Official docs: https://reactnative.dev/docs/flatlist */}
      <FlatList
        data={filteredProperties}
        renderItem={renderProperty}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No properties found</Text>
            <Text style={styles.emptySubtext}>
              Try adjusting your search filters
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
    backgroundColor: 'white',
  },
  loadingContainer: {
    flex: 1,
    // Week 1: justifyContent property - justifyContent:"center"
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  searchSection: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 5,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    // Shadow properties for iOS - React Native docs: https://reactnative.dev/docs/shadow-props
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    // Elevation for Android - React Native docs: https://reactnative.dev/docs/view#elevation-android
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 10,
    marginVertical: 5,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
    color: '#333',
  },
  resultsHeader: {
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  resultsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  clearButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  list: {
    padding: 15,
  },
  propertyItem: {
    marginBottom: 15,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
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
  },
});
