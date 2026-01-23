import React, { useEffect, useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TasksStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchTasks, deleteTask, updateTask } from '@/features/tasks/tasksSlice';
import { Task } from '@/types';
import SwipeableTaskCard from '@/components/SwipeableTaskCard';

type Props = { navigation: NativeStackNavigationProp<TasksStackParamList, 'TaskList'> };

const PRIORITY_COLOR: Record<Task['priority'], string> = {
  high: '#ef4444', medium: '#f59e0b', low: '#10b981',
};
const STATUS_COLOR: Record<Task['status'], string> = {
  todo: '#6366f1', in_progress: '#f59e0b', done: '#10b981',
};
const STATUS_LABEL: Record<Task['status'], string> = {
  todo: 'To Do', in_progress: 'In Progress', done: 'Done',
};
const FILTERS: Array<Task['status'] | 'all'> = ['all', 'todo', 'in_progress', 'done'];

export default function TaskListScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { items: tasks, isLoading } = useAppSelector((s) => s.tasks);
  const [filter, setFilter] = useState<Task['status'] | 'all'>('all');

  useEffect(() => { dispatch(fetchTasks()); }, []);

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  const handleToggle = useCallback((task: Task) => {
    const next: Task['status'] = task.status === 'done' ? 'todo' : 'done';
    dispatch(updateTask({ id: task.id, updates: { status: next } }));
  }, [dispatch]);

  const renderItem: ListRenderItem<Task> = useCallback(({ item }) => (
  <SwipeableTaskCard
    task={item}
    onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
    onComplete={() => handleToggle(item)}
    onDelete={() => dispatch(deleteTask(item.id))}
  />
), [handleToggle, dispatch, navigation]);

  const keyExtractor = useCallback((item: Task) => item.id, []);

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: 82, offset: 82 * index, index,
  }), []);

  if (isLoading && tasks.length === 0) {
    return <View style={styles.centered}><ActivityIndicator size="large" color="#6366f1" /></View>;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {/* Filter tabs */}
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : STATUS_LABEL[f]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No tasks here</Text>
            <Text style={styles.emptySubtext}>Tap + to create one</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateTask', {})}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  filters: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#f3f4f6' },
  filterBtnActive: { backgroundColor: '#6366f1' },
  filterText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  filterTextActive: { color: '#fff' },
  list: { padding: 16, paddingBottom: 100, gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#f3f4f6', height: 82 },
  cardLeft: { marginRight: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#10b981', borderColor: '#10b981' },
  checkmark: { color: '#fff', fontSize: 12, fontWeight: '700' },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#111', marginBottom: 6 },
  cardTitleDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '500' },
  priorityPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  priorityText: { fontSize: 11, fontWeight: '500', textTransform: 'capitalize' },
  dueDate: { fontSize: 11, color: '#9ca3af' },
  deleteBtn: { padding: 4 },
  deleteIcon: { fontSize: 13, color: '#d1d5db' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#374151' },
  emptySubtext: { fontSize: 13, color: '#9ca3af', marginTop: 4 },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  fabIcon: { fontSize: 28, color: '#fff', lineHeight: 32 },
});