import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppTabParamList } from './types';
import { View, Text, StyleSheet } from 'react-native';
import DashboardScreen from '@/screens/Dashboard/DashboardScreen';
import TasksNavigator from './TasksNavigator';
import ProjectsNavigator from './ProjectsNavigator';

const Tab = createBottomTabNavigator<AppTabParamList>();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Dashboard: '⬛',
    Tasks: '✓',
    Projects: '◈',
  };
  return (
    <View style={styles.iconWrap}>
      <Text style={[styles.icon, focused && styles.iconFocused]}>
        {icons[name]}
      </Text>
    </View>
  );
}

export default function AppTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Tasks" component={TasksNavigator} />
      <Tab.Screen name="Projects" component={ProjectsNavigator} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    height: 60,
    paddingBottom: 8,
    paddingTop: 6,
    backgroundColor: '#fff',
  },
  tabLabel: { fontSize: 11, fontWeight: '500' },
  iconWrap: { alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 18, color: '#9ca3af' },
  iconFocused: { color: '#6366f1' },
});