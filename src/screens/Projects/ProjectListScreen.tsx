import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ProjectsStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchProjects, deleteProject } from '@/features/projects/projectsSlice';
import { Project } from '@/types';

type Props = {
  navigation: NativeStackNavigationProp<ProjectsStackParamList, 'ProjectList'>;
};

function ProjectCard({
  project,
  taskCount,
  doneCount,
  onPress,
  onDelete,
}: {
  project: Project;
  taskCount: number;
  doneCount: number;
  onPress: () => void;
  onDelete: () => void;
}) {
  const progress = taskCount > 0 ? doneCount / taskCount : 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardHeader}>
        <View style={styles.cardDot} />
        <Text style={styles.cardTitle} numberOfLines={1}>{project.name}</Text>
        <TouchableOpacity
          onPress={onDelete}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.deleteIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      {project.description ? (
        <Text style={styles.cardDesc} numberOfLines={2}>{project.description}</Text>
      ) : null}

      <View style={styles.cardFooter}>
        <Text style={styles.taskCount}>{taskCount} tasks · {doneCount} done</Text>
        <Text style={styles.progressLabel}>{Math.round(progress * 100)}%</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <Text style={styles.createdAt}>
        Created {new Date(project.created_at).toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric',
        })}
      </Text>
    </TouchableOpacity>
  );
}

export default function ProjectListScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { items: projects, isLoading } = useAppSelector((s) => s.projects);
  const { items: tasks } = useAppSelector((s) => s.tasks);

  useEffect(() => { dispatch(fetchProjects()); }, []);

  const getTaskCount = useCallback(
    (projectId: string) => tasks.filter((t) => t.project_id === projectId).length,
    [tasks]
  );
  const getDoneCount = useCallback(
    (projectId: string) => tasks.filter((t) => t.project_id === projectId && t.status === 'done').length,
    [tasks]
  );

  const renderItem: ListRenderItem<Project> = useCallback(({ item }) => (
    <ProjectCard
      project={item}
      taskCount={getTaskCount(item.id)}
      doneCount={getDoneCount(item.id)}
      onPress={() => navigation.navigate('ProjectDetail', { projectId: item.id })}
      onDelete={() => dispatch(deleteProject(item.id))}
    />
  ), [getTaskCount, getDoneCount, dispatch, navigation]);

  const keyExtractor = useCallback((item: Project) => item.id, []);

  if (isLoading && projects.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={projects}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={10}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No projects yet</Text>
            <Text style={styles.emptySubtext}>Tap + to create your first project</Text>
          </View>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateProject')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, paddingBottom: 100, gap: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  cardDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#6366f1', marginRight: 10,
  },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: '#111' },
  deleteBtn: { padding: 4 },
  deleteIcon: { fontSize: 13, color: '#d1d5db' },
  cardDesc: { fontSize: 13, color: '#6b7280', lineHeight: 19, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  taskCount: { fontSize: 12, color: '#9ca3af' },
  progressLabel: { fontSize: 12, color: '#6366f1', fontWeight: '600' },
  progressTrack: {
    height: 5, backgroundColor: '#f3f4f6',
    borderRadius: 3, overflow: 'hidden', marginBottom: 10,
  },
  progressFill: { height: '100%', backgroundColor: '#6366f1', borderRadius: 3 },
  createdAt: { fontSize: 11, color: '#d1d5db' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#374151' },
  emptySubtext: { fontSize: 13, color: '#9ca3af', marginTop: 4 },
  fab: {
    position: 'absolute', right: 20, bottom: 24,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center',
    elevation: 4, shadowColor: '#6366f1',
    shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
  },
  fabIcon: { fontSize: 28, color: '#fff', lineHeight: 32 },
});