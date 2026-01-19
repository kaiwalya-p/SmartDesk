import { TextStyle, ViewStyle } from 'react-native';

export const palette = {
  indigo: '#6366f1',
  indigoLight: '#e0e7ff',
  green: '#10b981',
  amber: '#f59e0b',
  red: '#ef4444',
  redLight: '#fef2f2',
};

export const lightTheme = {
  dark: false,
  colors: {
    background: '#ffffff',
    surface: '#f9fafb',
    surfaceSecondary: '#f3f4f6',
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    text: '#111111',
    textSecondary: '#6b7280',
    textTertiary: '#9ca3af',
    textMuted: '#d1d5db',
    primary: palette.indigo,
    primaryLight: palette.indigoLight,
    success: palette.green,
    warning: palette.amber,
    danger: palette.red,
    dangerLight: palette.redLight,
    card: '#ffffff',
    tabBar: '#ffffff',
    header: '#ffffff',
  },
};

export const darkTheme = {
  dark: true,
  colors: {
    background: '#0f0f0f',
    surface: '#1a1a1a',
    surfaceSecondary: '#242424',
    border: '#2e2e2e',
    borderLight: '#1f1f1f',
    text: '#f3f4f6',
    textSecondary: '#9ca3af',
    textTertiary: '#6b7280',
    textMuted: '#374151',
    primary: '#818cf8',
    primaryLight: '#1e1b4b',
    success: '#34d399',
    warning: '#fbbf24',
    danger: '#f87171',
    dangerLight: '#2d1515',
    card: '#1a1a1a',
    tabBar: '#161616',
    header: '#161616',
  },
};

export type AppTheme = typeof lightTheme;