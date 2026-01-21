import React, { useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView,
  Platform, ScrollView,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { signUp, clearError } from '@/features/auth/authSlice';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'SignUp'>;
};

const schema = yup.object({
  fullName: yup.string().min(2, 'Min 2 characters').required('Full name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(6, 'Min 6 characters').required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
});

type FormData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function SignUpScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  useEffect(() => { return () => { dispatch(clearError()); }; }, []);

  const onSubmit = ({ fullName, email, password }: FormData) => {
    dispatch(signUp({ fullName, email, password }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Get started with SmartDesk</Text>

        {error && <Text style={styles.errorBanner}>{error}</Text>}

        {(
          [
            { name: 'fullName', label: 'Full Name', placeholder: 'Jane Doe', secure: false, keyboard: 'default' },
            { name: 'email', label: 'Email', placeholder: 'you@example.com', secure: false, keyboard: 'email-address' },
            { name: 'password', label: 'Password', placeholder: '••••••••', secure: true, keyboard: 'default' },
            { name: 'confirmPassword', label: 'Confirm Password', placeholder: '••••••••', secure: true, keyboard: 'default' },
          ] as const
        ).map(({ name, label, placeholder, secure, keyboard }) => (
          <React.Fragment key={name}>
            <Text style={styles.label}>{label}</Text>
            <Controller
              control={control}
              name={name}
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput
                  style={[styles.input, errors[name] && styles.inputError]}
                  placeholder={placeholder}
                  secureTextEntry={secure}
                  autoCapitalize="none"
                  keyboardType={keyboard as any}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  value={value}
                />
              )}
            />
            {errors[name] && <Text style={styles.errorText}>{errors[name]?.message}</Text>}
          </React.Fragment>
        ))}

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        >
          {isLoading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>Create Account</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
          <Text style={styles.link}>Already have an account? Sign in</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: '700', color: '#111', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 32 },
  label: { fontSize: 14, fontWeight: '500', color: '#333', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 10,
    padding: 14, fontSize: 15, marginBottom: 4, backgroundColor: '#fafafa',
  },
  inputError: { borderColor: '#e53e3e' },
  errorText: { fontSize: 12, color: '#e53e3e', marginBottom: 12 },
  errorBanner: {
    backgroundColor: '#fff5f5', borderColor: '#fed7d7', borderWidth: 1,
    borderRadius: 8, padding: 12, color: '#c53030', marginBottom: 16, fontSize: 14,
  },
  button: {
    backgroundColor: '#6366f1', borderRadius: 10, padding: 16,
    alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { textAlign: 'center', color: '#6366f1', fontSize: 14 },
});