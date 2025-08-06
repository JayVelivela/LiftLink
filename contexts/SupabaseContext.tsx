import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, testSupabaseConnection, WorkPlusSupabaseClient } from '../lib/supabase';
import { Session, User } from '@supabase/supabase-js';

interface SupabaseContextType {
  client: WorkPlusSupabaseClient | null;
  session: Session | null;
  user: User | null;
  loading: boolean;
  connected: boolean;
  error: string | null;
  signOut: () => Promise<void>;
  testConnection: () => Promise<boolean>;
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};

interface SupabaseProviderProps {
  children: React.ReactNode;
}

export const SupabaseProvider: React.FC<SupabaseProviderProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [client, setClient] = useState<WorkPlusSupabaseClient | null>(null);

  useEffect(() => {
    let mounted = true;
    let subscription: any = null;

    const initializeSupabase = async () => {
      try {
        // Try to get the Supabase client
        const supabaseClient = supabase;
        
        if (!supabaseClient) {
          throw new Error('Supabase client not available');
        }

        setClient(supabaseClient);

        // Test connection first
        const checkConnection = async () => {
          try {
            const isConnected = await testSupabaseConnection();
            if (mounted) {
              setConnected(isConnected);
            }
          } catch (error) {
            console.error('Error testing Supabase connection:', error);
            if (mounted) {
              setConnected(false);
              setError('Failed to connect to Supabase');
            }
          }
        };

        // Get initial session
        const getInitialSession = async () => {
          try {
            const { data: { session }, error } = await supabaseClient.auth.getSession();
            
            if (error) {
              console.error('Error getting session:', error);
              if (mounted) {
                setError(`Session error: ${error.message}`);
              }
            }

            if (mounted) {
              setSession(session);
              setUser(session?.user ?? null);
              setLoading(false);
            }
          } catch (error) {
            console.error('Error in getInitialSession:', error);
            if (mounted) {
              setLoading(false);
              setError(`Session initialization error: ${error}`);
            }
          }
        };

        // Set up auth state listener
        if (supabaseClient.auth && supabaseClient.auth.onAuthStateChange) {
          const { data: { subscription: authSubscription } } = supabaseClient.auth.onAuthStateChange(
            async (event, session) => {
              console.log('Auth state changed:', event, session?.user?.email);
              
              if (mounted) {
                setSession(session);
                setUser(session?.user ?? null);
                setLoading(false);
                setError(null); // Clear any previous errors on successful auth change
              }

              // Handle different auth events
              switch (event) {
                case 'SIGNED_IN':
                  console.log('✅ User signed in');
                  break;
                case 'SIGNED_OUT':
                  console.log('👋 User signed out');
                  break;
                case 'TOKEN_REFRESHED':
                  console.log('🔄 Token refreshed');
                  break;
                case 'USER_UPDATED':
                  console.log('👤 User updated');
                  break;
                case 'PASSWORD_RECOVERY':
                  console.log('🔑 Password recovery');
                  break;
              }
            }
          );
          subscription = authSubscription;
        }

        // Initialize
        await checkConnection();
        await getInitialSession();

      } catch (error) {
        console.error('Supabase initialization error:', error);
        if (mounted) {
          setError(`Supabase initialization failed: ${error}`);
          setLoading(false);
          setConnected(false);
        }
      }
    };

    initializeSupabase();

    // Cleanup function
    return () => {
      mounted = false;
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const handleSignOut = async () => {
    try {
      if (!client) {
        throw new Error('Supabase client not available');
      }

      setLoading(true);
      const { error } = await client.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
        throw error;
      }
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const contextValue: SupabaseContextType = {
    client,
    session,
    user,
    loading,
    connected,
    error,
    signOut: handleSignOut,
    testConnection: testSupabaseConnection,
  };

  return (
    <SupabaseContext.Provider value={contextValue}>
      {children}
    </SupabaseContext.Provider>
  );
}; 