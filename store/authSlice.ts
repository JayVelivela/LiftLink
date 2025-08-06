import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

// Clear all user-specific data from AsyncStorage
const clearUserData = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const userDataKeys = keys.filter(key => 
      key.includes('workout') || 
      key.includes('friend') || 
      key.includes('settings') ||
      key.includes('user')
    );
    await AsyncStorage.multiRemove(userDataKeys);
  } catch (error) {
    console.error('Error clearing user data:', error);
  }
};

// Check existing session
export const checkSession = createAsyncThunk(
  'auth/checkSession',
  async (_, { rejectWithValue }) => {
    try {
      
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session check error:', error);
        return rejectWithValue(error.message);
      }
      
      if (session?.user) {
        
        // Get user profile from database
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        const userData: User = {
          id: session.user.id,
          email: session.user.email || '',
          name: profile?.name || session.user.user_metadata?.name || session.user.email?.split('@')[0],
          avatar: profile?.avatar || session.user.user_metadata?.avatar,
        };
        
        return userData;
      } else {
        await clearUserData();
        return null;
      }
    } catch (error: any) {
      console.error('Session check failed:', error);
      await clearUserData();
      return rejectWithValue(error.message);
    }
  }
);

// Sign up
export const signUp = createAsyncThunk(
  'auth/signUp',
  async (
    { email, password, userData }: { email: string; password: string; userData: { name: string } },
    { rejectWithValue }
  ) => {
    try {
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: userData.name,
          },
        },
      });

      if (error) {
        console.error('Sign up error:', error);
        return rejectWithValue(error.message);
      }

      if (data.user) {
        // Create user profile in database
        const { error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            id: data.user.id,
            email: data.user.email!,
            name: userData.name,
          });

        if (profileError) {
          console.error('Profile creation error:', profileError);
        }

        const user: User = {
          id: data.user.id,
          email: data.user.email || '',
          name: userData.name,
        };

        return user;
      }

      throw new Error('No user data returned');
    } catch (error: any) {
      console.error('Sign up failed:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Sign in
export const signIn = createAsyncThunk(
  'auth/signIn',
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        return rejectWithValue(error.message);
      }

      if (data.user) {
        // Get user profile from database
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        const userData: User = {
          id: data.user.id,
          email: data.user.email || '',
          name: profile?.name || data.user.user_metadata?.name || data.user.email?.split('@')[0],
          avatar: profile?.avatar || data.user.user_metadata?.avatar,
        };

        return userData;
      }

      throw new Error('No user data returned');
    } catch (error: any) {
      console.error('Sign in failed:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Sign out
export const signOut = createAsyncThunk(
  'auth/signOut',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Sign out error:', error);
        return rejectWithValue(error.message);
      }
      
      // Clear all user data
      await clearUserData();
      
      // Reset all slices to initial state
      dispatch(clearAllUserData());
      
      return null;
    } catch (error: any) {
      console.error('Sign out failed:', error);
      return rejectWithValue(error.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearAllUserData: (state) => {
      console.log('Clearing all user data from Redux store');
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check session
      .addCase(checkSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
        state.loading = false;
      })
      .addCase(checkSession.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = action.payload as string;
      })
      // Sign up
      .addCase(signUp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Sign in
      .addCase(signIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Sign out
      .addCase(signOut.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearAllUserData, setUser } = authSlice.actions;
export default authSlice.reducer; 