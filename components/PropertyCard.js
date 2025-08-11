// Course: Mobile Applications
// Assignment: Rental Property Management - PropertyCard Component

// Week 1: Basic React Native component structure
import React from 'react'; // Official React Native docs: https://reactnative.dev/docs/intro-react

// Week 1: Core React Native components and styling
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image
} from 'react-native'; // Official docs: https://reactnative.dev/docs/components-and-apis

export default function PropertyCard({ 
  property, 
  showActions = false, 
  onToggleStatus, 
  onDelete,
  onEdit
}) {
  // Week 1: JSX return structure with conditional rendering
  return (
    <View style={styles.card}>
      {/* Week 2: Conditional rendering pattern */}
      {property.images && property.images[0] && (
        <Image 
          source={{ uri: property.images[0] }} 
          style={styles.image} 
        />
      )}
      
      <View style={styles.content}>
        {/* Week 1: Text component with numberOfLines prop */}
        <Text style={styles.title} numberOfLines={1}>{property.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{property.description}</Text>
        <Text style={styles.location}>{property.city}</Text>
        <Text style={styles.price}>${property.price}/month</Text>
        <Text style={styles.size}>{property.size} sq ft</Text>
        
        <View style={styles.statusContainer}>
          {/* Week 2: Dynamic styling with conditional logic */}
          <Text style={[
            styles.status,
            { 
              backgroundColor: property.status === 'listed' ? '#28a745' : '#dc3545',
              color: 'white'
            }
          ]}>
            {property.status?.toUpperCase()}
          </Text>
        </View>

        {/* Week 2: Conditional rendering with logical AND operator */}
        {showActions && (
          <View style={styles.actions}>
            {/* Week 2: TouchableOpacity for user interactions */}
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: property.status === 'listed' ? '#ffc107' : '#28a745' }
              ]}
              onPress={onToggleStatus}
            >
              <Text style={styles.actionButtonText}>
                {property.status === 'listed' ? 'Delist' : 'List'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={onEdit}
            >
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={onDelete}
            >
              <Text style={styles.actionButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

// Week 1: StyleSheet.create() method for component styling
const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 15,
    // Week 3: Shadow properties for iOS styling
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Week 3: Elevation property for Android styling
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover', // Week 2: Image resizing modes
  },
  content: {
    padding: 15,
  },
  title: {
    fontSize: 20,
    // Week 1: Text styling properties
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  location: {
    fontSize: 14,
    color: '#2196F3',
    marginBottom: 5,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
    marginBottom: 5,
  },
  size: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  statusContainer: {
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  status: {
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    textAlign: 'center',
    overflow: 'hidden',
  },
  actions: {
    // Week 2: Flexbox layout properties
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8, //gap property
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#17a2b8',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
