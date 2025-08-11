// Course: Mobile Applications 
// Assignment: Rental Property Management - User Registration Screen

// Week 1: Basic React Native component structure 
import React, { useState } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook : import { useState } from "react";

// Week 1: Core React Native components
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components -  App.js example

// React Native Safe Area Context 
// Safe Area Context - Official docs: https://github.com/th3rdwave/react-native-safe-area-context
import { SafeAreaView } from 'react-native-safe-area-context';

// Firebase Authentication
// Firebase Auth - Official docs: https://firebase.google.com/docs/auth/web/password-auth
import { createUserWithEmailAndPassword } from 'firebase/auth';

// Firebase Firestore
// Firestore - Official docs: https://firebase.google.com/docs/firestore/manage-data/add-data
import { doc, setDoc } from 'firebase/firestore';

//  Firebase configuration imports
import { auth, db } from '../../firebase';

//  User registration screen component with role selection
export default function SignupScreen({ navigation }) {
  // Week 1: useState hook for state management
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);

  //  User registration handler with validation and Firestore integration
  const handleSignup = async () => {
    // Input validation logic 
    if (!email || !password || !name || !selectedRole) {
      // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
      Alert.alert('Error', 'Please fill all fields and select a role');
      return;
    }

    try {
      // Firebase createUserWithEmailAndPassword - Official docs: https://firebase.google.com/docs/auth/web/password-auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Firestore setDoc operation - Official docs: https://firebase.google.com/docs/firestore/manage-data/add-data
      await setDoc(doc(db, 'users', user.uid), {
        name,
        email,
        role: selectedRole,
        createdAt: new Date()
      });
      
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>
        
        {/* TextInput for full name - Official docs: https://reactnative.dev/docs/textinput */}
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={name}
          onChangeText={setName}
        />
        
        {/* TextInput for email with keyboard type configuration */}
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        
        {/* TextInput for password with secure entry */}
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <Text style={styles.roleTitle}>Select your role:</Text>
        
        {/* Role selection buttons with dynamic styling */}
        <TouchableOpacity
          style={[
            styles.roleButton,
            selectedRole === 'tenant' && styles.selectedRole
          ]}
          onPress={() => setSelectedRole('tenant')}
        >
          <Text style={[
            styles.roleButtonText,
            selectedRole === 'tenant' && styles.selectedRoleText
          ]}>Sign up as Tenant</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.roleButton,
            selectedRole === 'landlord' && styles.selectedRole
          ]}
          onPress={() => setSelectedRole('landlord')}
        >
          <Text style={[
            styles.roleButtonText,
            selectedRole === 'landlord' && styles.selectedRoleText
          ]}>Sign up as Landlord</Text>
        </TouchableOpacity>
        
        {/* TouchableOpacity for signup button - Official docs: https://reactnative.dev/docs/touchableopacity */}
        <TouchableOpacity style={styles.button} onPress={handleSignup}>
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>
        
        {/* Navigation link to login screen */}
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Already have an account? Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// Week 1: StyleSheet.create() method
const styles = StyleSheet.create({
  container: {
    // Week 1: flex property -  container pattern
    flex: 1,
    // Week 1: backgroundColor property -  backgroundColor: "#fff"
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    // Week 1: justifyContent property - justifyContent:"center"
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#2196F3',
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
    fontSize: 16,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#333',
  },
  roleButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginVertical: 5,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  selectedRole: {
    borderColor: '#2196F3',
    backgroundColor: '#e3f2fd',
  },
  roleButtonText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
  selectedRoleText: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkText: {
    textAlign: 'center',
    color: '#2196F3',
    marginTop: 15,
  },
});
