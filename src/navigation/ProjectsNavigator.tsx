import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProjectsStackParamList } from './types';
import ProjectListScreen from '@/screens/Projects/ProjectListScreen';
import ProjectDetailScreen from '@/screens/Projects/ProjectDetailScreen';
import CreateProjectScreen from '@/screens/Projects/CreateProjectScreen';

const Stack = createNativeStackNavigator<ProjectsStackParamList>();

export default function ProjectsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTintColor: '#6366f1',
        headerTitleStyle: { fontWeight: '600', color: '#111' },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="ProjectList" component={ProjectListScreen} options={{ title: 'Projects' }} />
      <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} options={{ title: 'Project Detail' }} />
      <Stack.Screen name="CreateProject" component={CreateProjectScreen} options={{ title: 'New Project' }} />
    </Stack.Navigator>
  );
}