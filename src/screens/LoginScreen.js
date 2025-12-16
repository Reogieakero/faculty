import React, { useState, useEffect } from 'react';
import { 
  View, TextInput, TouchableOpacity, Text, StyleSheet, 
  Alert, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loginUser } from '../database/database';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    if (email.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setEmailError("Please enter a valid email address");
      } else {
        setEmailError("");
      }
    } else {
      setEmailError("");
    }
  }, [email]);

  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (emailError) {
      Alert.alert('Invalid Email', 'Please provide a correct institutional email format.');
      return;
    }

    const user = loginUser(email, password);

    if (user) {
      // UPDATED ROUTING LOGIC TO INCLUDE ADMIN
      if (user.role === 'Admin') {
        navigation.replace('AdminHome', { email: user.email });
      } else if (user.role === 'Student') {
        navigation.replace('StudentHome', { email: user.email });
      } else if (user.role === 'Teacher') {
        navigation.replace('TeacherHome', { email: user.email });
      } 
    } else {
      Alert.alert('Access Denied', 'Invalid email or password. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.content} 
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="school" size={60} color="#1B263B" />
            </View>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to continue to the portal</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Email Address</Text>
            <View style={[styles.inputContainer, emailError ? styles.inputError : null]}>
              <Ionicons name="mail-outline" size={20} color="#415A77" style={styles.icon} />
              <TextInput 
                placeholder="name@university.edu" 
                placeholderTextColor="#94A3B8"
                style={styles.input} 
                onChangeText={setEmail} 
                value={email}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#415A77" style={styles.icon} />
              <TextInput 
                placeholder="••••••••" 
                placeholderTextColor="#94A3B8"
                style={styles.input} 
                secureTextEntry={!showPassword} 
                onChangeText={setPassword} 
                value={password} 
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#415A77" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.button} onPress={handleLogin} activeOpacity={0.9}>
              <Text style={styles.buttonText}>Sign In</Text>
            </TouchableOpacity>

            {/* Added a small hint for testing credentials */}
            <Text style={styles.hintText}>Admin: admin@school.com | Pass: admin123</Text>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.footerText}>
              Don't have an account? <Text style={styles.link}>Sign Up</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { paddingHorizontal: 30, paddingVertical: 60, flexGrow: 1, justifyContent: 'center' },
  logoContainer: { marginBottom: 15, alignSelf: 'flex-start' },
  header: { marginBottom: 35 },
  title: { fontSize: 32, fontWeight: '900', color: '#1B263B', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: '#415A77', marginTop: 5 },
  form: { marginBottom: 30 },
  label: { fontSize: 12, fontWeight: '800', color: '#1B263B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#F8F9FA', 
    borderRadius: 12, 
    paddingHorizontal: 15, 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E9ECEF'
  },
  inputError: { borderColor: '#E63946' }, 
  errorText: { color: '#E63946', fontSize: 12, marginTop: -15, marginBottom: 15, marginLeft: 5 },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 55, fontSize: 16, color: '#1B263B' },
  button: { 
    backgroundColor: '#1B263B', 
    height: 58, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginTop: 15,
    shadowColor: '#1B263B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footerText: { textAlign: 'center', color: '#415A77', fontSize: 14 },
  link: { color: '#1B263B', fontWeight: '800' },
  hintText: { textAlign: 'center', color: '#94A3B8', fontSize: 11, marginTop: 15 } // New style for hint
});