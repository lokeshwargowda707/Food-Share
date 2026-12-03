import React from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import HomeScreen from './screens/HomeScreen';
import PostFoodScreen from './screens/PostFoodScreen';
import MyPostsScreen from './screens/MyPostsScreen';
import ChatScreen from './screens/ChatScreen';
import { colors } from './styles';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const ICONS = {
  Food: ['fast-food', 'fast-food-outline'],
  Post: ['add-circle', 'add-circle-outline'],
  Claims: ['bag-check', 'bag-check-outline'],
  Posts: ['list', 'list-outline'],
  Chat: ['chatbubbles', 'chatbubbles-outline'],
};

function tabOptions({ route }) {
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted,
    tabBarLabelStyle: { fontWeight: '600', fontSize: 12 },
    tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 6 },
    tabBarIcon: ({ focused, color, size }) => (
      <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />
    ),
  };
}

function AuthScreens() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

// NGOs: browse food, see their claims, chat
function NgoTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Food" component={HomeScreen} />
      <Tab.Screen name="Claims" component={MyPostsScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
    </Tab.Navigator>
  );
}

// Donors: post food, see their posts, chat
function DonorTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Post" component={PostFoodScreen} />
      <Tab.Screen name="Posts" component={MyPostsScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
      </View>
    );
  }

  if (!session) return <AuthScreens />;

  if (!profile) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
      }}>
        <Text>Profile not found. Please check your account.</Text>
      </View>
    );
  }

  return profile.role === 'ngo'
    ? <NgoTabs />
    : <DonorTabs />;
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Root />
      </NavigationContainer>
    </AuthProvider>
  );
}