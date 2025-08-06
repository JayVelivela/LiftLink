import { supabase } from '../lib/supabase';
import { AuthError, Session, User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SignUpData {
  email: string;
  password: string;
  userData?: {
    name?: string;
    avatar?: string;
    [key: string]: any;
  };
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User | null;
  session: Session | null;
  error?: AuthError | null;
}

export class AuthService {
  // Sign up with email and password
  static async signUp({ email, password, userData }: SignUpData): Promise<AuthResponse> {
    try {
      console.log('🔄 Starting signup process...');

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: userData?.name || email.split('@')[0],
            ...userData,
          },
        },
      });

      if (error) {
        console.error('❌ Signup error:', error.message);
        return { user: null, session: null, error };
      }

      if (!data.user) {
        console.error('❌ No user returned from signup');
        return { 
          user: null, 
          session: null, 
          error: { 
            name: 'SignUpError',
            message: 'No user data returned'
          } as AuthError 
        };
      }

      console.log('✅ Signup successful');

      // If user is created, create user profile
      if (data.user && !error) {
        await AuthService.createUserProfile(data.user, userData);
      }

      return { 
        user: data.user, 
        session: data.session, 
        error: null 
      };

    } catch (error) {
      console.error('❌ Signup exception:', error);
      return { 
        user: null, 
        session: null, 
        error: error as AuthError 
      };
    }
  }

  // Sign in with email and password
  static async signIn({ email, password }: SignInData): Promise<AuthResponse> {
    try {
      console.log('🔄 Starting signin process...');

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Signin error:', error.message);
        return { user: null, session: null, error };
      }

      if (!data.user || !data.session) {
        console.error('❌ No user or session returned from signin');
        return { 
          user: null, 
          session: null, 
          error: { 
            name: 'SignInError',
            message: 'No user or session data returned'
          } as AuthError 
        };
      }

      console.log('✅ Signin successful');

      // Store user session info locally for offline access
      await AsyncStorage.setItem('last_user_email', email);

      return { 
        user: data.user, 
        session: data.session, 
        error: null 
      };

    } catch (error) {
      console.error('❌ Signin exception:', error);
      return { 
        user: null, 
        session: null, 
        error: error as AuthError 
      };
    }
  }

  // Sign out
  static async signOut(): Promise<{ error?: AuthError | null }> {
    try {
      console.log('🔄 Starting signout process...');

      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error('❌ Signout error:', error.message);
        return { error };
      }

      console.log('✅ Signout successful');

      // Clear local storage
      await AsyncStorage.removeItem('last_user_email');

      return { error: null };

    } catch (error) {
      console.error('❌ Signout exception:', error);
      return { error: error as AuthError };
    }
  }

  // Get current session
  static async getSession(): Promise<{ session: Session | null; error?: AuthError | null }> {
    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('❌ Get session error:', error.message);
        return { session: null, error };
      }

      return { session: data.session, error: null };

    } catch (error) {
      console.error('❌ Get session exception:', error);
      return { session: null, error: error as AuthError };
    }
  }

  // Get current user
  static async getCurrentUser(): Promise<{ user: User | null; error?: AuthError | null }> {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        console.error('❌ Get user error:', error.message);
        return { user: null, error };
      }

      return { user: data.user, error: null };

    } catch (error) {
      console.error('❌ Get user exception:', error);
      return { user: null, error: error as AuthError };
    }
  }

  // Create user profile in database
  private static async createUserProfile(user: User, userData?: any): Promise<void> {
    try {
      console.log('🔄 Creating user profile...');

      const { error } = await supabase
        .from('user_profiles')
        .insert({
          id: user.id,
          email: user.email!,
          name: userData?.name || user.email!.split('@')[0],
          avatar: userData?.avatar,
          friend_code: AuthService.generateFriendCode(),
        });

      if (error) {
        console.error('❌ Error creating user profile:', error.message);
        // Don't throw here - user is already created in auth
        return;
      }

      console.log('✅ User profile created successfully');

      // Create initial user settings
      await AuthService.createInitialUserSettings(user.id);

    } catch (error) {
      console.error('❌ Exception creating user profile:', error);
      // Don't throw here - user is already created in auth
    }
  }

  // Create initial user settings
  private static async createInitialUserSettings(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_settings')
        .insert({
          user_id: userId,
          dark_mode: true,
          push_notifications: true,
          profile_visibility: 'public',
          units: 'metric',
        });

      if (error) {
        console.error('❌ Error creating user settings:', error.message);
      } else {
        console.log('✅ Initial user settings created');
      }

    } catch (error) {
      console.error('❌ Exception creating user settings:', error);
    }
  }

  // Generate a unique friend code
  private static generateFriendCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // Password reset
  static async resetPassword(email: string): Promise<{ error?: AuthError | null }> {
    try {
      console.log('🔄 Sending password reset email...');

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'workplus://reset-password',
      });

      if (error) {
        console.error('❌ Password reset error:', error.message);
        return { error };
      }

      console.log('✅ Password reset email sent');
      return { error: null };

    } catch (error) {
      console.error('❌ Password reset exception:', error);
      return { error: error as AuthError };
    }
  }

  // Update user password
  static async updatePassword(newPassword: string): Promise<{ error?: AuthError | null }> {
    try {
      console.log('🔄 Updating password...');

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        console.error('❌ Password update error:', error.message);
        return { error };
      }

      console.log('✅ Password updated successfully');
      return { error: null };

    } catch (error) {
      console.error('❌ Password update exception:', error);
      return { error: error as AuthError };
    }
  }

  // Check if email exists
  static async checkEmailExists(email: string): Promise<boolean> {
    try {
      // This is a workaround since Supabase doesn't have a direct "check email" method
      // We can try to reset password - if email doesn't exist, it will fail silently
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      // If no error, email likely exists
      return !error;
    } catch (error) {
      console.error('Error checking email:', error);
      return false;
    }
  }
} 