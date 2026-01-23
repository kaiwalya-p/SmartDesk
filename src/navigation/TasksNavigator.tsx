import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TasksStackParamList } from './types';
import TaskListScreen from '@/screens/Tasks/TaskListScreen';
import TaskDetailScreen from '@/screens/Tasks/TaskDetailScreen';
import CreateTaskScreen from '@/screens/Tasks/CreateTaskScreen';

const Stack = createNativeStackNavigator<TasksStackParamList>();

export default function TasksNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTintColor: '#6366f1',
        headerTitleStyle: { fontWeight: '600', color: '#111' },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="TaskList" component={TaskListScreen} options={{ title: 'Tasks' }} />
      <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ title: 'Task Detail' }} />
      <Stack.Screen name="CreateTask" component={CreateTaskScreen} options={{ title: 'New Task' }} />
    </Stack.Navigator>
  );
}