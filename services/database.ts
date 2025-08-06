import { supabase } from '../lib/supabase';

// Database service for user-specific data
export class DatabaseService {
  // User Profile Management
  async getUserProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error fetching user profile:', error);
      return null;
    }
  }

  async updateUserProfile(userId: string, profileData: any) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update(profileData)
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        console.error('Error updating user profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error updating user profile:', error);
      return null;
    }
  }

  // Workout Management
  async getUserWorkouts(userId: string) {
    try {
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user workouts:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Database error fetching user workouts:', error);
      return [];
    }
  }

  async saveWorkout(userId: string, workoutData: any) {
    try {
      const insertData = {
        user_id: userId,
        name: workoutData.name,
        exercises: workoutData.exercises,
        duration: workoutData.duration,
        sets: workoutData.sets,
        completed_sets: workoutData.completedSets,
        is_public: true,
      };

      const { data, error } = await supabase
        .from('workouts')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('Error saving workout:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error saving workout:', error);
      return null;
    }
  }

  // User Stats Management
  async getUserStats(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user stats:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error fetching user stats:', error);
      return null;
    }
  }

  async updateUserStats(userId: string, statsData: any) {
    try {
      const { data, error } = await supabase
        .from('user_stats')
        .upsert({
          user_id: userId,
          total_workouts: statsData.totalWorkouts,
          current_streak: statsData.currentStreak,
          longest_streak: statsData.longestStreak,
          total_volume: statsData.totalVolume,
          total_sets: statsData.totalSets,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error updating user stats:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error updating user stats:', error);
      return null;
    }
  }

  // Friends Management
  async getUserFriends(userId: string) {
    try {
      const { data, error } = await supabase
        .from('friends')
        .select(`
          *,
          friend_profiles:user_profiles!friends_friend_id_fkey(*)
        `)
        .eq('user_id', userId)
        .eq('status', 'accepted');

      if (error) {
        console.error('Error fetching user friends:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Database error fetching user friends:', error);
      return [];
    }
  }

  async sendFriendRequest(fromUserId: string, friendCode: string) {
    try {
      // First, find the user by friend code
      const { data: targetUser, error: findError } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('friend_code', friendCode)
        .single();

      if (findError || !targetUser) {
        throw new Error('User not found with this friend code');
      }

      // Check if request already exists
      const { data: existingRequest } = await supabase
        .from('friends')
        .select('*')
        .eq('user_id', fromUserId)
        .eq('friend_id', targetUser.id)
        .single();

      if (existingRequest) {
        throw new Error('Friend request already sent');
      }

      // Send friend request
      const { data, error } = await supabase
        .from('friends')
        .insert({
          user_id: fromUserId,
          friend_id: targetUser.id,
          status: 'pending',
        })
        .select()
        .single();

      if (error) {
        console.error('Error sending friend request:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error sending friend request:', error);
      throw error;
    }
  }

  // Achievements Management
  async getUserAchievements(userId: string) {
    try {
      const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .eq('user_id', userId)
        .order('earned_at', { ascending: false });

      if (error) {
        console.error('Error fetching user achievements:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Database error fetching user achievements:', error);
      return [];
    }
  }

  async addAchievement(userId: string, achievementData: any) {
    try {
      const { data, error } = await supabase
        .from('achievements')
        .insert({
          user_id: userId,
          type: achievementData.type,
          title: achievementData.title,
          description: achievementData.description,
          icon: achievementData.icon,
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding achievement:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error adding achievement:', error);
      return null;
    }
  }

  // Settings Management
  async getUserSettings(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user settings:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error fetching user settings:', error);
      return null;
    }
  }

  async updateUserSettings(userId: string, settingsData: any) {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .upsert({
          user_id: userId,
          dark_mode: settingsData.darkMode,
          push_notifications: settingsData.pushNotifications,
          profile_visibility: settingsData.profileVisibility,
          units: settingsData.units,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error updating user settings:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error updating user settings:', error);
      return null;
    }
  }
}

export const databaseService = new DatabaseService(); 