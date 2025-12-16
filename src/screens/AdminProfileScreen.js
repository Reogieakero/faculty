import React, { useState, useCallback } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, 
  ScrollView, StatusBar, Dimensions, Modal, Pressable 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getUser, getAllUsers } from '../database/database';
import { useFocusEffect } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

export default function AdminProfileScreen({ route, navigation }) {
  const [userData, setUserData] = useState(null);
  const [userCount, setUserCount] = useState(0);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const userEmail = route.params?.email;

  useFocusEffect(
    useCallback(() => {
      if (userEmail) {
        const data = getUser(userEmail);
        const allUsers = getAllUsers();
        setUserData(data);
        setUserCount(allUsers.length);
      }
    }, [userEmail])
  );

  if (!userData) return null;

  return (
    <View style={styles.rootWrapper}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Custom Logout Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showLogoutModal}
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setShowLogoutModal(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <Ionicons name="log-out" size={32} color="#EF4444" />
            </View>
            <Text style={styles.modalTitle}>Terminate Session?</Text>
            <Text style={styles.modalSubtitle}>You are about to log out of the administrative control panel.</Text>
            
            <View style={styles.modalActionRow}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalBtnSecondary]} 
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.modalBtnTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalBtnPrimary]} 
                onPress={() => {
                  setShowLogoutModal(false);
                  navigation.replace('Login');
                }}
              >
                <Text style={styles.modalBtnTextPrimary}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

      <View style={styles.topShape} />

      <SafeAreaView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.profileHeader}>
            <View style={styles.avatarWrapper}>
              
              <View style={styles.adminBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#FFF" />
              </View>
            </View>
            <Text style={styles.userName}>{userData.name}</Text>
            <View style={styles.roleTag}>
              <Text style={styles.roleTagText}>SYSTEM ADMINISTRATOR</Text>
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{userCount}</Text>
              <Text style={styles.statLabel}>Active Users</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>v1.0.4</Text>
              <Text style={styles.statLabel}>System Ver</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeader}>System Controls</Text>
            
            <View style={styles.actionCard}>
              <ActionTile icon="mail-unread-outline" title="Email Primary" subtitle={userData.email} color="#6366f1" />
              <View style={styles.innerDivider} />
              <ActionTile icon="finger-print-outline" title="Security ID" subtitle="Encrypted Session" color="#10b981" />
              <View style={styles.innerDivider} />
              <ActionTile icon="settings-outline" title="Preferences" subtitle="Global UI & Alerts" color="#f59e0b" />
            </View>

            <TouchableOpacity 
              style={styles.dangerZone} 
              onPress={() => setShowLogoutModal(true)}
            >
              <View style={styles.logoutBtn}>
                <Ionicons name="power" size={20} color="#ef4444" />
                <Text style={styles.logoutText}>Terminate Admin Session</Text>
              </View>
            </TouchableOpacity>
            
            <Text style={styles.footerVersion}>Built for Educational Management • 2025</Text>
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const ActionTile = ({ icon, title, subtitle, color }) => (
  <TouchableOpacity style={styles.tile}>
    <View style={[styles.tileIconContainer, { backgroundColor: color + '15' }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <View style={styles.tileTextContainer}>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.tileSubtitle}>{subtitle}</Text>
    </View>
    <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  rootWrapper: { flex: 1, backgroundColor: '#f8fafc' },
  topShape: { 
    position: 'absolute', top: 0, left: 0, right: 0, height: 280, 
    backgroundColor: '#0f172a', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 
  },
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  
  profileHeader: { alignItems: 'center', marginTop: 30, marginBottom: 20 },
  avatarWrapper: { position: 'relative' },
  avatarCircle: { 
    width: 110, height: 110, borderRadius: 55, backgroundColor: '#ef4444',
    justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.2)' 
  },
  avatarLetter: { fontSize: 48, fontWeight: 'bold', color: '#FFF' },
  adminBadge: {
    position: 'absolute', bottom: 5, right: 5, backgroundColor: '#6366f1',
    width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#0f172a'
  },
  userName: { fontSize: 24, fontWeight: '800', color: '#FFF', marginTop: 15 },
  roleTag: { 
    backgroundColor: 'rgba(99, 102, 241, 0.2)', paddingHorizontal: 12, paddingVertical: 4, 
    borderRadius: 20, marginTop: 8, borderWidth: 1, borderColor: 'rgba(99, 102, 241, 0.3)' 
  },
  roleTagText: { color: '#818cf8', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },

  statsContainer: {
    flexDirection: 'row', backgroundColor: '#FFF', marginHorizontal: 25, 
    borderRadius: 24, paddingVertical: 20, marginTop: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  statLabel: { fontSize: 12, color: '#64748b', marginTop: 4 },
  statDivider: { width: 1, backgroundColor: '#f1f5f9' },

  section: { marginTop: 30, paddingHorizontal: 25 },
  sectionHeader: { fontSize: 13, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15 },
  
  actionCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 8, elevation: 2 },
  tile: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  tileIconContainer: { width: 45, height: 45, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  tileTextContainer: { flex: 1, marginLeft: 15 },
  tileTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  tileSubtitle: { fontSize: 13, color: '#64748b', marginTop: 2 },
  innerDivider: { height: 1, backgroundColor: '#f1f5f9', marginHorizontal: 15 },

  dangerZone: { marginTop: 25 },
  logoutBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    backgroundColor: '#fff', padding: 16, borderRadius: 20, 
    borderWidth: 1.5, borderColor: '#fee2e2' 
  },
  logoutText: { color: '#ef4444', fontWeight: '700', marginLeft: 10, fontSize: 15 },
  footerVersion: { textAlign: 'center', color: '#cbd5e1', fontSize: 11, marginTop: 30, fontWeight: '500' },

  // Modal Styles
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.85)',
    justifyContent: 'center', alignItems: 'center'
  },
  modalContent: {
    width: width * 0.85, backgroundColor: '#FFF', borderRadius: 32,
    padding: 30, alignItems: 'center', shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 30, elevation: 20
  },
  modalIconContainer: {
    width: 70, height: 70, borderRadius: 35, backgroundColor: '#FEF2F2',
    justifyContent: 'center', alignItems: 'center', marginBottom: 20
  },
  modalTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  modalSubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20, marginBottom: 30 },
  modalActionRow: { flexDirection: 'row', width: '100%' },
  modalBtn: { flex: 1, height: 55, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  modalBtnSecondary: { marginRight: 12, backgroundColor: '#F1F5F9' },
  modalBtnPrimary: { backgroundColor: '#EF4444' },
  modalBtnTextSecondary: { color: '#64748B', fontWeight: '700', fontSize: 16 },
  modalBtnTextPrimary: { color: '#FFF', fontWeight: '700', fontSize: 16 }
});