import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { AppDrawerParamList } from './types';
import AppTabNavigator from './AppTabNavigator';
import SettingsScreen from '@/screens/Settings/SettingsScreen';
import { useAppDispatch, useAppSelector } from '@/store';
import { signOut } from '@/features/auth/authSlice';

const Drawer = createDrawerNavigator<AppDrawerParamList>();

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const dispatch = useAppDispatch();
  const { profile } = useAppSelector((s) => s.auth);
  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() ?? '?';

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerContainer}>
      {/* Profile section */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.profileName}>{profile?.full_name ?? 'User'}</Text>
      </View>

      {/* Nav items */}
      <View style={styles.navSection}>
        {(
          [
            { label: 'Dashboard', screen: 'MainTabs' },
            { label: 'Settings', screen: 'Settings' },
          ] as const
        ).map(({ label, screen }) => (
          <TouchableOpacity
            key={screen}
            style={styles.navItem}
            onPress={() => props.navigation.navigate(screen)}
          >
            <Text style={styles.navLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Sign out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={() => dispatch(signOut())}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

export default function AppDrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: false, drawerType: 'front' }}
    >
      <Drawer.Screen name="MainTabs" component={AppTabNavigator} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawerContainer: { flex: 1, paddingTop: 48 },
  profileSection: { alignItems: 'center', paddingVertical: 24, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', marginBottom: 16 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  profileName: { fontSize: 16, fontWeight: '600', color: '#111' },
  navSection: { paddingHorizontal: 16 },
  navItem: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 8, marginBottom: 4 },
  navLabel: { fontSize: 15, color: '#374151', fontWeight: '500' },
  signOutBtn: { margin: 16, marginTop: 'auto', padding: 14, borderRadius: 10, backgroundColor: '#fef2f2', alignItems: 'center' },
  signOutText: { color: '#dc2626', fontWeight: '600', fontSize: 15 },
});