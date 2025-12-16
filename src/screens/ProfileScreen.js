import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  Modal, 
  ScrollView, 
  Image, 
  LayoutAnimation, 
  Platform, 
  UIManager,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getProfile, updateProfile } from '../database/database';

const { width } = Dimensions.get('window');

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function ProfileScreen({ navigation, route }) {
  const userEmail = route.params?.email || "";
  
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [role, setRole] = useState(''); 
  const [image, setImage] = useState(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const [statusModal, setStatusModal] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'success'
  });

  useEffect(() => {
    loadProfileData();
  }, [userEmail]);

  const loadProfileData = () => {
    if (userEmail) {
      const data = getProfile(userEmail);
      if (data) {
        const userRole = data.role || 'Student';
        setRole(userRole);
        const defaultName = userRole === 'Teacher' ? 'Teacher User' : 'Student User';
        setName(data.name && data.name.trim() !== '' ? data.name : defaultName);
        setIdNumber(data.student_id || '0000-0000');
        setImage(data.profile_image || null);
      }
    }
  };

  const showStatus = (title, message, type = 'success') => {
    setStatusModal({ visible: true, title, message, type });
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showStatus("Permission Denied", "We need gallery access to change your photo.", "error");
      return;
    }
    
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    const success = updateProfile(userEmail, name, idNumber, image);
    if (success) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setIsEditing(false);
      showStatus("Success", "Your profile has been updated successfully.", "success");
    } else {
      showStatus("Error", "Could not save changes to the database.", "error");
    }
  };

  const idLabel = role === 'Teacher' ? 'Teacher ID' : 'Student ID';
  const roleColor = role === 'Teacher' ? '#1B263B' : '#3B82F6';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
            <View style={styles.circle}>
              {image ? (
                <Image source={{ uri: image }} style={styles.preview} />
              ) : (
                <Ionicons name="person" size={50} color="#FFF" />
              )}
            </View>
            <View style={styles.badge}>
              <Ionicons name="camera" size={14} color="#FFF" />
            </View>
          </TouchableOpacity>

          {isEditing ? (
            <View style={styles.form}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput 
                style={styles.input} 
                value={name} 
                onChangeText={setName} 
                placeholder="Enter Name"
              />
              
              <Text style={styles.label}>{idLabel}</Text>
              <TextInput 
                style={styles.input} 
                value={idNumber} 
                onChangeText={setIdNumber} 
                placeholder="0000-0000"
              />
              
              <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
                <Text style={styles.btnText}>Save Changes</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.btnSave, { backgroundColor: '#F1F5F9', marginTop: 10 }]} 
                onPress={() => setIsEditing(false)}
              >
                <Text style={[styles.btnText, { color: '#64748B' }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.nameText}>{name}</Text>
              <Text style={styles.idText}>{idLabel}: {idNumber}</Text>
              <View style={[styles.roleTag, { backgroundColor: roleColor }]}>
                <Text style={styles.roleTagText}>{role}</Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.menu}>
          <TouchableOpacity style={styles.menuItem} onPress={() => setIsEditing(true)}>
            <Ionicons name="create-outline" size={20} color="#1B263B" />
            <Text style={styles.menuText}>Edit Profile Info</Text>
            <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setShowPrivacy(true)}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#1B263B" />
            <Text style={styles.menuText}>Privacy & Security</Text>
            <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.logout} 
            onPress={() => navigation.replace('Login')}
          >
            <Ionicons name="log-out-outline" size={20} color="#E63946" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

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
              style={styles.mBtn} 
              onPress={() => setStatusModal({ ...statusModal, visible: false })}
            >
              <Text style={styles.btnText}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showPrivacy} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={[styles.iconCircle, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="shield-checkmark" size={40} color="#3B82F6" />
            </View>
            <Text style={styles.mTitle}>Privacy Policy</Text>
            <Text style={styles.mText}>
              Your profile data (Name, ID, and Photo) is stored locally on this device's SQLite database.
            </Text>
            <TouchableOpacity style={styles.mBtn} onPress={() => setShowPrivacy(false)}>
              <Text style={styles.btnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF' },
  header: { alignItems: 'center', padding: 40, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  imageContainer: { position: 'relative' },
  circle: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#1B263B', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  preview: { width: '100%', height: '100%' },
  badge: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#3B82F6', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
  nameText: { fontSize: 24, fontWeight: '900', color: '#1B263B', marginTop: 15 },
  idText: { fontSize: 14, color: '#64748B', marginTop: 5 },
  roleTag: { marginTop: 12, paddingHorizontal: 15, paddingVertical: 5, borderRadius: 20 },
  roleTagText: { color: '#FFF', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  form: { width: '100%', marginTop: 20 },
  label: { fontSize: 11, fontWeight: '800', color: '#94A3B8', marginBottom: 5, textTransform: 'uppercase' },
  input: { backgroundColor: '#F8FAFC', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 15, color: '#1B263B' },
  btnSave: { backgroundColor: '#1B263B', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 5 },
  btnText: { color: '#FFF', fontWeight: '700' },
  menu: { padding: 25 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#F8F9FA' },
  menuText: { flex: 1, marginLeft: 15, fontSize: 16, fontWeight: '600', color: '#334155' },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 40, padding: 18, backgroundColor: '#FFF1F2', borderRadius: 16 },
  logoutText: { marginLeft: 10, color: '#E63946', fontWeight: '800' },
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)', justifyContent: 'center', alignItems: 'center' },
  modal: { width: width * 0.85, backgroundColor: '#FFF', padding: 30, borderRadius: 32, alignItems: 'center' },
  iconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  mTitle: { fontSize: 20, fontWeight: '800', marginBottom: 10, color: '#0F172A' },
  mText: { textAlign: 'center', color: '#64748B', marginBottom: 25, lineHeight: 22, fontSize: 14 },
  mBtn: { backgroundColor: '#1B263B', width: '100%', paddingVertical: 15, borderRadius: 16, alignItems: 'center' }
});