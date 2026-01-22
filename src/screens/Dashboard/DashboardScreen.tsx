import React, { useEffect, useCallback, useRef } from 'react';
import { useTheme } from '@/hooks/useTheme';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchTasks } from '@/features/tasks/tasksSlice';
import { fetchProjects } from '@/features/projects/projectsSlice';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Task } from '@/types';
import { Animated } from 'react-native';

const PRIORITY_COLOR: Record<Task['priority'], string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
};

const STATUS_LABEL: Record<Task['status'], string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

function StatCard({
  label, value, color, index,
}: {
  label: string; value: number; color: string; index: number;
}) {
  const theme = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY, index]);

  return (
    <Animated.View
      style={[
        styles.statCard,
        {
          borderTopColor: color,
          backgroundColor: theme.colors.surface,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Text style={[styles.statValue, { color: theme.colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.colors.textTertiary }]}>{label}</Text>
    </Animated.View>
  );
}

function TaskRow({ task }: { task: Task }) {
  return (
    <View style={styles.taskRow}>
      <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLOR[task.priority] }]} />
      <View style={styles.taskInfo}>
        <Text style={styles.taskTitle} numberOfLines={1}>{task.title}</Text>
        <Text style={styles.taskStatus}>{STATUS_LABEL[task.status]}</Text>
      </View>
      {task.due_date && (
        <Text style={styles.taskDue}>
          {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </Text>
      )}
    </View>
  );
}

export default function DashboardScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const { profile } = useAppSelector((s) => s.auth);
  const { items: tasks, isLoading: tasksLoading } = useAppSelector((s) => s.tasks);
  const { items: projects, isLoading: projectsLoading } = useAppSelector((s) => s.projects);

  const isRefreshing = tasksLoading || projectsLoading;

  const loadData = useCallback(() => {
    dispatch(fetchTasks());
    dispatch(fetchProjects());
  }, [dispatch]);

  useEffect(() => { loadData(); }, [loadData]);

  const todo = tasks.filter((t) => t.status === 'todo').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const highPriority = tasks.filter((t) => t.priority === 'high' && t.status !== 'done').length;
  const recentTasks = tasks.slice(0, 5);

  const projectTaskCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const t of tasks) {
      if (t.project_id) {
        counts[t.project_id] = (counts[t.project_id] || 0) + 1;
      }
    }
    return counts;
  }, [tasks]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={loadData} tintColor="#6366f1" />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.name}>{firstName} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.menuBtn}
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          >
            <View style={styles.menuLine} />
            <View style={[styles.menuLine, { width: 16 }]} />
            <View style={styles.menuLine} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsRow}>
          <StatCard label="To Do" value={todo} color="#6366f1" index={0} />
          <StatCard label="In Progress" value={inProgress} color="#f59e0b" index={1} />
          <StatCard label="Done" value={done} color="#10b981" index={2} />
          <StatCard label="High Priority" value={highPriority} color="#ef4444" index={3} />
        </View>

        {/* Projects summary */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Projects</Text>
          <Text style={styles.sectionCount}>{projects.length} total</Text>
        </View>
        {projects.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No projects yet</Text>
          </View>
        ) : (
          projects.slice(0, 3).map((project) => {
            const projectTaskCount = projectTaskCounts[project.id] || 0;
            return (
              <View key={project.id} style={styles.projectRow}>
                <View style={styles.projectDot} />
                <View style={styles.projectInfo}>
                  <Text style={styles.projectName} numberOfLines={1}>{project.name}</Text>
                  <Text style={styles.projectMeta}>{projectTaskCount} tasks</Text>
                </View>
              </View>
            );
          })
        )}

        {/* Recent tasks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Tasks</Text>
          <Text style={styles.sectionCount}>{tasks.length} total</Text>
        </View>
        {recentTasks.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No tasks yet — create your first one in Tasks</Text>
          </View>
        ) : (
          <View style={styles.taskList}>
            {recentTasks.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  greeting: { fontSize: 14, color: '#9ca3af' },
  name: { fontSize: 22, fontWeight: '700', color: '#111' },
  menuBtn: { padding: 8, gap: 5 },
  menuLine: { height: 2, width: 22, backgroundColor: '#374151', borderRadius: 2 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111', marginBottom: 12 },
  sectionCount: { fontSize: 13, color: '#9ca3af' },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 28 },
  statCard: {
    flex: 1, backgroundColor: '#f9fafb', borderRadius: 10,
    padding: 12, alignItems: 'center', borderTopWidth: 3,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }, android: { elevation: 1 } }),
  },
  statValue: { fontSize: 22, fontWeight: '700', color: '#111' },
  statLabel: { fontSize: 11, color: '#6b7280', marginTop: 2, textAlign: 'center' },

  projectRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  projectDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#6366f1', marginRight: 12 },
  projectInfo: { flex: 1 },
  projectName: { fontSize: 14, fontWeight: '500', color: '#111' },
  projectMeta: { fontSize: 12, color: '#9ca3af', marginTop: 2 },

  taskList: { borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#f3f4f6' },
  taskRow: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f9fafb' },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 14, fontWeight: '500', color: '#111' },
  taskStatus: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  taskDue: { fontSize: 12, color: '#6b7280', marginLeft: 8 },

  emptyBox: { backgroundColor: '#f9fafb', borderRadius: 10, padding: 20, alignItems: 'center', marginBottom: 20 },
  emptyText: { fontSize: 13, color: '#9ca3af', textAlign: 'center' },
});