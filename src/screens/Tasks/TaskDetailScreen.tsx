import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { TasksStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { updateTask, deleteTask } from '@/features/tasks/tasksSlice';
import { Task } from '@/types';

type Props = {
  navigation: NativeStackNavigationProp<TasksStackParamList, 'TaskDetail'>;
  route: RouteProp<TasksStackParamList, 'TaskDetail'>;
};

const STATUSES: Task['status'][] = ['todo', 'in_progress', 'done'];
const PRIORITIES: Task['priority'][] = ['low', 'medium', 'high'];
const STATUS_LABEL: Record<Task['status'], string> = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
const STATUS_COLOR: Record<Task['status'], string> = { todo: '#6366f1', in_progress: '#f59e0b', done: '#10b981' };
const PRIORITY_COLOR: Record<Task['priority'], string> = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

export default function TaskDetailScreen({ navigation, route }: Props) {
  const dispatch = useAppDispatch();
  const task = useAppSelector((s) => s.tasks.items.find((t) => t.id === route.params.taskId));
  const projects = useAppSelector((s) => s.projects.items);
  const [isSaving, setIsSaving] = useState(false);

  if (!task) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFound}>Task not found</Text>
      </View>
    );
  }

  const project = projects.find((p) => p.id === task.project_id);

  const handleStatusChange = async (newStatus: Task['status']) => {
    setIsSaving(true);
    await dispatch(updateTask({ id: task.id, updates: { status: newStatus } }));
    setIsSaving(false);
  };

  const handlePriorityChange = async (newPriority: Task['priority']) => {
    setIsSaving(true);
    await dispatch(updateTask({ id: task.id, updates: { priority: newPriority } }));
    setIsSaving(false);
  };

  const handleDelete = () => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await dispatch(deleteTask(task.id));
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Title & meta */}
        <Text style={styles.title}>{task.title}</Text>
        {task.description ? <Text style={styles.description}>{task.description}</Text> : null}

        <View style={styles.metaRow}>
          {project && (
            <View style={styles.metaBadge}>
              <Text style={styles.metaBadgeText}>◈ {project.name}</Text>
            </View>
          )}
          {task.due_date && (
            <View style={styles.metaBadge}>
              <Text style={styles.metaBadgeText}>
                📅 {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </Text>
            </View>
          )}
        </View>

        {isSaving && <ActivityIndicator style={{ marginVertical: 8 }} color="#6366f1" />}

        {/* Status */}
        <Text style={styles.sectionLabel}>Status</Text>
        <View style={styles.pillRow}>
          {STATUSES.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.pill, task.status === s && { backgroundColor: STATUS_COLOR[s], borderColor: STATUS_COLOR[s] }]}
              onPress={() => handleStatusChange(s)}
            >
              <Text style={[styles.pillText, task.status === s && { color: '#fff' }]}>
                {STATUS_LABEL[s]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Priority */}
        <Text style={styles.sectionLabel}>Priority</Text>
        <View style={styles.pillRow}>
          {PRIORITIES.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.pill, task.priority === p && { backgroundColor: PRIORITY_COLOR[p], borderColor: PRIORITY_COLOR[p] }]}
              onPress={() => handlePriorityChange(p)}
            >
              <Text style={[styles.pillText, task.priority === p && { color: '#fff' }]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Created */}
        <Text style={styles.createdAt}>
          Created {new Date(task.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </Text>

        {/* Delete */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteText}>Delete Task</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { fontSize: 16, color: '#9ca3af' },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '700', color: '#111', marginBottom: 10 },
  description: { fontSize: 15, color: '#6b7280', lineHeight: 22, marginBottom: 16 },
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 24, flexWrap: 'wrap' },
  metaBadge: { backgroundColor: '#f3f4f6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  metaBadgeText: { fontSize: 13, color: '#374151' },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 10, marginTop: 20 },
  pillRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  pill: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#f9fafb' },
  pillText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  createdAt: { fontSize: 12, color: '#d1d5db', marginTop: 32, textAlign: 'center' },
  deleteBtn: { marginTop: 16, padding: 14, borderRadius: 10, backgroundColor: '#fef2f2', alignItems: 'center' },
  deleteText: { color: '#dc2626', fontWeight: '600', fontSize: 15 },
});