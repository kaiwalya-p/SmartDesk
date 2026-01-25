import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Platform, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@/store';
import { signOut } from '@/features/auth/authSlice';
import { saveTheme } from '@/features/theme/themeSlice';
import { useTheme } from '@/hooks/useTheme';
import { StatusBar } from 'expo-status-bar';
import { getScheduledReminders, cancelAllReminders } from '@/lib/notifications';
import { useState, useEffect } from 'react';

type ThemeMode = 'light' | 'dark' | 'system';

const THEME_OPTIONS: { label: string; value: ThemeMode }[] = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'System', value: 'system' },
];

function SectionHeader({ title, theme }: { title: string; theme: ReturnType<typeof useTheme> }) {
  return (
    <Text style={[styles.sectionHeader, { color: theme.colors.textTertiary }]}>
      {title.toUpperCase()}
    </Text>
  );
}

function SettingsRow({
  label,
  value,
  onPress,
  theme,
  danger,
  right,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  theme: ReturnType<typeof useTheme>;
  danger?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <TouchableOpacity
      style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Text style={[styles.rowLabel, { color: danger ? theme.colors.danger : theme.colors.text }]}>
        {label}
      </Text>
      {right ?? (value ? (
        <Text style={[styles.rowValue, { color: theme.colors.textTertiary }]}>{value}</Text>
      ) : null)}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const { profile } = useAppSelector((s) => s.auth);
  const currentMode = useAppSelector((s) => s.theme.mode);
  const [reminderCount, setReminderCount] = useState(0);

  useEffect(() => {
    getScheduledReminders().then((r) => setReminderCount(r.length));
  }, []);

  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() ?? '?';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen title */}
        <Text style={[styles.screenTitle, { color: theme.colors.text }]}>Settings</Text>

        {/* Profile card */}
        <View style={[styles.profileCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: theme.colors.text }]}>
              {profile?.full_name ?? 'User'}
            </Text>
            <Text style={[styles.profileSub, { color: theme.colors.textTertiary }]}>
              Personal account
            </Text>
          </View>
        </View>

        {/* Appearance */}
        <SectionHeader title="Appearance" theme={theme} />
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          {THEME_OPTIONS.map(({ label, value }, index) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.themeRow,
                index < THEME_OPTIONS.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.colors.borderLight,
                },
              ]}
              onPress={() => dispatch(saveTheme(value) as any)}
            >
              <Text style={[styles.rowLabel, { color: theme.colors.text }]}>{label}</Text>
              <View style={[
                styles.radio,
                { borderColor: theme.colors.primary },
                currentMode === value && { backgroundColor: theme.colors.primary },
              ]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* About */}
        <SectionHeader title="About" theme={theme} />
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <SettingsRow label="Version" value="1.0.0" theme={theme} />
          <View style={{ height: 1, backgroundColor: theme.colors.borderLight }} />
          <SettingsRow
            label="Platform"
            value={Platform.OS === 'ios' ? 'iOS' : 'Android'}
            theme={theme}
          />
        </View>

        {/* Notifications section */}
        <SectionHeader title="Notifications" theme={theme} />
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <SettingsRow
            label="Scheduled Reminders"
            value={`${reminderCount} active`}
            theme={theme}
          />
          <View style={{ height: 1, backgroundColor: theme.colors.borderLight }} />
          <SettingsRow
            label="Cancel All Reminders"
            danger
            theme={theme}
            onPress={async () => {
              await cancelAllReminders();
              setReminderCount(0);
            }}
          />
        </View>

        {/* Account */}
        <SectionHeader title="Account" theme={theme} />
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <SettingsRow
            label="Sign Out"
            danger
            theme={theme}
            onPress={() => dispatch(signOut())}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 60 },
  screenTitle: { fontSize: 26, fontWeight: '700', marginBottom: 20 },

  profileCard: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 28,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 16, fontWeight: '600' },
  profileSub: { fontSize: 13, marginTop: 2 },

  sectionHeader: { fontSize: 11, fontWeight: '600', letterSpacing: 0.8, marginBottom: 8, marginTop: 4 },

  card: { borderRadius: 14, borderWidth: 1, marginBottom: 24, overflow: 'hidden' },

  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16,
  },
  rowLabel: { fontSize: 15, fontWeight: '500' },
  rowValue: { fontSize: 14 },

  themeRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16,
  },
  radio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
  },
});