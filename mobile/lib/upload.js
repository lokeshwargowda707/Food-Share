import { decode } from 'base64-arraybuffer';
import { supabase } from './supabase';

// Uploads a photo (as base64 text) to Supabase Storage
// and returns its public web link
export async function uploadFoodImage(base64, userId) {
  if (!base64) throw new Error('Photo data is empty');

  const path = `${userId}/${Date.now()}.jpg`;

  const { error } = await supabase.storage
    .from('food-images')
    .upload(path, decode(base64), { contentType: 'image/jpeg' });

  if (error) throw error;

  const { data } = supabase.storage.from('food-images').getPublicUrl(path);
  return data.publicUrl;
}