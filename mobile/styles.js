import { StyleSheet, Platform } from 'react-native';

export const colors = {
  primary: '#16a34a',
  primaryDark: '#15803d',
  primarySoft: '#dcfce7',
  bg: '#f4f7f5',
  card: '#ffffff',
  text: '#14231a',
  muted: '#6b7c72',
  border: '#e2e8e4',
  danger: '#dc2626',
  warn: '#d97706',
};

export const shadow =
  Platform.select({
    ios: {
      shadowColor: '#0b3d20',
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 3 },
  }) || {};

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  h1: { fontSize: 28, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted, marginTop: 2 },

  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6, marginTop: 4 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    marginBottom: 12,
  },

  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  buttonOutline: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.primary },
  buttonOutlineText: { color: colors.primary, fontWeight: '700', fontSize: 16 },

  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    marginBottom: 16,
    overflow: 'hidden',
    ...shadow,
  },
  cardBody: { padding: 14 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.text, flex: 1 },
  muted: { color: colors.muted, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },

  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextActive: { color: '#fff' },

  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.primarySoft },
  badgeText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },

  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  empty: { alignItems: 'center', marginTop: 60 },
});