import React, { useRef, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { askChatbot } from '../lib/api';
import { s, colors } from '../styles';

const SUGGESTIONS = [
  'How do I post food?',
  'How long is cooked food safe?',
  'How should I pack food?',
];

export default function ChatScreen() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! 👋 Ask me about posting food, claiming food, or food safety.' },
  ]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef();

  async function send(question) {
    const content = (question ?? text).trim();
    if (!content || busy) return;

    const updated = [...messages, { role: 'user', content }];
    setMessages(updated);
    setText('');
    setBusy(true);

    try {
      // skip the first greeting bubble: the API must start with a user message
      const { reply } = await askChatbot(updated.slice(1));
      setMessages([...updated, { role: 'assistant', content: reply }]);
    } catch (e) {
      setMessages([...updated, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }]);
    }
    setBusy(false);
  }

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={s.header}>
        <Text style={s.h1}>Help chat</Text>
        <Text style={s.sub}>Ask anything about sharing food</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={{ padding: 16 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd()}
          renderItem={({ item }) => {
            const mine = item.role === 'user';
            return (
              <View style={{
                alignSelf: mine ? 'flex-end' : 'flex-start',
                backgroundColor: mine ? colors.primary : '#fff',
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 18,
                borderBottomRightRadius: mine ? 4 : 18,
                borderBottomLeftRadius: mine ? 18 : 4,
                marginBottom: 10,
                maxWidth: '85%',
              }}>
                <Text style={{ color: mine ? '#fff' : colors.text, fontSize: 15, lineHeight: 21 }}>
                  {item.content}
                </Text>
              </View>
            );
          }}
          ListFooterComponent={busy ? <ActivityIndicator color={colors.primary} style={{ alignSelf: 'flex-start', margin: 8 }} /> : null}
        />

        {messages.length === 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={{ maxHeight: 48 }} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {SUGGESTIONS.map((q) => (
              <TouchableOpacity key={q} style={s.chip} onPress={() => send(q)}>
                <Text style={s.chipText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View style={{ flexDirection: 'row', padding: 12, alignItems: 'center', gap: 8 }}>
          <TextInput
            style={[s.input, { flex: 1, marginBottom: 0, borderRadius: 24 }]}
            placeholder="Type your question..."
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => send()}
          />
          <TouchableOpacity
            onPress={() => send()}
            style={{
              width: 46, height: 46, borderRadius: 23,
              backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
            }}>
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}