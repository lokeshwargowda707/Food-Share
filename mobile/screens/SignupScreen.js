import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Alert, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { s, colors } from '../styles';

export default function SignupScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('donor');
  const [busy, setBusy] = useState(false);

  async function handleSignup() {
    if (!fullName || !email || password.length < 6) {
      return Alert.alert('Please fill all fields (password needs 6+ characters)');
    }
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role, phone } },
    });
    setBusy(false);

    if (error) return Alert.alert('Signup failed', error.message);
    Alert.alert('Success', 'Account created! If asked, confirm your email, then log in.');
    navigation.navigate('Login');
  }

  const roleCard = (value, label, icon, desc) => {
    const active = role === value;
    return (
      <TouchableOpacity
        onPress={() => setRole(value)}
        style={{
          flex: 1,
          padding: 14,
          borderRadius: 14,
          borderWidth: 2,
          borderColor: active ? colors.primary : colors.border,
          backgroundColor: active ? colors.primarySoft : '#fff',
          alignItems: 'center',
        }}>
        <Ionicons name={icon} size={26} color={active ? colors.primaryDark : colors.muted} />
        <Text style={{ fontWeight: '700', marginTop: 6, color: colors.text }}>{label}</Text>
        <Text style={{ fontSize: 12, color: colors.muted, textAlign: 'center' }}>{desc}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
          <Text style={s.h1}>Create account</Text>
          <Text style={[s.sub, { marginBottom: 20 }]}>Join and start sharing food</Text>

          <Text style={s.label}>I am a</Text>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
            {roleCard('donor', 'Donor', 'gift-outline', 'I have leftover food')}
            {roleCard('ngo', 'NGO', 'heart-outline', 'We collect food')}
          </View>

          <Text style={s.label}>Full name / NGO name</Text>
          <TextInput style={s.input} value={fullName} onChangeText={setFullName} placeholder="Your name" />

          <Text style={s.label}>Phone</Text>
          <TextInput style={s.input} value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" />

          <Text style={s.label}>Email</Text>
          <TextInput style={s.input} value={email} onChangeText={setEmail} placeholder="you@example.com"
            autoCapitalize="none" keyboardType="email-address" />

          <Text style={s.label}>Password</Text>
          <TextInput style={s.input} value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />

          <TouchableOpacity style={[s.button, { marginTop: 8 }]} onPress={handleSignup} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>Sign up</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 20 }}>
            <Text style={{ textAlign: 'center', color: colors.muted }}>
              Already have an account? <Text style={{ color: colors.primary, fontWeight: '700' }}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}