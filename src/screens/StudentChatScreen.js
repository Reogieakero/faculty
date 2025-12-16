import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, TextInput, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTeachers, getMessagesBetween, sendMessage } from '../database/database';

export default function StudentChatScreen({ route }) {
  const myEmail = route.params?.email;
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef();

  useEffect(() => { setTeachers(getTeachers()); }, []);

  useEffect(() => {
    let interval;
    if (selectedTeacher) {
      loadMessages();
      interval = setInterval(loadMessages, 2000); 
    }
    return () => clearInterval(interval);
  }, [selectedTeacher]);

  const loadMessages = () => {
    const msgs = getMessagesBetween(myEmail, selectedTeacher.email);
    setMessages(msgs);
  };

  const handleSend = () => {
    if (inputText.trim() && selectedTeacher) {
      sendMessage(myEmail, selectedTeacher.email, inputText);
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

  if (selectedTeacher) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerChat}>
          <TouchableOpacity onPress={() => setSelectedTeacher(null)}><Ionicons name="arrow-back" size={24} color="#1B263B" /></TouchableOpacity>
          <Text style={styles.headerTitleChat}>{selectedTeacher.name}</Text>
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
            <TextInput style={styles.input} placeholder="Type message..." value={inputText} onChangeText={setInputText} />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSend}><Ionicons name="send" size={18} color="#FFF" /></TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}><Text style={styles.headerTitle}>Faculty Chat</Text></View>
      <FlatList 
        data={teachers}
        keyExtractor={item => item.email}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.chatItem} onPress={() => setSelectedTeacher(item)}>
            <View style={styles.chatIcon}><Ionicons name="school-outline" size={24} color="#FFF" /></View>
            <View style={styles.chatDetails}>
              <Text style={styles.chatName}>{item.name}</Text>
              <Text style={styles.lastMsg}>{item.email}</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { padding: 25, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#1B263B' },
  headerChat: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  headerTitleChat: { fontSize: 18, fontWeight: '700', marginLeft: 15 },
  list: { padding: 15 },
  chatItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F8F9FA' },
  chatIcon: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#1B263B', justifyContent: 'center', alignItems: 'center' },
  chatDetails: { flex: 1, marginLeft: 15 },
  chatName: { fontSize: 16, fontWeight: '700' },
  lastMsg: { fontSize: 13, color: '#94A3B8' },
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
  myTime: { color: '#CBD5E1' },
  theirTime: { color: '#94A3B8' },
  inputContainer: { flexDirection: 'row', padding: 15, borderTopWidth: 1, borderTopColor: '#F1F5F9', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#F8F9FA', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, marginRight: 10 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1B263B', justifyContent: 'center', alignItems: 'center' }
});