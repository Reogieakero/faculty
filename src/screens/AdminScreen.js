import React, { useState, useCallback } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, FlatList, 
  TouchableOpacity, Modal, StatusBar, Dimensions, Image 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getAllUsers, deleteUser } from '../database/database';
import { useFocusEffect } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

export default function AdminScreen() {
  const [users, setUsers] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All'); 
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [])
  );

  const loadUsers = () => {
    const allUsers = getAllUsers();
    setUsers(allUsers);
  };

  const openProfile = (user) => {
    setSelectedUser(user);
    setProfileModalVisible(true);
  };

  const confirmDelete = (user) => {
    setSelectedUser(user);
    setDeleteModalVisible(true);
  };

  const executeDelete = () => {
    if (selectedUser && deleteUser(selectedUser.email)) {
      setDeleteModalVisible(false);
      loadUsers();
    }
  };

  const filteredUsers = users.filter(user => {
    if (activeFilter === 'All') return true;
    return user.role === activeFilter;
  });

  const FilterButton = ({ title }) => (
    <TouchableOpacity 
      activeOpacity={0.7}
      style={[styles.filterBtn, activeFilter === title && styles.filterBtnActive]}
      onPress={() => setActiveFilter(title)}
    >
      <Text style={[styles.filterBtnText, activeFilter === title && styles.filterBtnTextActive]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const renderUser = ({ item }) => (
    <TouchableOpacity style={styles.userCard} onPress={() => openProfile(item)}>
      <View style={[styles.avatarBox, { backgroundColor: item.role === 'Teacher' ? '#6366F1' : '#10B981' }]}>
        {item.profile_image ? (
          <Image source={{ uri: item.profile_image }} style={styles.avatarImg} />
        ) : (
          <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
        )}
      </View>
      
      <View style={styles.userInfo}>
        <View style={styles.roleRow}>
          <Text style={[styles.roleLabel, { color: item.role === 'Teacher' ? '#6366F1' : '#10B981' }]}>
            {item.role.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
      </View>

      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => confirmDelete(item)}
      >
        <Ionicons name="trash-bin-outline" size={18} color="#EF4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.rootWrapper}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <Modal visible={profileModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.profileModalContent}>
            <TouchableOpacity style={styles.closeModal} onPress={() => setProfileModalVisible(false)}>
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
            
            <View style={[styles.largeAvatar, { backgroundColor: selectedUser?.role === 'Teacher' ? '#6366F1' : '#10B981' }]}>
              {selectedUser?.profile_image ? (
                <Image source={{ uri: selectedUser.profile_image }} style={styles.largeAvatarImg} />
              ) : (
                <Text style={styles.largeAvatarText}>{selectedUser?.name.charAt(0)}</Text>
              )}
            </View>

            <Text style={styles.modalUserName}>{selectedUser?.name}</Text>
            <Text style={styles.modalUserRole}>{selectedUser?.role}</Text>

            <View style={styles.detailCard}>
              <DetailRow icon="mail-outline" label="Email Address" value={selectedUser?.email} />
              {selectedUser?.role === 'Student' && (
                <DetailRow icon="card-outline" label="Student ID" value={selectedUser?.student_id} />
              )}
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModalContent}>
            <View style={styles.warningIcon}>
              <Ionicons name="alert-circle" size={40} color="#EF4444" />
            </View>
            <Text style={styles.modalTitle}>Remove User?</Text>
            <Text style={styles.modalSubtitle}>Permanently delete {selectedUser?.email}?</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={executeDelete}>
                <Text style={styles.confirmBtnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Registry</Text>
            <Text style={styles.headerSubtitle}>Manage users and access</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filteredUsers.length}</Text>
          </View>
        </View>

        <View style={styles.filterContainer}>
          <FilterButton title="All" />
          <FilterButton title="Teacher" />
          <FilterButton title="Student" />
        </View>

        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.email}
          renderItem={renderUser}
          contentContainerStyle={styles.listContainer}
        />
      </SafeAreaView>
    </View>
  );
}

const DetailRow = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <Ionicons name={icon} size={20} color="#64748B" />
    <View style={{ marginLeft: 15 }}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  rootWrapper: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 20, backgroundColor: '#FFFFFF' },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  headerSubtitle: { fontSize: 13, color: '#94A3B8' },
  countBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  countText: { fontWeight: '700', color: '#475569' },
  filterContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  filterBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 12, marginRight: 10, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' },
  filterBtnActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  filterBtnText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  filterBtnTextActive: { color: '#FFFFFF' },
  listContainer: { padding: 20 },
  userCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 15, marginBottom: 15, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  avatarBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  userInfo: { flex: 1, marginLeft: 15 },
  roleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  roleLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  userName: { fontSize: 17, fontWeight: '700', color: '#1E293B' },
  userEmail: { fontSize: 13, color: '#64748B' },
  deleteButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)', justifyContent: 'center', alignItems: 'center' },
  profileModalContent: { width: width * 0.9, backgroundColor: '#FFF', borderRadius: 32, padding: 25, alignItems: 'center' },
  closeModal: { alignSelf: 'flex-end' },
  largeAvatar: { width: 100, height: 100, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 15, overflow: 'hidden' },
  largeAvatarImg: { width: '100%', height: '100%' },
  largeAvatarText: { fontSize: 40, color: '#FFF', fontWeight: '800' },
  modalUserName: { fontSize: 24, fontWeight: '800', color: '#0F172A' },
  modalUserRole: { fontSize: 14, color: '#6366F1', fontWeight: '700', marginBottom: 20 },
  detailCard: { width: '100%', backgroundColor: '#F8FAFC', borderRadius: 20, padding: 20 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  detailLabel: { fontSize: 12, color: '#94A3B8' },
  detailValue: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  deleteModalContent: { width: width * 0.85, backgroundColor: '#FFF', borderRadius: 28, padding: 25, alignItems: 'center' },
  warningIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 10 },
  modalSubtitle: { textAlign: 'center', color: '#64748B', marginBottom: 20 },
  modalActions: { flexDirection: 'row' },
  cancelBtn: { flex: 1, height: 50, backgroundColor: '#F1F5F9', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  confirmBtn: { flex: 1, height: 50, backgroundColor: '#EF4444', borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  cancelBtnText: { color: '#64748B', fontWeight: '700' },
  confirmBtnText: { color: '#FFF', fontWeight: '700' }
});