import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, TextInput, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getChattingStudents, getMessagesBetween, sendMessage } from '../database/database';

export default function TeacherChatScreen({ route }) {
  const myEmail = route.params?.email;
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef();

  useEffect(() => { 
    setStudents(getChattingStudents(myEmail)); 
  }, []);

  useEffect(() => {
    let interval;
    if (selectedStudent) {
      loadMessages();
      interval = setInterval(loadMessages, 2000);
    }
    return () => clearInterval(interval);
  }, [selectedStudent]);

  const loadMessages = () => {
    const msgs = getMessagesBetween(myEmail, selectedStudent.email);
    setMessages(msgs);
  };

  const handleSend = () => {
    if (inputText.trim() && selectedStudent) {
      sendMessage(myEmail, selectedStudent.email, inputText);
      setInputText('');
      loadMessages();
    }
  };

  const renderMessage = ({ item }) => {
    const isMine = item.sender_email === myEmail;
    return (
      <View style={[styles.msgWrapper, isMine ? styles.myWrapper : styles.theirWrapper]}>
        {!isMine && (
          <View style={styles.miniAvatar}>
            {item.sender_image ? <Image source={{uri: item.sender_image}} style={styles.avatarImg}/> : <Ionicons name="person" size={12} color="#FFF"/>}
          </View>
        )}
        <View style={[styles.bubble, isMine ? styles.myBubble : styles.theirBubble]}>
          <Text style={isMine ? styles.myText : styles.theirText}>{item.message}</Text>
          <Text style={[styles.timeText, isMine ? styles.myTime : styles.theirTime]}>{item.time_only}</Text>
        </View>
      </View>
    );
  };

  if (selectedStudent) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerChat}>
          <TouchableOpacity onPress={() => setSelectedStudent(null)}>
            <Ionicons name="arrow-back" size={24} color="#1B263B" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitleChat}>{selectedStudent.name}</Text>
            <Text style={styles.headerSubTitle}>ID: {selectedStudent.student_id || 'N/A'}</Text>
          </View>
        </View>
        <FlatList 
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id.toString()}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: 15 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} placeholder="Reply..." value={inputText} onChangeText={setInputText} />
            <TouchableOpacity style={[styles.sendBtn, {backgroundColor: '#1B263B'}]} onPress={handleSend}>
              <Ionicons name="send" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, {color: '#1B263B'}]}>Student Inquiries</Text>
      </View>
      <FlatList 
        data={students}
        keyExtractor={item => item.email}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.chatItem} onPress={() => setSelectedStudent(item)}>
            <View style={[styles.chatIcon, {backgroundColor: '#1B263B'}]}>
              <Ionicons name="person" size={24} color="#FFF" />
            </View>
            <View style={styles.chatDetails}>
              <Text style={styles.chatName}>{item.name}</Text>
              {/* Displaying Student ID in the List */}
              <Text style={styles.lastMsg}>Student ID: {item.student_id || 'No ID'}</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No messages from students yet.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { padding: 25, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  headerTitle: { fontSize: 26, fontWeight: '900' },
  headerChat: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  headerTextContainer: { marginLeft: 15 },
  headerTitleChat: { fontSize: 18, fontWeight: '700', color: '#1B263B' },
  headerSubTitle: { fontSize: 12, color: '#64748B' },
  list: { padding: 15 },
  chatItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F8F9FA' },
  chatIcon: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  chatDetails: { flex: 1, marginLeft: 15 },
  chatName: { fontSize: 16, fontWeight: '700' },
  lastMsg: { fontSize: 13, color: '#1B263B', fontWeight: '500' },
  msgWrapper: { flexDirection: 'row', marginVertical: 5, alignItems: 'flex-end' },
  myWrapper: { justifyContent: 'flex-end' },
  theirWrapper: { justifyContent: 'flex-start' },
  miniAvatar: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#CBD5E1', marginRight: 8, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  bubble: { padding: 12, borderRadius: 18, maxWidth: '75%' },
  myBubble: { backgroundColor: '#1B263B', borderBottomRightRadius: 2 },
  theirBubble: { backgroundColor: '#F1F5F9', borderBottomLeftRadius: 2 },
  myText: { color: '#FFF' },
  theirText: { color: '#1B263B' },
  timeText: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  myTime: { color: '#E0E7FF' },
  theirTime: { color: '#94A3B8' },
  inputContainer: { flexDirection: 'row', padding: 15, borderTopWidth: 1, borderTopColor: '#F1F5F9', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#F8F9FA', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, marginRight: 10 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#94A3B8' }
});