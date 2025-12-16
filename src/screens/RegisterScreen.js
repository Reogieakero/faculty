import React, { useState, useEffect } from 'react';
import { 
  View, TextInput, TouchableOpacity, Text, StyleSheet, 
  SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Modal, Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { registerUser } from '../database/database';

const { width } = Dimensions.get('window');

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Student'); 
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // New state for second eye
  const [passwordError, setPasswordError] = useState('');

  const [statusModal, setStatusModal] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'success', 
    onClose: () => {}
  });

  const showStatus = (title, message, type = 'success', onConfirm = null) => {
    setStatusModal({
      visible: true,
      title,
      message,
      type,
      onClose: () => {
        setStatusModal(prev => ({ ...prev, visible: false }));
        if (onConfirm) onConfirm();
      }
    });
  };

  useEffect(() => {
    if (password.length > 0) {
      const strongRegex = new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})");
      if (!strongRegex.test(password)) {
        setPasswordError("Use 8+ chars, 1 uppercase, 1 lowercase & 1 number");
      } else {
        setPasswordError("");
      }
    } else {
      setPasswordError("");
    }
  }, [password]);

  const handleRegister = () => {
    if (!email || !password || !confirmPassword) {
      showStatus('Missing Info', 'Please fill in all fields.', 'error');
      return;
    }
    if (passwordError) {
      showStatus('Weak Password', passwordError, 'error');
      return;
    }
    if (password !== confirmPassword) {
      showStatus('Mismatch', 'Passwords do not match.', 'error');
      return;
    }

    const cleanEmail = email.toLowerCase().trim();
    const success = registerUser(cleanEmail, password, role);

    if (success) {
      showStatus(
        'Success!', 
        `Your ${role} account is ready.`, 
        'success',
        () => navigation.navigate('Login')
      );
    } else {
      showStatus('Error', 'Email already exists or system error.', 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join the faculty portal network</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>I am a:</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity 
                style={[styles.roleButton, role === 'Student' && styles.roleButtonActive]} 
                onPress={() => setRole('Student')}
              >
                <Ionicons name="person-outline" size={18} color={role === 'Student' ? '#FFF' : '#1B263B'} />
                <Text style={[styles.roleText, role === 'Student' && styles.roleTextActive]}>Student</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.roleButton, role === 'Teacher' && styles.roleButtonActive]} 
                onPress={() => setRole('Teacher')}
              >
                <Ionicons name="school-outline" size={18} color={role === 'Teacher' ? '#FFF' : '#1B263B'} />
                <Text style={[styles.roleText, role === 'Teacher' && styles.roleTextActive]}>Teacher</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#415A77" style={styles.icon} />
              <TextInput 
                placeholder="name@university.edu" 
                placeholderTextColor="#94A3B8"
                style={styles.input} 
                onChangeText={setEmail} 
                value={email}
                autoCapitalize="none"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputContainer, passwordError ? styles.inputError : null]}>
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
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#415A77" style={styles.icon} />
              <TextInput 
                placeholder="••••••••" 
                placeholderTextColor="#94A3B8"
                style={styles.input} 
                secureTextEntry={!showConfirmPassword} // Independent toggle
                onChangeText={setConfirmPassword} 
                value={confirmPassword} 
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#415A77" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.button} onPress={handleRegister} activeOpacity={0.9}>
              <Text style={styles.buttonText}>Register Now</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerText}>
              Already a member? <Text style={styles.link}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={statusModal.visible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={[styles.iconCircle, { backgroundColor: statusModal.type === 'success' ? '#DCFCE7' : '#FEE2E2' }]}>
               <Ionicons 
                name={statusModal.type === 'success' ? "checkmark-circle" : "alert-circle"} 
                size={40} 
                color={statusModal.type === 'success' ? "#10B981" : "#EF4444"} 
              />
            </View>
            <Text style={styles.mTitle}>{statusModal.title}</Text>
            <Text style={styles.mText}>{statusModal.message}</Text>
            <TouchableOpacity 
              style={[styles.mBtn, { backgroundColor: statusModal.type === 'success' ? '#1B263B' : '#EF4444' }]} 
              onPress={statusModal.onClose}
            >
              <Text style={styles.mBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { paddingHorizontal: 30, paddingVertical: 60, flexGrow: 1, justifyContent: 'center' },
  header: { marginBottom: 35 },
  title: { fontSize: 32, fontWeight: '900', color: '#1B263B' },
  subtitle: { fontSize: 16, color: '#415A77', marginTop: 5 },
  form: { marginBottom: 30 },
  label: { fontSize: 12, fontWeight: '800', color: '#1B263B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  roleContainer: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  roleButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E9ECEF', backgroundColor: '#F8F9FA', gap: 8 },
  roleButtonActive: { backgroundColor: '#1B263B', borderColor: '#1B263B' },
  roleText: { fontSize: 14, fontWeight: '700', color: '#1B263B' },
  roleTextActive: { color: '#FFFFFF' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FA', borderRadius: 12, paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#E9ECEF' },
  inputError: { borderColor: '#E63946' },
  errorText: { color: '#E63946', fontSize: 12, marginTop: -15, marginBottom: 15, marginLeft: 5 },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 55, fontSize: 16, color: '#1B263B' },
  button: { backgroundColor: '#1B263B', height: 58, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 15 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footerText: { textAlign: 'center', color: '#415A77', fontSize: 14 },
  link: { color: '#1B263B', fontWeight: '800' },
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)', justifyContent: 'center', alignItems: 'center' },
  modal: { width: width * 0.85, backgroundColor: '#FFF', padding: 30, borderRadius: 32, alignItems: 'center' },
  iconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  mTitle: { fontSize: 22, fontWeight: '800', marginBottom: 10, color: '#0F172A' },
  mText: { textAlign: 'center', color: '#64748B', marginBottom: 25, lineHeight: 22 },
  mBtn: { width: '100%', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  mBtnText: { color: '#FFF', fontWeight: '700' }
});