import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TasksStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { createTask } from '@/features/tasks/tasksSlice';
import { Task } from '@/types';
import { scheduleTaskReminder } from '@/lib/notifications';
import { useTheme } from '@/hooks/useTheme';

type Props = { navigation: NativeStackNavigationProp<TasksStackParamList, 'CreateTask'> };

type FormData = { title: string; description?: string };

const schema: yup.ObjectSchema<FormData> = yup.object({
  title: yup.string().min(2, 'Min 2 characters').required('Title is required'),
  description: yup.string().optional(),
});

const STATUSES: Task['status'][] = ['todo', 'in_progress', 'done'];
const PRIORITIES: Task['priority'][] = ['low', 'medium', 'high'];
const STATUS_LABEL: Record<Task['status'], string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};
const PRIORITY_COLOR: Record<Task['priority'], string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
};

export default function CreateTaskScreen({ navigation }: Props) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { session } = useAppSelector((s) => s.auth);
  const { items: projects } = useAppSelector((s) => s.projects);
  const [status, setStatus] = useState<Task['status']>('todo');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [projectId, setProjectId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async ({ title, description }: FormData) => {
    if (!session?.user) return;
    setIsSubmitting(true);

    const result = await dispatch(createTask({
      title,
      description: description ?? '',
      status,
      priority,
      due_date: dueDate?.toISOString() ?? undefined,
      project_id: projectId ?? undefined,
      created_by: session.user.id,
    }));

    // Schedule reminder if due date was set
    if (dueDate && createTask.fulfilled.match(result)) {
      await scheduleTaskReminder(result.payload.id, title, dueDate);
    }

    setIsSubmitting(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

          {/* Title */}
          <Text style={styles.label}>Title *</Text>
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={[styles.input, errors.title && styles.inputError]}
                placeholder="What needs to be done?"
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
              />
            )}
          />
          {errors.title && <Text style={styles.errorText}>{errors.title.message}</Text>}

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add some details..."
                multiline
                numberOfLines={4}
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
              />
            )}
          />

          {/* Status */}
          <Text style={styles.label}>Status</Text>
          <View style={styles.pillRow}>
            {STATUSES.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.pill, status === s && styles.pillActive]}
                onPress={() => setStatus(s)}
              >
                <Text style={[styles.pillText, status === s && styles.pillTextActive]}>
                  {STATUS_LABEL[s]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Priority */}
          <Text style={styles.label}>Priority</Text>
          <View style={styles.pillRow}>
            {PRIORITIES.map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.pill,
                  priority === p && {
                    backgroundColor: PRIORITY_COLOR[p],
                    borderColor: PRIORITY_COLOR[p],
                  },
                ]}
                onPress={() => setPriority(p)}
              >
                <Text style={[styles.pillText, priority === p && { color: '#fff' }]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Due Date */}
          <Text style={styles.label}>Due Date (optional)</Text>
          <TouchableOpacity
            style={[
              styles.input,
              { justifyContent: 'center' },
              { borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
            ]}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={{ color: dueDate ? theme.colors.text : theme.colors.textTertiary, fontSize: 15 }}>
              {dueDate
                ? dueDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                : 'Select a due date'}
            </Text>
          </TouchableOpacity>

          {dueDate && (
            <TouchableOpacity onPress={() => setDueDate(null)} style={{ marginTop: 6 }}>
              <Text style={{ color: theme.colors.danger, fontSize: 13 }}>Clear date</Text>
            </TouchableOpacity>
          )}

          {showDatePicker && (
            <View style={[styles.datePickerContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              {(['Today', 'Tomorrow', 'In 3 days', 'Next week'] as const).map((label, i) => {
                const offsets = [0, 1, 3, 7];
                const date = new Date();
                date.setDate(date.getDate() + offsets[i]);
                date.setHours(17, 0, 0, 0);
                return (
                  <TouchableOpacity
                    key={label}
                    style={[styles.dateOption, { borderBottomColor: theme.colors.borderLight }]}
                    onPress={() => { setDueDate(date); setShowDatePicker(false); }}
                  >
                    <Text style={[styles.dateOptionLabel, { color: theme.colors.text }]}>{label}</Text>
                    <Text style={[styles.dateOptionValue, { color: theme.colors.textTertiary }]}>
                      {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity
                style={styles.dateOption}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={{ color: theme.colors.danger, fontWeight: '600', fontSize: 14 }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Project */}
          {projects.length > 0 && (
            <>
              <Text style={styles.label}>Project (optional)</Text>
              <View style={styles.pillRow}>
                <TouchableOpacity
                  style={[styles.pill, projectId === null && styles.pillActive]}
                  onPress={() => setProjectId(null)}
                >
                  <Text style={[styles.pillText, projectId === null && styles.pillTextActive]}>
                    None
                  </Text>
                </TouchableOpacity>
                {projects.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[styles.pill, projectId === p.id && styles.pillActive]}
                    onPress={() => setProjectId(p.id)}
                  >
                    <Text
                      style={[styles.pillText, projectId === p.id && styles.pillTextActive]}
                      numberOfLines={1}
                    >
                      {p.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.submitText}>Create Task</Text>}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingBottom: 40 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    backgroundColor: '#fafafa',
    color: '#111',
  },
  inputError: { borderColor: '#ef4444' },
  textArea: { height: 100, textAlignVertical: 'top' },
  errorText: { fontSize: 12, color: '#ef4444', marginTop: 4 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  pillActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  pillText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  pillTextActive: { color: '#fff' },
  submitBtn: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  datePickerContainer: {
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
    overflow: 'hidden',
  },
  dateOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
  },
  dateOptionLabel: { fontSize: 14, fontWeight: '500' },
  dateOptionValue: { fontSize: 13 },
});