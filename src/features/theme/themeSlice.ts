import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDispatch } from '@/store';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
}

const initialState: ThemeState = {
  mode: 'system',
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
  },
});

export const { setThemeMode } = themeSlice.actions;
export default themeSlice.reducer;

const THEME_KEY = 'smartdesk_theme';

export const loadTheme = () => async (dispatch: AppDispatch) => {
  const saved = await AsyncStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    dispatch(setThemeMode(saved));
  }
};

export const saveTheme = (mode: ThemeMode) => async (dispatch: AppDispatch) => {
  await AsyncStorage.setItem(THEME_KEY, mode);
  dispatch(setThemeMode(mode));
};