// Course: Mobile Applications 
// Assignment: Rental Property Management - Welcome Screen

// Week 1: Basic React Native component structure 
import React from 'react'; // Official React docs: https://reactjs.org/docs/react-api.html

// Week 1: Core React Native components 
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
// Official React Native docs: https://reactnative.dev/docs/components-and-apis
// Week 1: View, Text, StyleSheet components -  App.js example

//  React Native Safe Area Context 
// Safe Area Context - Official docs: https://github.com/th3rdwave/react-native-safe-area-context
import { SafeAreaView } from 'react-native-safe-area-context';

//  Welcome screen component for app entry point
export default function WelcomeScreen({ navigation }) {
  // Week 1: JSX return structure with View container 
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Rent Hub</Text>
        <Text style={styles.subtitle}>Find your perfect home</Text>
        
        {/* TouchableOpacity for navigation buttons - Official docs: https://reactnative.dev/docs/touchableopacity */}
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
        
        {/*  Secondary button with combined styling */}
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]}
          onPress={() => navigation.navigate('Signup')}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>Sign Up</Text>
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
    // Week 1: justifyContent property - justifyContent:"center"
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 50,
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginVertical: 10,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  secondaryButtonText: {
    color: '#2196F3',
  },
});
