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
import { ProjectsStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { createProject } from '@/features/projects/projectsSlice';

type Props = {
  navigation: NativeStackNavigationProp<ProjectsStackParamList, 'CreateProject'>;
};

type FormData = { name: string; description?: string };

const schema: yup.ObjectSchema<FormData> = yup.object({
  name: yup.string().min(2, 'Min 2 characters').required('Project name is required'),
  description: yup.string().optional(),
});

export default function CreateProjectScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { session } = useAppSelector((s) => s.auth);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async ({ name, description }: FormData) => {
    if (!session?.user) return;
    setIsSubmitting(true);
    await dispatch(createProject({
      name,
      description: description ?? '',
      owner_id: session.user.id,
    }));
    setIsSubmitting(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.label}>Project Name *</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="e.g. Website Redesign"
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
              />
            )}
          />
          {errors.name && (
            <Text style={styles.errorText}>{errors.name.message}</Text>
          )}

          <Text style={styles.label}>Description</Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="What is this project about?"
                multiline
                numberOfLines={4}
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
              />
            )}
          />

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.submitText}>Create Project</Text>}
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
    fontSize: 13, fontWeight: '600',
    color: '#374151', marginBottom: 8, marginTop: 16,
  },
  input: {
    borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10,
    padding: 14, fontSize: 15, backgroundColor: '#fafafa', color: '#111',
  },
  inputError: { borderColor: '#ef4444' },
  textArea: { height: 120, textAlignVertical: 'top' },
  errorText: { fontSize: 12, color: '#ef4444', marginTop: 4 },
  submitBtn: {
    backgroundColor: '#6366f1', borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 32,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});