// Course: Mobile Applications
// Assignment: Rental Property Management - RequestCard Component

// Week 1: Basic React Native component structure and imports
import React from 'react'; // Official React Native docs: https://reactnative.dev/docs/intro-react

// Week 1: Core React Native components as covered in  week 1 
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image
} from 'react-native'; // Official docs: https://reactnative.dev/docs/components-and-apis

export default function RequestCard({ 
  request, 
  isLandlord = false, 
  onApprove, 
  onDeny, 
  onWithdraw,
  onViewProperty 
}) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ffc107';
      case 'approved':
        return '#28a745';
      case 'denied':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };

  // utility function: Date formatting with optional chaining
  // Uses JavaScript optional chaining operator (?.) - ES2020 feature
  const formatDate = (date) => {
    return date?.toDate?.()?.toLocaleDateString() || 'Unknown';
  };

  // Week 1: JSX return structure with View container
  return (
    <View style={styles.card}>
      {/* Property Image and Info */}
      <View style={styles.propertySection}>
        {/* Week 1: Conditional rendering pattern */}
        {request.property?.images?.[0] && (
          <Image 
            source={{ uri: request.property.images[0] }} 
            style={styles.propertyImage} 
          />
        )}
        
        <View style={styles.propertyInfo}>
          {/* Week 1: Text component with numberOfLines prop */}
          <Text style={styles.propertyTitle} numberOfLines={1}>
            {request.property?.title || 'Property'}
          </Text>
          <Text style={styles.propertyPrice}>
            ${request.property?.price || 0}/month
          </Text>
          <Text style={styles.propertyLocation}>
            {request.property?.city || 'Unknown City'}
          </Text>
          <Text style={styles.requestDate}>
            Requested: {formatDate(request.createdAt)}
          </Text>
        </View>
      </View>

      {/* Status Badge */}
      <View style={styles.statusSection}>
        {/* Dynamic styling with array syntax */}
        <View style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(request.status) }
        ]}>
          <Text style={styles.statusText}>
            {request.status?.toUpperCase() || 'UNKNOWN'}
          </Text>
        </View>
      </View>

      {/* User Info */}
      <View style={styles.userSection}>
        {/* conditional rendering logic for landlord vs tenant view */}
        {isLandlord ? (
          <>
            <Text style={styles.userLabel}>Requested by:</Text>
            <Text style={styles.userName}>
              {request.tenant?.name || 'Unknown Tenant'}
            </Text>
            <Text style={styles.userEmail}>
              {request.tenant?.email || 'No email'}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.userLabel}>Property Owner:</Text>
            <Text style={styles.userName}>
              {request.landlord?.name || 'Unknown Landlord'}
            </Text>
            <Text style={styles.userEmail}>
              {request.landlord?.email || 'No email'}
            </Text>
          </>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        {/* Role-based action buttons */}
        {isLandlord ? (
          // Landlord Actions
          request.status === 'pending' ? (
            <View style={styles.landlordActions}>
              {/* Week 1: TouchableOpacity for user interactions */}
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={onApprove}
              >
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.denyButton]}
                onPress={onDeny}
              >
                <Text style={styles.actionButtonText}>Deny</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.statusOnlySection}>
              <Text style={styles.finalStatusText}>
                Request {request.status}
              </Text>
            </View>
          )
        ) : (
          // Tenant Actions
          <View style={styles.tenantActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.viewButton]}
              onPress={onViewProperty}
            >
              <Text style={styles.actionButtonText}>View Property</Text>
            </TouchableOpacity>
            
            {request.status === 'pending' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.withdrawButton]}
                onPress={onWithdraw}
              >
                <Text style={styles.actionButtonText}>Withdraw</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

// Week 1: StyleSheet.create() method 
const styles = StyleSheet.create({
  card: {
    // Week 1: backgroundColor property
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 15,
    // Shadow properties for iOS - React Native docs: https://reactnative.dev/docs/shadow-props
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    // Elevation for Android - React Native docs: https://reactnative.dev/docs/view#elevation-android
    elevation: 3,
    overflow: 'hidden',
  },
  propertySection: {
    // Flexbox layout - React Native docs: https://reactnative.dev/docs/flexbox
    flexDirection: 'row',
    padding: 15,
    paddingBottom: 10,
  },
  propertyImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 15,
  },
  propertyInfo: {
    flex: 1,
    // Week 1: justifyContent property pattern 
    justifyContent: 'space-between',
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  propertyPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 3,
  },
  propertyLocation: {
    fontSize: 12,
    color: '#666',
    marginBottom: 3,
  },
  requestDate: {
    fontSize: 11,
    color: '#999',
  },
  statusSection: {
    paddingHorizontal: 15,
    paddingBottom: 10,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
  },
  userSection: {
    paddingHorizontal: 15,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 5,
    paddingTop: 10,
  },
  userLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 3,
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: '#666',
  },
  actionsSection: {
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  landlordActions: {
    flexDirection: 'row',
    // Gap property -  https://reactnative.dev/docs/layout-props#gap
    gap: 10,
  },
  tenantActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    // Week 1: alignItems property pattern 
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: '#28a745',
  },
  denyButton: {
    backgroundColor: '#dc3545',
  },
  viewButton: {
    backgroundColor: '#007AFF',
  },
  withdrawButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusOnlySection: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  finalStatusText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
});
