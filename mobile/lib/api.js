import { supabase } from './supabase';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

async function request(path, options = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Something went wrong');
  return json;
}

export const getFood = () => request('/api/food');
export const getMyFood = () => request('/api/food/mine');
export const createFood = (body) =>
  request('/api/food', { method: 'POST', body: JSON.stringify(body) });
export const claimFood = (id) => request(`/api/food/${id}/claim`, { method: 'POST' });
export const markCollected = (id) => request(`/api/food/${id}/collected`, { method: 'POST' });
export const deleteFood = (id) => request(`/api/food/${id}`, { method: 'DELETE' });

export const askChatbot = (messages) =>
  request('/api/chat', { method: 'POST', body: JSON.stringify({ messages }) });