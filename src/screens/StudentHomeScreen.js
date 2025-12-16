import React, { useState, useCallback, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, StatusBar, 
  ScrollView, TouchableOpacity, Modal, Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AdviceModal from '../components/AdviceModal';
import ConsultRequestModal from '../components/ConsultRequestModal';
import { getProfile, getConsultations } from '../database/database'; 

const { width, height } = Dimensions.get('window');

export default function StudentHomeScreen({ route, navigation }) {
  const userEmail = route.params?.email || "";
  
  const [userData, setUserData] = useState({ name: 'Student', student_id: '0000-0000' });
  const [upcoming, setUpcoming] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0); 
  const [adviceVisible, setAdviceVisible] = useState(false);
  const [consultVisible, setConsultVisible] = useState(false);

  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [selectedInfo, setSelectedInfo] = useState({ title: '', content: [] });

  const handbookContent = [
    { icon: 'shield-checkmark', text: 'Maintain academic integrity during all consultations.' },
    { icon: 'time', text: 'Please arrive at least 5 minutes before your scheduled time.' },
    { icon: 'chatbox', text: 'Professional language is required in all chat communications.' },
    { icon: 'alert-circle', text: 'Cancellations must be made 2 hours in advance.' }
  ];

  const howToUseContent = [
    { icon: 'calendar', text: 'Use the "Request" button to book a slot with a professor.' },
    { icon: 'notifications', text: 'Check the Dashboard for your approved meeting time and location.' },
    { icon: 'chatbubbles', text: 'Message your professor directly via the Chat tab for quick queries.' },
    { icon: 'bulb', text: 'Use "Advice" for system-generated academic tips.' }
  ];

  const openInfo = (type) => {
    if (type === 'handbook') {
      setSelectedInfo({ title: 'App Handbook', content: handbookContent });
    } else {
      setSelectedInfo({ title: 'How to Use', content: howToUseContent });
    }
    setInfoModalVisible(true);
  };

  const getRemainingTime = (schedule) => {
    if (!schedule) return null;
    try {
      const parts = schedule.split(' ');
      const dayPart = parts[0]; 
      const timePart = parts[2]; 
      const ampm = parts[3];     

      let targetDate = new Date();
      if (dayPart === "Tomorrow") {
        targetDate.setDate(targetDate.getDate() + 1);
      } else if (dayPart !== "Today") {
        const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const targetDayIndex = daysOfWeek.indexOf(dayPart);
        const currentDayIndex = targetDate.getDay();
        let daysToAdd = (targetDayIndex + 7 - currentDayIndex) % 7;
        if (daysToAdd === 0) daysToAdd = 7;
        targetDate.setDate(targetDate.getDate() + daysToAdd);
      }

      let [hours, minutes] = timePart.split(':').map(Number);
      if (ampm === "PM" && hours < 12) hours += 12;
      if (ampm === "AM" && hours === 12) hours = 0;
      targetDate.setHours(hours, minutes, 0, 0);

      const now = new Date();
      const diffMs = targetDate - now;
      if (diffMs < 0) return "Started";

      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      if (diffHrs > 24) return `${Math.floor(diffHrs / 24)}d left`;
      if (diffHrs > 0) return `${diffHrs}h ${diffMins}m left`;
      return `${diffMins}m left`;
    } catch (e) {
      return "Scheduled";
    }
  };

  const loadData = useCallback(() => {
    if (userEmail) {
      const profile = getProfile(userEmail);
      if (profile) setUserData(profile);
      const history = getConsultations(userEmail);
      const latestApproved = history.find(item => item.status === 'Approved');
      setUpcoming(latestApproved);
    }
  }, [userEmail]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  useEffect(() => {
    const timer = setInterval(() => {
      setRefreshKey(prev => prev + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <AdviceModal visible={adviceVisible} onClose={() => setAdviceVisible(false)} navigation={navigation} />
      <ConsultRequestModal visible={consultVisible} onClose={() => { setConsultVisible(false); loadData(); }} userEmail={userEmail} />

      <Modal visible={infoModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.infoBox}>
            <View style={styles.infoTitleRow}>
              <Text style={styles.infoTitle}>{selectedInfo.title}</Text>
              <TouchableOpacity onPress={() => setInfoModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#CBD5E1" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedInfo.content.map((item, index) => (
                <View key={index} style={styles.infoRow}>
                  <View style={styles.infoIconBg}>
                    <Ionicons name={item.icon} size={18} color="#4F46E5" />
                  </View>
                  <Text style={styles.infoText}>{item.text}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setInfoModalVisible(false)}>
              <Text style={styles.closeBtnText}>I Understand</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.welcome}>Welcome back,</Text>
          <Text style={styles.title}>{userData.name}!</Text>
        </View>

        <Text style={styles.sectionLabel}>Quick Actions</Text>
        <View style={styles.actionCard}>
          <View style={styles.actionGrid}>
            <ActionBtn icon="calendar" color="#4F46E5" bg="#E0E7FF" label="Request" onPress={() => setConsultVisible(true)} />
            <View style={styles.divider} />
            <ActionBtn icon="bulb" color="#9333EA" bg="#F3E8FF" label="Advice" onPress={() => setAdviceVisible(true)} />
            <View style={styles.divider} />
            <ActionBtn icon="chatbubbles" color="#16A34A" bg="#DCFCE7" label="Chat" onPress={() => navigation.navigate('Chat')} />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Upcoming Consultation</Text>
        {upcoming ? (
          <TouchableOpacity style={styles.cardDark} activeOpacity={0.9} onPress={() => navigation.navigate('Consult')}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitleLight}>Prof. {upcoming.professor}</Text>
              <Text style={styles.cardSubLight}>{upcoming.meeting_time}</Text>
              <View style={styles.timerRow}>
                <Ionicons name="time" size={14} color="#6366F1" />
                <Text style={styles.timerText}>{getRemainingTime(upcoming.meeting_time)}</Text>
              </View>
              <Text style={styles.cardLocLight}>
                <Ionicons name="location" size={12} color="#94A3B8" /> {upcoming.location}
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>CONFIRMED</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No upcoming consultations</Text>
          </View>
        )}

        <Text style={styles.sectionLabel}>Learning Resources</Text>
        <ResourceItem icon="book-outline" title="Consult App Handbook" onPress={() => openInfo('handbook')} />
        <ResourceItem icon="help-circle-outline" title="How to Use the App" onPress={() => openInfo('howto')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const ActionBtn = ({ icon, color, bg, label, onPress }) => (
  <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
    <View style={[styles.iconBox, { backgroundColor: bg }]}><Ionicons name={icon} size={22} color={color} /></View>
    <Text style={styles.actionText}>{label}</Text>
  </TouchableOpacity>
);

const ResourceItem = ({ icon, title, onPress }) => (
  <TouchableOpacity style={styles.resourceItem} onPress={onPress}>
    <View style={styles.resIcon}><Ionicons name={icon} size={20} color="#1B263B" /></View>
    <Text style={styles.resText}>{title}</Text>
    <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF' },
  container: { padding: 24 },
  header: { marginBottom: 35 },
  welcome: { fontSize: 16, color: '#64748B', fontWeight: '500' },
  title: { fontSize: 36, fontWeight: '900', color: '#1B263B', letterSpacing: -1.5 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 15, marginLeft: 4 },
  actionCard: { backgroundColor: '#FFF', borderRadius: 24, paddingVertical: 20, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 30, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  actionGrid: { flexDirection: 'row', alignItems: 'center' },
  actionBtn: { flex: 1, alignItems: 'center' },
  iconBox: { width: 50, height: 50, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionText: { fontSize: 13, fontWeight: '700', color: '#1B263B' },
  divider: { width: 1, height: 30, backgroundColor: '#F1F5F9' },
  cardDark: { backgroundColor: '#1B263B', borderRadius: 24, padding: 24, flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
  cardTitleLight: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  cardSubLight: { color: '#94A3B8', fontSize: 13, marginTop: 4 },
  timerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(99, 102, 241, 0.15)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, alignSelf: 'flex-start', marginTop: 10, gap: 6 },
  timerText: { color: '#818CF8', fontSize: 12, fontWeight: '800' },
  cardLocLight: { color: '#94A3B8', fontSize: 12, marginTop: 12, fontStyle: 'italic' },
  badge: { backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  emptyCard: { padding: 40, borderRadius: 24, backgroundColor: '#F8FAFC', borderStyle: 'dashed', borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center', marginBottom: 30 },
  emptyText: { color: '#94A3B8', fontWeight: '600' },
  resourceItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 16, borderRadius: 20, marginBottom: 12 },
  resIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  resText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1B263B' },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  infoBox: { width: width * 0.85, backgroundColor: '#FFF', borderRadius: 30, padding: 25, maxHeight: height * 0.7 },
  infoTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  infoTitle: { fontSize: 22, fontWeight: '900', color: '#1B263B' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  infoIconBg: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  infoText: { flex: 1, color: '#475569', fontSize: 14, lineHeight: 20, fontWeight: '500' },
  closeBtn: { backgroundColor: '#1B263B', padding: 16, borderRadius: 15, marginTop: 10, alignItems: 'center' },
  closeBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 }
});