import React, { useState, useEffect } from 'react';
import { View, Text, Button, Alert, StyleSheet } from 'react-native';
import { useSupabase } from '../../contexts/SupabaseContext';
import { AuthService } from '../../services/authService';
import { databaseService } from '../../services/database';

// Example 1: Authentication Component
export const AuthExample: React.FC = () => {
  const { user, session, loading, connected, signOut } = useSupabase();
  const [authLoading, setAuthLoading] = useState(false);

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      const result = await AuthService.signIn({
        email: 'test@example.com',
        password: 'password123',
      });

      if (result.error) {
        Alert.alert('Error', result.error.message);
      } else {
        Alert.alert('Success', 'Signed in successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUp = async () => {
    setAuthLoading(true);
    try {
      const result = await AuthService.signUp({
        email: 'newuser@example.com',
        password: 'password123',
        userData: {
          name: 'New User',
        },
      });

      if (result.error) {
        Alert.alert('Error', result.error.message);
      } else {
        Alert.alert('Success', 'Account created successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      Alert.alert('Success', 'Signed out successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading authentication state...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Authentication Example</Text>
      
      <Text>Connected to Supabase: {connected ? '✅' : '❌'}</Text>
      <Text>User: {user ? user.email : 'Not signed in'}</Text>
      <Text>Session: {session ? 'Active' : 'None'}</Text>
      
      <View style={styles.buttonContainer}>
        {!user ? (
          <>
            <Button 
              title="Sign In" 
              onPress={handleSignIn}
              disabled={authLoading}
            />
            <Button 
              title="Sign Up" 
              onPress={handleSignUp}
              disabled={authLoading}
            />
          </>
        ) : (
          <Button 
            title="Sign Out" 
            onPress={handleSignOut}
          />
        )}
      </View>
    </View>
  );
};

// Example 2: Database Operations Component
export const DatabaseExample: React.FC = () => {
  const { user, client } = useSupabase();
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch user workouts
  const fetchWorkouts = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const userWorkouts = await databaseService.getUserWorkouts(user.id);
      setWorkouts(userWorkouts);
    } catch (error) {
      console.error('Error fetching workouts:', error);
      Alert.alert('Error', 'Failed to fetch workouts');
    } finally {
      setLoading(false);
    }
  };

  // Save a new workout
  const saveWorkout = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const newWorkout = {
        name: 'Morning Run',
        exercises: [
          { name: 'Running', duration: 30, sets: 1 }
        ],
        duration: 30,
        sets: 1,
        completedSets: 1,
      };

      const result = await databaseService.saveWorkout(user.id, newWorkout);
      
      if (result) {
        Alert.alert('Success', 'Workout saved!');
        fetchWorkouts(); // Refresh the list
      } else {
        Alert.alert('Error', 'Failed to save workout');
      }
    } catch (error) {
      console.error('Error saving workout:', error);
      Alert.alert('Error', 'Failed to save workout');
    } finally {
      setLoading(false);
    }
  };

  // Direct Supabase query example
  const directQuery = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await client
        .from('workouts')
        .select('*')
        .eq('user_id', user.id)
        .limit(5);

      if (error) {
        Alert.alert('Error', error.message);
      } else {
        Alert.alert('Success', `Found ${data?.length || 0} workouts`);
      }
    } catch (error) {
      Alert.alert('Error', 'Query failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchWorkouts();
    }
  }, [user]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Please sign in to use database features</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Database Example</Text>
      
      <Text>Workouts: {workouts.length}</Text>
      
      <View style={styles.buttonContainer}>
        <Button 
          title="Fetch Workouts" 
          onPress={fetchWorkouts}
          disabled={loading}
        />
        <Button 
          title="Save New Workout" 
          onPress={saveWorkout}
          disabled={loading}
        />
        <Button 
          title="Direct Query" 
          onPress={directQuery}
          disabled={loading}
        />
      </View>
      
      {loading && <Text>Loading...</Text>}
    </View>
  );
};

// Example 3: Realtime Subscription Component
export const RealtimeExample: React.FC = () => {
  const { client, user } = useSupabase();
  const [messages, setMessages] = useState<string[]>([]);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (!user || !client) return;

    // Subscribe to workout changes
    const subscription = client
      .channel('workouts_channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workouts',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Realtime update:', payload);
          const newItem = payload.new as any;
          const oldItem = payload.old as any;
          setMessages(prev => [
            ...prev,
            `${payload.eventType}: ${newItem?.name || oldItem?.name || 'Unknown'}`
          ]);
        }
      )
      .subscribe((status) => {
        console.log('Subscription status:', status);
        setSubscribed(status === 'SUBSCRIBED');
      });

    return () => {
      subscription.unsubscribe();
    };
  }, [user, client]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Please sign in to use realtime features</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Realtime Example</Text>
      
      <Text>Subscription Status: {subscribed ? '🟢 Connected' : '🔴 Disconnected'}</Text>
      <Text>Recent Updates:</Text>
      
      {messages.slice(-5).map((message, index) => (
        <Text key={index} style={styles.message}>
          • {message}
        </Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
    margin: 10,
    borderRadius: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  buttonContainer: {
    marginTop: 10,
    gap: 10,
  },
  message: {
    fontSize: 12,
    color: '#666',
    marginLeft: 10,
  },
}); 