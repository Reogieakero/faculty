import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { initDB } from './src/database/database'; 

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import StudentHomeScreen from './src/screens/StudentHomeScreen';
import TeacherHomeScreen from './src/screens/TeacherHomeScreen';
import ConsultScreen from './src/screens/ConsultScreen';
import TeacherConsultScreen from './src/screens/TeacherConsultScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import StudentChatScreen from './src/screens/StudentChatScreen';
import TeacherChatScreen from './src/screens/TeacherChatScreen';
import AdminScreen from './src/screens/AdminScreen';
import AdminProfileScreen from './src/screens/AdminProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function AdminTabs({ route }) {
  const userEmail = route.params?.email || "";
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#EF4444',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: { height: 70, paddingBottom: 10, paddingTop: 10 },
        tabBarIcon: ({ focused, color }) => {
          let iconName = route.name === 'Manage' ? (focused ? 'shield-checkmark' : 'shield-checkmark-outline') : (focused ? 'person' : 'person-outline');
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Manage" component={AdminScreen} initialParams={{ email: userEmail }} />
      <Tab.Screen name="Profile" component={AdminProfileScreen} initialParams={{ email: userEmail }} />
    </Tab.Navigator>
  );
}

function TeacherTabs({ route }) {
  const userEmail = route.params?.email || "";
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1B263B',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: { height: 70, paddingBottom: 10, paddingTop: 10 },
        tabBarIcon: ({ focused, color }) => {
          let iconName = route.name === 'Dashboard' ? 'grid' : route.name === 'Requests' ? 'list' : route.name === 'Chat' ? 'chatbubbles' : 'person';
          if (!focused) iconName += '-outline';
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={TeacherHomeScreen} initialParams={{ email: userEmail }} />
      <Tab.Screen name="Requests" component={TeacherConsultScreen} initialParams={{ email: userEmail }} />
      <Tab.Screen name="Chat" component={TeacherChatScreen} initialParams={{ email: userEmail }} />
      <Tab.Screen name="Profile" component={ProfileScreen} initialParams={{ email: userEmail }} />
    </Tab.Navigator>
  );
}

function StudentTabs({ route }) {
  const userEmail = route.params?.email || "";
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1B263B',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: { height: 70, paddingBottom: 10, paddingTop: 10 },
        tabBarIcon: ({ focused, color }) => {
          let iconName = route.name === 'Home' ? 'home' : route.name === 'Consult' ? 'calendar' : route.name === 'Chat' ? 'chatbubbles' : 'person';
          if (!focused) iconName += '-outline';
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={StudentHomeScreen} initialParams={{ email: userEmail }} />
      <Tab.Screen name="Consult" component={ConsultScreen} initialParams={{ email: userEmail }} />
      <Tab.Screen name="Chat" component={StudentChatScreen} initialParams={{ email: userEmail }} />
      <Tab.Screen name="Profile" component={ProfileScreen} initialParams={{ email: userEmail }} />
    </Tab.Navigator>
  );
}

export default function App() {
  useEffect(() => { initDB(); }, []);
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="StudentHome" component={StudentTabs} />
        <Stack.Screen name="TeacherHome" component={TeacherTabs} />
        <Stack.Screen name="AdminHome" component={AdminTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}