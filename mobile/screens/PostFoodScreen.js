import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Image,
  ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { createFood } from '../lib/api';
import { uploadFoodImage } from '../lib/upload';
import { useAuth } from '../context/AuthContext';
import { s, colors } from '../styles';

export default function PostFoodScreen() {
  const { session } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState(3);
  const [foodType, setFoodType] = useState('veg');
  const [imageUri, setImageUri] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [busy, setBusy] = useState(false);

  function handlePicked(result) {
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64);
    }
  }

  function removeImage() {
    setImageUri(null);
    setImageBase64(null);
  }

  // Pick a photo from the gallery
  async function pickFromGallery() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert('Permission needed', 'Please allow photo access.');

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.6,
      base64: true,
    });
    handlePicked(result);
  }

  // Take a new photo with the camera
  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return Alert.alert('Permission needed', 'Please allow camera access.');

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.6,
      base64: true,
    });
    handlePicked(result);
  }

  async function handleSubmit() {
    if (!title || !quantity || !address) {
      return Alert.alert('Missing details', 'Please fill title, quantity and address.');
    }

    setBusy(true);
    try {
      // 1. Upload the photo first (if there is one)
      let image_url = null;
      if (imageBase64) {
        image_url = await uploadFoodImage(imageBase64, session.user.id);
      }

      // 2. Create the food post with the photo link
      const expires_at = new Date(Date.now() + hours * 3600 * 1000).toISOString();
      await createFood({
        title, description, quantity,
        food_type: foodType,
        pickup_address: address,
        expires_at,
        image_url,
      });

      Alert.alert('Posted!', 'Your food is now visible to NGOs.');
      setTitle(''); setDescription(''); setQuantity(''); setAddress('');
      removeImage(); setHours(3); setFoodType('veg');
    } catch (e) {
      Alert.alert('Error', e.message || 'Could not post food');
    }
    setBusy(false);
  }

  const chip = (active, label, onPress, key) => (
    <TouchableOpacity key={key} style={[s.chip, active && s.chipActive]} onPress={onPress}>
      <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Text style={s.h1}>Share food</Text>
          <Text style={[s.sub, { marginBottom: 16 }]}>Post your leftovers for NGOs to collect</Text>

          {/* Photo section */}
          <Text style={s.label}>Photo</Text>
          {imageUri ? (
            <View style={{ marginBottom: 12 }}>
              <Image source={{ uri: imageUri }} style={{ width: '100%', height: 200, borderRadius: 16 }} />
              <TouchableOpacity
                onPress={removeImage}
                style={{ position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 16, padding: 6 }}>
                <Ionicons name="close" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{
              height: 140, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed',
              borderColor: colors.border, backgroundColor: '#fff',
              alignItems: 'center', justifyContent: 'center', marginBottom: 12,
            }}>
              <Ionicons name="image-outline" size={40} color={colors.muted} />
              <Text style={s.muted}>Add a photo of the food</Text>
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
            <TouchableOpacity style={[s.button, s.buttonOutline, { flex: 1 }]} onPress={takePhoto}>
              <Ionicons name="camera-outline" size={20} color={colors.primary} />
              <Text style={s.buttonOutlineText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.button, s.buttonOutline, { flex: 1 }]} onPress={pickFromGallery}>
              <Ionicons name="images-outline" size={20} color={colors.primary} />
              <Text style={s.buttonOutlineText}>Gallery</Text>
            </TouchableOpacity>
          </View>

          <Text style={s.label}>Title</Text>
          <TextInput style={s.input} placeholder="e.g. Wedding dinner leftovers" value={title} onChangeText={setTitle} />

          <Text style={s.label}>Quantity</Text>
          <TextInput style={s.input} placeholder="e.g. 30 plates" value={quantity} onChangeText={setQuantity} />

          <Text style={s.label}>Pickup address</Text>
          <TextInput style={s.input} placeholder="Where can it be collected?" value={address} onChangeText={setAddress} />

          <Text style={s.label}>Description (optional)</Text>
          <TextInput
            style={[s.input, { height: 90, textAlignVertical: 'top' }]}
            placeholder="What dishes? Any notes?"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <Text style={s.label}>Food type</Text>
          <View style={{ flexDirection: 'row', marginBottom: 12 }}>
            {chip(foodType === 'veg', '🟢 Veg', () => setFoodType('veg'), 'veg')}
            {chip(foodType === 'non-veg', '🔴 Non-veg', () => setFoodType('non-veg'), 'nonveg')}
          </View>

          <Text style={s.label}>Available for</Text>
          <View style={{ flexDirection: 'row', marginBottom: 20 }}>
            {[2, 3, 4, 6, 12].map((h) => chip(hours === h, `${h}h`, () => setHours(h), h))}
          </View>

          <TouchableOpacity style={s.button} onPress={handleSubmit} disabled={busy}>
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
                <Text style={s.buttonText}>Post food</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}