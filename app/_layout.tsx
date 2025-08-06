import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import { SupabaseProvider } from '../contexts/SupabaseContext';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useRef } from 'react';
import { checkSession, clearAllUserData } from '../store/authSlice';
import { fetchWorkouts } from '../store/workoutSlice';
import { fetchFriends, fetchFriendRequests } from '../store/friendsSlice';
import { ThemeProvider } from '../contexts/ThemeContext';
import { View, Text } from 'react-native';
import type { AppDispatch } from '../store/store';

function AppContent() {
  const dispatch: AppDispatch = useDispatch();
  const auth = useSelector((state: any) => state.auth);
  const prevUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        dispatch(checkSession());
      } catch (error) {
        console.error('Error checking session:', error);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [dispatch]);

  useEffect(() => {
    const currentUserId = auth.user?.id || null;
    const prevUserId = prevUserIdRef.current;

    if (prevUserId !== currentUserId) {
      if (prevUserId !== null) {
        dispatch(clearAllUserData());
      }
      
      if (currentUserId) {
        setTimeout(() => {
          dispatch(fetchWorkouts(currentUserId));
          dispatch(fetchFriends(currentUserId));
          dispatch(fetchFriendRequests(currentUserId));
        }, 100);
      }
      
      prevUserIdRef.current = currentUserId;
    }
  }, [auth.user?.id, dispatch]);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="post-detail" options={{ headerShown: false }} />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SupabaseProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SupabaseProvider>
    </Provider>
  );
}
