import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, Image, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getMyFood, deleteFood, markCollected } from '../lib/api';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { s, colors } from '../styles';

const STATUS = {
  available: { label: 'Waiting for an NGO', bg: colors.primarySoft, fg: colors.primaryDark },
  claimed: { label: 'Claimed - awaiting pickup', bg: '#fef3c7', fg: colors.warn },
  collected: { label: 'Collected ✓', bg: '#dbeafe', fg: '#1d4ed8' },
};

export default function MyPostsScreen() {
  const { profile } = useAuth();
  const isNgo = profile.role === 'ngo';

  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('active'); // 'active' or 'done'

  async function load() {
    try {
      setItems(await getMyFood());
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  }

  useFocusEffect(useCallback(() => { load(); }, []));

  function call(phone) {
    if (!phone) return Alert.alert('No phone number available');
    Linking.openURL(`tel:${phone}`);
  }

  function confirmCollected(id) {
    Alert.alert('Food collected?', 'Confirm that the NGO has picked up this food.', [
      { text: 'Not yet', style: 'cancel' },
      {
        text: 'Yes, collected',
        onPress: async () => {
          try {
            await markCollected(id);
            load();
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  }

  function confirmDelete(id) {
    Alert.alert('Delete post?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteFood(id);
            load();
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  }

  const shown = items.filter((i) =>
    filter === 'done' ? i.status === 'collected' : i.status !== 'collected'
  );
  const doneCount = items.filter((i) => i.status === 'collected').length;

  const chip = (value, label) => (
    <TouchableOpacity
      style={[s.chip, filter === value && s.chipActive]}
      onPress={() => setFilter(value)}>
      <Text style={[s.chipText, filter === value && s.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={s.header}>
        <Text style={s.h1}>{isNgo ? 'My claims' : 'My posts'}</Text>
        <Text style={s.sub}>
          {profile.full_name} · {isNgo ? 'NGO' : 'Donor'} · {doneCount} pickup{doneCount === 1 ? '' : 's'} completed
        </Text>
      </View>

      <View style={{ flexDirection: 'row', paddingHorizontal: 16, marginBottom: 8 }}>
        {chip('active', 'Active')}
        {chip('done', 'Completed')}
      </View>

      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.content}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="albums-outline" size={56} color={colors.muted} />
            <Text style={[s.muted, { marginTop: 8 }]}>Nothing here yet.</Text>
          </View>
        }
        ListFooterComponent={
          <TouchableOpacity
            style={[s.button, s.buttonOutline, { marginTop: 8, borderColor: colors.danger }]}
            onPress={() => supabase.auth.signOut()}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={[s.buttonOutlineText, { color: colors.danger }]}>Log out</Text>
          </TouchableOpacity>
        }
        renderItem={({ item }) => {
          const st = STATUS[item.status] || STATUS.available;
          // The "other person": the donor for an NGO, the NGO for a donor
          const other = isNgo ? item.donor : item.claimer;

          return (
            <View style={s.card}>
              <View style={{ flexDirection: 'row' }}>
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} style={{ width: 100, minHeight: 100 }} />
                ) : (
                  <View style={{ width: 100, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="restaurant-outline" size={30} color={colors.primary} />
                  </View>
                )}
                <View style={{ flex: 1, padding: 12 }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{item.title}</Text>
                  <Text style={s.muted}>{item.quantity}</Text>
                  <Text style={s.muted} numberOfLines={2}>{item.pickup_address}</Text>
                  <View style={[s.badge, { backgroundColor: st.bg, alignSelf: 'flex-start', marginTop: 6 }]}>
                    <Text style={[s.badgeText, { color: st.fg }]}>{st.label}</Text>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <View style={{ padding: 12, paddingTop: 0 }}>
                {other?.full_name ? (
                  <Text style={[s.muted, { marginTop: 10 }]}>
                    {isNgo ? 'Donor' : 'Claimed by'}: {other.full_name}
                  </Text>
                ) : null}

                {item.status === 'claimed' && (
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                    <TouchableOpacity
                      style={[s.button, s.buttonOutline, { flex: 1, paddingVertical: 10 }]}
                      onPress={() => call(other?.phone)}>
                      <Ionicons name="call-outline" size={18} color={colors.primary} />
                      <Text style={s.buttonOutlineText}>Call</Text>
                    </TouchableOpacity>

                    {!isNgo && (
                      <TouchableOpacity
                        style={[s.button, { flex: 2, paddingVertical: 10 }]}
                        onPress={() => confirmCollected(item.id)}>
                        <Ionicons name="checkmark-done-outline" size={18} color="#fff" />
                        <Text style={s.buttonText}>Mark collected</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {!isNgo && item.status !== 'claimed' && (
                  <TouchableOpacity onPress={() => confirmDelete(item.id)} style={{ marginTop: 10 }}>
                    <Text style={{ color: colors.danger, fontWeight: '600' }}>Delete</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}