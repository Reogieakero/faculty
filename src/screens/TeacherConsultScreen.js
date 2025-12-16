import React, { useState, useCallback } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  TouchableOpacity, RefreshControl, Modal, Linking, 
  TextInput 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { 
  getConsultationsForProfessor, 
  updateConsultationStatus, 
  getProfile, 
  approveConsultation, 
  deleteConsultation 
} from '../database/database';

export default function TeacherConsultScreen({ route }) {
  const userEmail = route.params?.email || "";
  const [requests, setRequests] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [profName, setProfName] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(""); 
  const [pendingId, setPendingId] = useState(null);
  const [showError, setShowError] = useState(false);

  const [selectedDay, setSelectedDay] = useState("Tomorrow");
  const [selectedTime, setSelectedTime] = useState("09:00 AM");
  const [selectedLoc, setSelectedLoc] = useState("Office 101");
  const [zoomLinkInput, setZoomLinkInput] = useState(""); 

  const days = ["Today", "Tomorrow", "Monday", "Wednesday", "Friday"];
  const times = ["09:00 AM", "10:30 AM", "01:00 PM", "02:30 PM", "04:00 PM"];
  const locations = ["Office 101", "Faculty Hall", "Library", "Zoom Meeting"];

  const loadData = useCallback(() => {
    setRefreshing(true);
    const profile = getProfile(userEmail);
    if (profile) {
      setProfName(profile.name);
      const data = getConsultationsForProfessor(profile.name);
      setRequests([...data]);
    }
    setRefreshing(false);
  }, [userEmail]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const openEditModal = (item) => {
    setPendingId(item.id);
    setModalType(item.status === 'Approved' ? 'Update' : 'Approve');
    
    if (item.status === 'Approved') {
        const [day, time] = item.meeting_time.split(' @ ');
        setSelectedDay(day || "Tomorrow");
        setSelectedTime(time || "09:00 AM");
        if (item.location.startsWith("Zoom: ")) {
            setSelectedLoc("Zoom Meeting");
            setZoomLinkInput(item.location.replace("Zoom: ", ""));
        } else {
            setSelectedLoc(item.location);
        }
    }
    setModalVisible(true);
  };

  const handleConfirm = () => {
    if (!pendingId) return;

    if (modalType === 'Approve' || modalType === 'Update') {
      if (selectedLoc === "Zoom Meeting" && !zoomLinkInput.trim()) {
        setShowError(true);
        return;
      }

      const scheduleString = `${selectedDay} @ ${selectedTime}`;
      const finalLocation = selectedLoc === "Zoom Meeting" ? `Zoom: ${zoomLinkInput.trim()}` : selectedLoc;

      setRequests(prev => prev.map(item => 
        item.id === pendingId 
        ? { ...item, status: 'Approved', meeting_time: scheduleString, location: finalLocation } 
        : item
      ));

      approveConsultation(pendingId, scheduleString, finalLocation);
    } 
    else if (modalType === 'Decline') {
      setRequests(prev => prev.map(item => 
        item.id === pendingId ? { ...item, status: 'Declined' } : item
      ));
      updateConsultationStatus(pendingId, 'Declined');
    } 
    else if (modalType === 'Delete') {
      setRequests(prev => prev.filter(item => item.id !== pendingId));
      deleteConsultation(pendingId);
    }

    setModalVisible(false);
    setShowError(false);
    setZoomLinkInput("");
    setTimeout(() => { loadData(); }, 300);
  };

  const openLink = (text) => {
    const url = text.split(' ').find(word => word.startsWith('http'));
    if (url) Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Student Requests</Text>
        <Text style={styles.headerSub}>Prof. {profName}</Text>
      </View>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalType === 'Decline' || modalType === 'Delete' ? 'Confirm' : 'Schedule'}</Text>
              <TouchableOpacity onPress={() => {setModalVisible(false); setShowError(false);}}>
                <Ionicons name="close-circle" size={28} color="#CBD5E1" />
              </TouchableOpacity>
            </View>

            {(modalType === 'Approve' || modalType === 'Update') ? (
              <View>
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Day</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {days.map(d => (
                      <TouchableOpacity key={d} style={[styles.chip, selectedDay === d && styles.chipActive]} onPress={() => setSelectedDay(d)}>
                        <Text style={[styles.chipText, selectedDay === d && styles.chipTextActive]}>{d}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Time</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {times.map(t => (
                      <TouchableOpacity key={t} style={[styles.chip, selectedTime === t && styles.chipActive]} onPress={() => setSelectedTime(t)}>
                        <Text style={[styles.chipText, selectedTime === t && styles.chipTextActive]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Location</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {locations.map(l => (
                      <TouchableOpacity key={l} style={[styles.chip, selectedLoc === l && styles.chipActive]} onPress={() => setSelectedLoc(l)}>
                        <Text style={[styles.chipText, selectedLoc === l && styles.chipTextActive]}>{l}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                {selectedLoc === "Zoom Meeting" && (
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Paste Zoom URL:</Text>
                    <TextInput style={[styles.zoomInput, showError && {borderColor: '#EF4444'}]} placeholder="https://zoom.us/..." value={zoomLinkInput} onChangeText={(t) => {setZoomLinkInput(t); setShowError(false);}} autoCapitalize="none" />
                    {showError && <Text style={styles.errorText}>Zoom link is required</Text>}
                  </View>
                )}
              </View>
            ) : <Text style={styles.confirmMsg}>Are you sure you want to {modalType.toLowerCase()} this?</Text>}

            <TouchableOpacity style={[styles.mainBtn, {backgroundColor: (modalType === 'Approve' || modalType === 'Update') ? '#1E293B' : '#EF4444'}]} onPress={handleConfirm}>
              <Text style={styles.mainBtnText}>{modalType}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} />}>
        {requests.map(item => {
          const isZoom = item.location?.includes("http");
          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.email}>{item.student_email}</Text>
                <View style={[styles.badge, item.status === 'Approved' ? styles.bgApp : (item.status === 'Declined' ? styles.bgDec : styles.bgPen)]}>
                  <Text style={[styles.badgeTxt, item.status === 'Approved' ? styles.txApp : (item.status === 'Declined' ? styles.txDec : styles.txPen)]}>{item.status}</Text>
                </View>
              </View>

              <Text style={styles.reason}>"{item.reason}"</Text>

              {item.status === 'Approved' && (
                <View style={styles.approvedContainer}>
                    <TouchableOpacity style={[styles.infoBox, isZoom && styles.infoBoxZoom]} onPress={() => isZoom && openLink(item.location)}>
                        <View style={styles.infoRow}>
                            <Ionicons name="calendar-outline" size={16} color={isZoom ? "#6366F1" : "#64748B"} />
                            <Text style={styles.infoText}>{item.meeting_time}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Ionicons name={isZoom ? "videocam" : "location-outline"} size={16} color={isZoom ? "#6366F1" : "#64748B"} />
                            <Text style={[styles.infoText, isZoom && styles.linkText]}>{item.location}</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
                        <Ionicons name="create-outline" size={20} color="#6366F1" />
                        <Text style={styles.editText}>Edit Schedule</Text>
                    </TouchableOpacity>
                </View>
              )}

              {item.status === 'Pending' && (
                <View style={styles.row}>
                  <TouchableOpacity style={styles.btnApp} onPress={() => openEditModal(item)}><Text style={styles.btnLabel}>Approve</Text></TouchableOpacity>
                  <TouchableOpacity style={styles.btnDec} onPress={() => { setModalType('Decline'); setPendingId(item.id); setModalVisible(true); }}><Text style={styles.btnLabel}>Decline</Text></TouchableOpacity>
                </View>
              )}
              
              {item.status === 'Declined' && (
                <TouchableOpacity style={styles.btnDel} onPress={() => { setModalType('Delete'); setPendingId(item.id); setModalVisible(true); }}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" /><Text style={styles.delTxt}>Remove Record</Text>
                </TouchableOpacity>
              )}
            </View>
          )
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 25, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#1E293B' },
  headerSub: { color: '#6366F1', fontWeight: '700' },
  container: { padding: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, marginBottom: 16, elevation: 2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  email: { fontWeight: '700', color: '#1E293B', fontSize: 14 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeTxt: { fontSize: 10, fontWeight: '900' },
  bgPen: { backgroundColor: '#FFF7ED' }, txPen: { color: '#C2410C' },
  bgApp: { backgroundColor: '#ECFDF5' }, txApp: { color: '#059669' },
  bgDec: { backgroundColor: '#FEF2F2' }, txDec: { color: '#EF4444' },
  reason: { color: '#64748B', fontStyle: 'italic', marginVertical: 12 },
  approvedContainer: { gap: 10 },
  infoBox: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, gap: 5 },
  infoBoxZoom: { backgroundColor: '#EEF2FF', borderWidth: 1, borderColor: '#C3DAFE' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { fontSize: 13, color: '#475569', fontWeight: '600' },
  linkText: { color: '#6366F1', textDecorationLine: 'underline' },
  editBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, padding: 8, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  editText: { color: '#6366F1', fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  btnApp: { flex: 1, backgroundColor: '#1E293B', padding: 14, borderRadius: 14, alignItems: 'center' },
  btnDec: { flex: 1, backgroundColor: '#EF4444', padding: 14, borderRadius: 14, alignItems: 'center' },
  btnLabel: { color: '#FFF', fontWeight: '700' },
  btnDel: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 15 },
  delTxt: { color: '#EF4444', fontWeight: '700', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 25, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '900' },
  section: { marginBottom: 15 },
  sectionLabel: { fontSize: 12, fontWeight: '800', color: '#94A3B8', marginBottom: 5 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F1F5F9', marginRight: 8 },
  chipActive: { backgroundColor: '#6366F1' },
  chipText: { color: '#64748B', fontWeight: '700' },
  chipTextActive: { color: '#FFF' },
  inputContainer: { marginTop: 10 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 5 },
  zoomInput: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#C3DAFE', borderRadius: 12, padding: 12 },
  errorText: { color: '#EF4444', fontSize: 11, marginTop: 4, fontWeight: '600' },
  mainBtn: { padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 20 },
  mainBtnText: { color: '#FFF', fontWeight: '800' },
  confirmMsg: { textAlign: 'center', marginVertical: 20, color: '#64748B', fontSize: 16 }
});