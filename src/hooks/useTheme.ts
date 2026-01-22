import { useColorScheme } from 'react-native';
import { useAppSelector } from '@/store';
import { lightTheme, darkTheme, AppTheme } from '@/constants/theme';

export function useTheme(): AppTheme {
  const mode = useAppSelector((s) => s.theme.mode);
  const systemScheme = useColorScheme();

  if (mode === 'dark') return darkTheme;
  if (mode === 'light') return lightTheme;
  return systemScheme === 'dark' ? darkTheme : lightTheme;
}