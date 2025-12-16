import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Alert, Animated, Dimensions, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { saveConsultation, getTeachers } from '../database/database';

const { height } = Dimensions.get('window');

export default function ConsultRequestModal({ visible, onClose, userEmail }) {
  const [professor, setProfessor] = useState('');
  const [reason, setReason] = useState('');
  const [teachers, setTeachers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Load teachers from database when modal opens
      const data = getTeachers();
      setTeachers(data);
      
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 9, tension: 35, useNativeDriver: true })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: height, duration: 200, useNativeDriver: true })
      ]).start();
      setShowDropdown(false);
    }
  }, [visible]);

  const handleSelectTeacher = (name) => {
    setProfessor(name);
    setShowDropdown(false);
  };

  const handleSubmit = () => {
    if (!professor) {
      Alert.alert("Missing Info", "Please select a professor.");
      return;
    }
    if (!reason.trim()) {
      Alert.alert("Missing Info", "Please provide a reason for the consultation.");
      return;
    }

    // Call the database function
    const success = saveConsultation(userEmail, professor, reason);

    if (success) {
      Alert.alert("Success", "Request submitted to SQLite database!", [
        { 
          text: "Done", 
          onPress: () => {
            setProfessor('');
            setReason('');
            onClose();
          } 
        }
      ]);
    } else {
      Alert.alert("Error", "Failed to save request. Check console for details.");
    }
  };

  return (
    <Modal transparent visible={visible} onRequestClose={onClose} animationType="none">
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>
        
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <Animated.View style={[styles.content, { transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.handle} />
            
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>New Request</Text>
                <Text style={styles.subtitle}>Select a faculty member to consult</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Professor Selection */}
            <View style={[styles.inputGroup, { zIndex: 50 }]}>
              <Text style={styles.label}>Choose Professor</Text>
              <TouchableOpacity 
                style={[styles.input, styles.dropdownTrigger, showDropdown && styles.activeTrigger]} 
                onPress={() => setShowDropdown(!showDropdown)}
                activeOpacity={0.7}
              >
                <View style={styles.row}>
                   <Ionicons name="person-outline" size={18} color="#64748B" style={{marginRight: 10}} />
                   <Text style={{ color: professor ? '#1B263B' : '#94A3B8', fontSize: 16, fontWeight: '500' }}>
                    {professor || "Select Teacher"}
                  </Text>
                </View>
                <Ionicons name={showDropdown ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
              </TouchableOpacity>

              {showDropdown && (
                <View style={styles.floatingMenu}>
                  <ScrollView nestedScrollEnabled={true} style={{ maxHeight: 200 }}>
                    {teachers.length > 0 ? (
                      teachers.map((t, index) => (
                        <TouchableOpacity 
                          key={index} 
                          style={styles.dropdownItem} 
                          onPress={() => handleSelectTeacher(t.name)}
                        >
                          <Text style={styles.dropdownItemText}>{t.name}</Text>
                          {professor === t.name && <Ionicons name="checkmark-circle" size={18} color="#10B981" />}
                        </TouchableOpacity>
                      ))
                    ) : (
                      <View style={styles.dropdownItem}>
                        <Text style={styles.dropdownItemText}>No teachers found</Text>
                      </View>
                    )}
                  </ScrollView>
                </View>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Reason for consultation</Text>
              <TextInput 
                style={[styles.input, styles.textArea]} 
                placeholder="What would you like to discuss?" 
                placeholderTextColor="#94A3B8"
                multiline 
                value={reason} 
                onChangeText={setReason} 
              />
            </View>

            <TouchableOpacity style={styles.submitBtn} activeOpacity={0.9} onPress={handleSubmit}>
              <Text style={styles.submitBtnText}>Send Consultation Request</Text>
              <Ionicons name="paper-plane" size={18} color="#FFF" />
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.6)' },
  content: { 
    backgroundColor: '#FFF', 
    borderTopLeftRadius: 32, 
    borderTopRightRadius: 32, 
    padding: 24, 
    paddingBottom: 40,
  },
  handle: { width: 36, height: 5, backgroundColor: '#E2E8F0', borderRadius: 10, alignSelf: 'center', marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 14, color: '#64748B', marginTop: 2 },
  closeBtn: { backgroundColor: '#F8FAFC', padding: 8, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: '#475569', marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 16, padding: 16, fontSize: 16, color: '#1B263B' },
  activeTrigger: { borderColor: '#1B263B', backgroundColor: '#FFF' },
  dropdownTrigger: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  floatingMenu: { 
    position: 'absolute', top: 85, left: 0, right: 0, backgroundColor: '#FFF', borderRadius: 16, 
    zIndex: 1000, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.15, shadowRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden' 
  },
  dropdownItem: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  dropdownItemText: { fontSize: 16, color: '#334155', fontWeight: '500' },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  submitBtn: { 
    backgroundColor: '#1B263B', padding: 18, borderRadius: 16, flexDirection: 'row', 
    justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 8,
    shadowColor: '#1B263B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  submitBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 }
});