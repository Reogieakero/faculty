import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  Linking, 
  RefreshControl, 
  Modal 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getConsultations, deleteConsultation } from '../database/database';

// --- CUSTOM MODAL COMPONENT (Internal) ---
const CancelModal = ({ visible, onClose, onConfirm }) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={modalStyles.overlay}>
      <View style={modalStyles.modalContainer}>
        <View style={modalStyles.iconCircle}>
          <Ionicons name="trash-outline" size={30} color="#EF4444" />
        </View>
        <Text style={modalStyles.title}>Cancel Request?</Text>
        <Text style={modalStyles.message}>
          Are you sure you want to remove this consultation? This action cannot be undone.
        </Text>
        <View style={modalStyles.buttonRow}>
          <TouchableOpacity style={modalStyles.secondaryBtn} onPress={onClose}>
            <Text style={modalStyles.secondaryBtnText}>Keep it</Text>
          </TouchableOpacity>
          <TouchableOpacity style={modalStyles.primaryBtn} onPress={onConfirm}>
            <Text style={modalStyles.primaryBtnText}>Yes, Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

// --- MAIN SCREEN COMPONENT ---
export default function ConsultScreen({ route }) {
  const userEmail = route.params?.email || "";
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  
  // States for custom modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const loadHistory = useCallback(() => {
    setRefreshing(true);
    const consults = getConsultations(userEmail);
    setHistory(consults);
    setRefreshing(false);
  }, [userEmail]);

  useFocusEffect(useCallback(() => { loadHistory(); }, [loadHistory]));

  const openCancelModal = (id) => {
    setSelectedId(id);
    setModalVisible(true);
  };

  const confirmCancel = () => {
    if (selectedId) {
      const success = deleteConsultation(selectedId);
      if (success) {
        setModalVisible(false);
        loadHistory();
      }
    }
  };

  const handleOpenLink = (text) => {
    if (!text) return;
    const url = text.split(' ').find(word => word.startsWith('http'));
    if (url) Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <CancelModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)} 
        onConfirm={confirmCancel} 
      />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Consultations</Text>
        <Text style={styles.headerSub}>Track and manage your appointments</Text>
      </View>
      
      <ScrollView 
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadHistory} />}
      >
        {history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={60} color="#E2E8F0" />
            <Text style={styles.emptyText}>No requests found.</Text>
          </View>
        ) : (
          history.map((item) => {
            const isApproved = item.status === 'Approved';
            const isZoom = item.location?.toLowerCase().includes('http');

            return (
              <View key={item.id} style={[styles.historyCard, isApproved && styles.cardApproved]}>
                <View style={styles.historyHeader}>
                  <View style={styles.profContainer}>
                    <View style={styles.smallAvatar}>
                      <Ionicons name="person" size={16} color="#4F46E5" />
                    </View>
                    <Text style={styles.historyProf}>{item.professor}</Text>
                  </View>
                  <View style={[
                    styles.statusBadge, 
                    { backgroundColor: item.status === 'Pending' ? '#FEF3C7' : (item.status === 'Declined' ? '#FEE2E2' : '#D1FAE5') }
                  ]}>
                    <Text style={[styles.statusText, { color: item.status === 'Pending' ? '#92400E' : (item.status === 'Declined' ? '#991B1B' : '#065F46') }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.divider} />
                <Text style={styles.reasonLabel}>Reason:</Text>
                <Text style={styles.historyReason}>"{item.reason}"</Text>

                {isApproved && (
                  <View style={[styles.schedBox, isZoom && styles.zoomBox]}>
                    <View style={styles.schedRow}>
                      <Ionicons name="time" size={16} color={isZoom ? "#4F46E5" : "#475569"} />
                      <Text style={styles.schedText}>{item.meeting_time}</Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.schedRow} 
                      onPress={() => handleOpenLink(item.location)}
                      disabled={!isZoom}
                    >
                      <Ionicons name={isZoom ? "videocam" : "location"} size={16} color={isZoom ? "#4F46E5" : "#475569"} />
                      <Text style={[styles.schedText, isZoom && styles.linkText]}>{item.location}</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                <View style={styles.footer}>
                  <Text style={styles.historyDate}>
                    Requested: {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                  
                  <TouchableOpacity style={styles.cancelBtn} onPress={() => openCancelModal(item.id)}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// --- STYLES ---
const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContainer: { backgroundColor: '#FFF', borderRadius: 28, padding: 25, width: '100%', maxWidth: 340, alignItems: 'center', elevation: 5 },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '900', color: '#1E293B', marginBottom: 10 },
  message: { fontSize: 15, color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 25 },
  buttonRow: { flexDirection: 'row', gap: 12, width: '100%' },
  secondaryBtn: { flex: 1, paddingVertical: 15, borderRadius: 14, backgroundColor: '#F1F5F9', alignItems: 'center' },
  secondaryBtnText: { color: '#64748B', fontWeight: '700', fontSize: 14 },
  primaryBtn: { flex: 1, paddingVertical: 15, borderRadius: 14, backgroundColor: '#EF4444', alignItems: 'center' },
  primaryBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { padding: 25, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#1E293B' },
  headerSub: { fontSize: 14, color: '#64748B', marginTop: 5 },
  container: { padding: 20 },
  historyCard: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 20, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
  cardApproved: { borderColor: '#10B981', backgroundColor: '#FFFFFF', borderLeftWidth: 1 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  profContainer: { flexDirection: 'row', alignItems: 'center' },
  smallAvatar: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  historyProf: { fontWeight: '700', color: '#1E293B', fontSize: 16 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12 },
  reasonLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', marginBottom: 4, textTransform: 'uppercase' },
  historyReason: { fontSize: 14, color: '#475569', fontStyle: 'italic' },
  schedBox: { marginTop: 15, padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9', gap: 8 },
  zoomBox: { backgroundColor: '#EEF2FF', borderLeftWidth: 4, borderLeftColor: '#4F46E5' },
  schedRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  schedText: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
  linkText: { color: '#4F46E5', textDecorationLine: 'underline' },
  footer: { marginTop: 15, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyDate: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },
  cancelBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 5 },
  cancelBtnText: { color: '#EF4444', fontSize: 12, fontWeight: '700' },
  emptyContainer: { padding: 80, alignItems: 'center' },
  emptyText: { color: '#94A3B8', fontSize: 14, marginTop: 15, textAlign: 'center' }
});