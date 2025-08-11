// Course: Mobile Applications 
// Assignment: Rental Property Management - Authentication Login Screen

// Week 1: Basic React Native component structure 
import React, { useState } from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html
// Week 1: useState hook : import { useState } from "react";

// Week 1: Core React Native components 
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components , App.js example

// React Native Safe Area Context
// Safe Area Context - Official docs: https://github.com/th3rdwave/react-native-safe-area-context
import { SafeAreaView } from 'react-native-safe-area-context';

// Firebase Authentication 
// Firebase Auth - Official docs: https://firebase.google.com/docs/auth/web/password-auth
import { signInWithEmailAndPassword } from 'firebase/auth';

//  Firebase configuration import
import { auth } from '../../firebase';

//  Login screen component with form handling
export default function LoginScreen({ navigation }) {
  // Week 1: useState hook for state management 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Authentication handler with error management
  const handleLogin = async () => {
    // Input validation logic 
    if (!email || !password) {
      // React Native Alert API - Official docs: https://reactnative.dev/docs/alert
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      // Firebase signInWithEmailAndPassword - Official docs: https://firebase.google.com/docs/auth/web/password-auth
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // Week 1: JSX return structure with View container
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome Back</Text>
        
        {/* TextInput for email - Official docs: https://reactnative.dev/docs/textinput */}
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
        
        {/* TouchableOpacity for login button - Official docs: https://reactnative.dev/docs/touchableopacity */}
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
        
        {/* Navigation link to signup screen */}
        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.linkText}>Don't have an account? Sign up</Text>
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
    // Week 1: backgroundColor property - backgroundColor: "#fff"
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
