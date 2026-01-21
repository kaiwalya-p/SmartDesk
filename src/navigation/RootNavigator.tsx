import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, View } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAppDispatch, useAppSelector } from '@/store';
import { setSession, fetchProfile } from '@/features/auth/authSlice';
import AuthNavigator from './AuthNavigator';
import AppDrawerNavigator from './AppDrawerNavigator';
import { useNotifications } from '@/hooks/useNotifications';

function AppWithNotifications() {
  useNotifications();
  return <AppDrawerNavigator />;
}

export default function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAppSelector((s) => s.auth);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      dispatch(setSession(session));
      if (session?.user) dispatch(fetchProfile(session.user.id));
    }).catch(console.error);

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        dispatch(setSession(session));
        if (session?.user) dispatch(fetchProfile(session.user.id));
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppWithNotifications /> : <AuthNavigator />}
    </NavigationContainer>
  );
}