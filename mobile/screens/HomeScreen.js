import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Alert, RefreshControl, Image, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getFood, claimFood } from '../lib/api';
import { s, colors } from '../styles';

// Turns an expiry time into text like "2h 15m left"
function timeLeft(expiresAt) {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const mins = Math.floor(diff / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}

export default function HomeScreen() {
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  async function load() {
    setRefreshing(true);
    try {
      setItems(await getFood());
    } catch (e) {
      Alert.alert('Error', e.message);
    }
    setRefreshing(false);
  }

  useFocusEffect(useCallback(() => { load(); }, []));

  async function handleClaim(id) {
    try {
      await claimFood(id);
      Alert.alert('Claimed!', 'Contact the donor and collect the food soon.');
      load();
    } catch (e) {
      Alert.alert('Could not claim', e.message);
    }
  }

  const shown = items.filter((i) => filter === 'all' || i.food_type === filter);

  const chip = (value, label) => (
    <TouchableOpacity
      key={value}
      style={[s.chip, filter === value && s.chipActive]}
      onPress={() => setFilter(value)}>
      <Text style={[s.chipText, filter === value && s.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={s.header}>
        <Text style={s.h1}>Available food</Text>
        <Text style={s.sub}>Fresh leftovers near you, ready to collect</Text>
      </View>

      <View style={{ height: 52 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, alignItems: 'center' }}>
          {chip('all', 'All')}
          {chip('veg', '🟢 Veg')}
          {chip('non-veg', '🔴 Non-veg')}
        </ScrollView>
      </View>

      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="fast-food-outline" size={56} color={colors.muted} />
            <Text style={[s.muted, { marginTop: 8 }]}>No food available right now.</Text>
            <Text style={s.muted}>Pull down to refresh.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={s.card}>
            {item.image_url ? (
              <Image source={{ uri: item.image_url }} style={{ width: '100%', height: 190 }} />
            ) : (
              <View style={{ height: 110, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="restaurant-outline" size={44} color={colors.primary} />
              </View>
            )}

            <View style={s.cardBody}>
              <View style={s.row}>
                <Text style={s.cardTitle}>{item.title}</Text>
                <View style={[s.badge, item.food_type === 'non-veg' && { backgroundColor: '#fee2e2' }]}>
                  <Text style={[s.badgeText, item.food_type === 'non-veg' && { color: colors.danger }]}>
                    {item.food_type === 'non-veg' ? 'Non-veg' : 'Veg'}
                  </Text>
                </View>
              </View>

              {item.description ? <Text style={[s.muted, { marginTop: 6 }]}>{item.description}</Text> : null}

              <View style={{ marginTop: 10, gap: 6 }}>
                <View style={s.row}>
                  <Ionicons name="people-outline" size={16} color={colors.muted} />
                  <Text style={[s.muted, { marginLeft: 6 }]}>{item.quantity}</Text>
                </View>
                <View style={s.row}>
                  <Ionicons name="location-outline" size={16} color={colors.muted} />
                  <Text style={[s.muted, { marginLeft: 6, flex: 1 }]}>{item.pickup_address}</Text>
                </View>
                <View style={s.row}>
                  <Ionicons name="time-outline" size={16} color={colors.warn} />
                  <Text style={{ marginLeft: 6, color: colors.warn, fontWeight: '600' }}>
                    {timeLeft(item.expires_at)}
                  </Text>
                </View>
                <View style={s.row}>
                  <Ionicons name="person-outline" size={16} color={colors.muted} />
                  <Text style={[s.muted, { marginLeft: 6 }]}>
                    {item.donor?.full_name}{item.donor?.phone ? ` · ${item.donor.phone}` : ''}
                  </Text>
                </View>
              </View>

              <TouchableOpacity style={[s.button, { marginTop: 14 }]} onPress={() => handleClaim(item.id)}>
                <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                <Text style={s.buttonText}>Claim this food</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}