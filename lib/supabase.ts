// Import polyfill first - CRITICAL for React Native
import 'react-native-url-polyfill/auto';

import { createClient, SupabaseClient as SupabaseClientType } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Direct configuration - no environment variables needed
const SUPABASE_URL = 'https://erkzfovpbwqhcepggmgw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVya3pmb3ZwYndxaGNlcGdnbWd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyOTY2MDIsImV4cCI6MjA2ODg3MjYwMn0.rPyjy2PzG_0pZh19tcD5jCjtPD9x1oJTZdG3_GI7Juw';

console.log('🚀 Initializing Supabase with direct configuration...');
console.log('📍 URL:', SUPABASE_URL);
console.log('🔑 Key length:', SUPABASE_ANON_KEY.length, 'characters');

// Create the Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Use AsyncStorage for persistence
    storage: AsyncStorage,
    // Enable automatic token refresh
    autoRefreshToken: true,
    // Persist session across app restarts
    persistSession: true,
    // Don't detect session in URL (React Native doesn't use URLs for auth)
    detectSessionInUrl: false,
  },
  // Realtime configuration (optional)
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  // Global configuration
  global: {
    headers: {
      'X-Client-Info': 'workplus-mobile',
    },
  },
});

console.log('✅ Supabase client created successfully');

// Test connection
export const testSupabaseConnection = async (): Promise<boolean> => {
  try {
    console.log('🔍 Testing Supabase connection...');
    
    const { error } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1);

    if (error) {
      console.error('❌ Connection test failed:', error.message);
      return false;
    }

    console.log('✅ Supabase connection test successful');
    return true;
  } catch (error) {
    console.error('❌ Connection test error:', error);
    return false;
  }
};

// Types for our database schema
export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar?: string;
          friend_code?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          name: string;
          avatar?: string;
          friend_code?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          avatar?: string;
          friend_code?: string;
          updated_at?: string;
        };
      };
      workouts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          exercises: any; // JSON
          duration: number;
          sets: number;
          completed_sets: number;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          exercises: any;
          duration: number;
          sets: number;
          completed_sets: number;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          exercises?: any;
          duration?: number;
          sets?: number;
          completed_sets?: number;
          is_public?: boolean;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

// Export types for use in other files
export type WorkPlusSupabaseClient = SupabaseClientType<Database>;
export type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
export type Workout = Database['public']['Tables']['workouts']['Row'];

// Reset function for development
export const resetSupabaseClient = () => {
  console.log('🔄 Supabase client reset (no action needed with direct client)');
};

// Development connection test
if (__DEV__) {
  setTimeout(() => {
    testSupabaseConnection().then(success => {
      if (success) {
        console.log('🎉 Supabase is ready for development!');
      } else {
        console.log('⚠️  Supabase connection issues - check your database setup');
      }
    });
  }, 1000);
} 