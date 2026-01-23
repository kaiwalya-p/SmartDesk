import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { ProjectsStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { deleteProject } from '@/features/projects/projectsSlice';
import { updateTask, deleteTask } from '@/features/tasks/tasksSlice';
import { Task } from '@/types';

type Props = {
  navigation: NativeStackNavigationProp<ProjectsStackParamList, 'ProjectDetail'>;
  route: RouteProp<ProjectsStackParamList, 'ProjectDetail'>;
};

const STATUS_COLOR: Record<Task['status'], string> = {
  todo: '#6366f1', in_progress: '#f59e0b', done: '#10b981',
};
const STATUS_LABEL: Record<Task['status'], string> = {
  todo: 'To Do', in_progress: 'In Progress', done: 'Done',
};
const PRIORITY_COLOR: Record<Task['priority'], string> = {
  high: '#ef4444', medium: '#f59e0b', low: '#10b981',
};

function TaskRow({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.taskRow}>
      <TouchableOpacity
        style={[styles.checkbox, task.status === 'done' && styles.checkboxDone]}
        onPress={onToggle}
      >
        {task.status === 'done' && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      <View style={styles.taskBody}>
        <Text
          style={[styles.taskTitle, task.status === 'done' && styles.taskTitleDone]}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        <View style={styles.taskMeta}>
          <View style={[styles.badge, { backgroundColor: STATUS_COLOR[task.status] + '20' }]}>
            <Text style={[styles.badgeText, { color: STATUS_COLOR[task.status] }]}>
              {STATUS_LABEL[task.status]}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: PRIORITY_COLOR[task.priority] + '20' }]}>
            <Text style={[styles.badgeText, { color: PRIORITY_COLOR[task.priority] }]}>
              {task.priority}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={onDelete}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.deleteIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function ProjectDetailScreen({ navigation, route }: Props) {
  const dispatch = useAppDispatch();
  const project = useAppSelector((s) =>
    s.projects.items.find((p) => p.id === route.params.projectId)
  );
  const allTasks = useAppSelector((s) => s.tasks.items);
  const tasks = allTasks.filter((t) => t.project_id === route.params.projectId);

  if (!project) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFound}>Project not found</Text>
      </View>
    );
  }

  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length > 0 ? doneCount / tasks.length : 0;

  const handleToggle = useCallback((task: Task) => {
    const next: Task['status'] = task.status === 'done' ? 'todo' : 'done';
    dispatch(updateTask({ id: task.id, updates: { status: next } }));
  }, [dispatch]);

  const handleDeleteTask = useCallback((taskId: string) => {
    dispatch(deleteTask(taskId));
  }, [dispatch]);

  const handleDeleteProject = () => {
    Alert.alert(
      'Delete Project',
      'This will delete the project. Tasks linked to it will remain but become unassigned.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await dispatch(deleteProject(project.id));
            navigation.goBack();
          },
        },
      ]
    );
  };

  const renderItem: ListRenderItem<Task> = useCallback(({ item }) => (
    <TaskRow
      task={item}
      onToggle={() => handleToggle(item)}
      onDelete={() => handleDeleteTask(item.id)}
    />
  ), [handleToggle, handleDeleteTask]);

  const keyExtractor = useCallback((item: Task) => item.id, []);

  const ListHeader = (
    <View>
      {/* Project info */}
      <View style={styles.infoCard}>
        <Text style={styles.projectName}>{project.name}</Text>
        {project.description ? (
          <Text style={styles.projectDesc}>{project.description}</Text>
        ) : null}

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#f59e0b' }]}>
              {tasks.filter((t) => t.status === 'in_progress').length}
            </Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#10b981' }]}>{doneCount}</Text>
            <Text style={styles.statLabel}>Done</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#6366f1' }]}>
              {Math.round(progress * 100)}%
            </Text>
            <Text style={styles.statLabel}>Complete</Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>

      {/* Tasks header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Tasks</Text>
        <Text style={styles.sectionCount}>{tasks.length}</Text>
      </View>
    </View>
  );

  const ListFooter = (
    <TouchableOpacity style={styles.deleteProjectBtn} onPress={handleDeleteProject}>
      <Text style={styles.deleteProjectText}>Delete Project</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={tasks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No tasks in this project yet</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { fontSize: 16, color: '#9ca3af' },
  list: { padding: 16, paddingBottom: 40 },

  infoCard: {
    backgroundColor: '#f9fafb', borderRadius: 14,
    padding: 16, marginBottom: 24,
  },
  projectName: { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 6 },
  projectDesc: { fontSize: 14, color: '#6b7280', lineHeight: 20, marginBottom: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700', color: '#111' },
  statLabel: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  progressTrack: {
    height: 6, backgroundColor: '#e5e7eb',
    borderRadius: 3, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#6366f1', borderRadius: 3 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#111' },
  sectionCount: {
    fontSize: 12, color: '#fff', backgroundColor: '#6366f1',
    borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2,
    overflow: 'hidden',
  },

  taskRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6',
  },
  checkbox: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: '#d1d5db',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  checkboxDone: { backgroundColor: '#10b981', borderColor: '#10b981' },
  checkmark: { color: '#fff', fontSize: 12, fontWeight: '700' },
  taskBody: { flex: 1 },
  taskTitle: { fontSize: 14, fontWeight: '500', color: '#111', marginBottom: 4 },
  taskTitleDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  taskMeta: { flexDirection: 'row', gap: 6 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '500', textTransform: 'capitalize' },
  deleteIcon: { fontSize: 13, color: '#d1d5db', padding: 4 },

  empty: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { fontSize: 14, color: '#9ca3af' },

  deleteProjectBtn: {
    marginTop: 32, padding: 14, borderRadius: 10,
    backgroundColor: '#fef2f2', alignItems: 'center',
  },
  deleteProjectText: { color: '#dc2626', fontWeight: '600', fontSize: 15 },
});