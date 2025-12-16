import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Animated, Dimensions, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ADVICE_DATA = {
  Grades: { advice: "Focus on active recall and spaced repetition. Review marking criteria before feedback sessions.", steps: ["Review rubric", "Identify weak topics", "Practice papers"] },
  Instructor: { advice: "Communication is key. Try taking pre-lecture notes and maintain email etiquette.", steps: ["Visit office hours", "Ask specific questions", "Be respectful"] },
  Subject: { advice: "Utilize library resources and join peer study groups. Break the syllabus into weekly goals.", steps: ["Join study groups", "Watch tutorials", "Set targets"] },
  Others: { advice: "Prioritize mental health and use time-blocking for tasks to avoid burnout.", steps: ["Time-blocking", "Prioritize sleep", "Reach out to counselors"] }
};

const CATEGORIES = [
  { id: '1', title: 'Grades', icon: 'trending-down', color: '#EF4444' },
  { id: '2', title: 'Instructor', icon: 'people', color: '#3B82F6' },
  { id: '3', title: 'Subject', icon: 'book', color: '#10B981' },
  { id: '4', title: 'Others', icon: 'ellipsis-horizontal', color: '#6B7280' },
];

export default function AdviceModal({ visible, onClose, navigation }) {
  const [selectedAdvice, setSelectedAdvice] = useState(null);
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 9, tension: 35, delay: 150, useNativeDriver: true })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: height, duration: 200, useNativeDriver: true })
      ]).start();
    }
  }, [visible]);

  const toggleAdvice = (val) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedAdvice(val);
  };

  const resetAndClose = () => {
    setSelectedAdvice(null);
    onClose();
  };

  return (
    <Modal transparent visible={visible} onRequestClose={resetAndClose}>
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={resetAndClose} />
        </Animated.View>

        <Animated.View style={[styles.content, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              {selectedAdvice ? (
                <TouchableOpacity onPress={() => toggleAdvice(null)} style={styles.backBtn}>
                  <Ionicons name="chevron-back" size={16} color="#4F46E5" />
                  <Text style={styles.backBtnText}>Back</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.modalTitle}>How can we help?</Text>
              )}
            </View>
            <TouchableOpacity onPress={resetAndClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {!selectedAdvice ? (
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((item) => (
                <TouchableOpacity key={item.id} style={styles.categoryCard} onPress={() => toggleAdvice(item.title)}>
                  <View style={[styles.iconBox, { backgroundColor: item.color + '15' }]}>
                    <Ionicons name={item.icon} size={24} color={item.color} />
                  </View>
                  <Text style={styles.categoryTitle}>{item.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.detailTitle}>{selectedAdvice}</Text>
              <View style={styles.adviceCard}>
                <Text style={styles.adviceBody}>{ADVICE_DATA[selectedAdvice].advice}</Text>
                <Text style={styles.stepLabel}>Steps:</Text>
                {ADVICE_DATA[selectedAdvice].steps.map((step, i) => (
                  <View key={i} style={styles.stepItem}>
                    <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity style={styles.mentorBtn} onPress={() => { resetAndClose(); navigation.navigate('Chat'); }}>
                <Text style={styles.mentorBtnText}>Ask a Mentor</Text>
                <Ionicons name="chatbubble-ellipses" size={18} color="#FFF" />
              </TouchableOpacity>
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.75)' },
  content: { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 40, minHeight: 450 },
  handle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerLeft: { flex: 1 },
  modalTitle: { fontSize: 22, fontWeight: '900', color: '#1B263B' },
  backBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F7FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, alignSelf: 'flex-start' },
  backBtnText: { color: '#4F46E5', fontSize: 13, fontWeight: '700', marginLeft: 4 },
  closeBtn: { backgroundColor: '#F1F5F9', padding: 8, borderRadius: 12 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  categoryCard: { width: '47%', backgroundColor: '#F8FAFC', padding: 20, borderRadius: 24, marginBottom: 15, alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
  iconBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  categoryTitle: { fontWeight: '700', color: '#1B263B' },
  detailTitle: { fontSize: 28, fontWeight: '900', color: '#1B263B', marginBottom: 15 },
  adviceCard: { backgroundColor: '#F8FAFC', padding: 20, borderRadius: 24, marginBottom: 20 },
  adviceBody: { fontSize: 16, color: '#475569', lineHeight: 24 },
  stepLabel: { fontSize: 12, fontWeight: '800', color: '#94A3B8', marginTop: 20, marginBottom: 12, textTransform: 'uppercase' },
  stepItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  stepText: { marginLeft: 10, fontSize: 15, color: '#1B263B', fontWeight: '600' },
  mentorBtn: { backgroundColor: '#1B263B', padding: 20, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  mentorBtnText: { color: '#FFF', fontWeight: '700' }
});