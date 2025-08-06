# 🚀 Production-Ready Supabase Setup Guide

This guide will walk you through setting up Supabase in your React Native Expo app in a production-ready way.

## 📋 Prerequisites

- Supabase account (free tier available)
- Expo CLI installed
- Node.js and npm/yarn

## 🔧 Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up/Sign in
3. Create a new project
4. Choose a database password (save it securely)
5. Wait for the project to be ready (~2 minutes)

## 🔑 Step 2: Get Your Credentials

1. In your Supabase dashboard, go to **Settings > API**
2. Copy these values:
   - **Project URL** (looks like: `https://abc123.supabase.co`)
   - **Anon/Public Key** (starts with `eyJ...`)

## 📁 Step 3: Environment Variables

Create a `.env` file in your project root (`LiftLink/.env`):

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **Important**: 
- Use `EXPO_PUBLIC_` prefix for environment variables in Expo
- Never commit your `.env` file to version control
- Add `.env` to your `.gitignore` file

## 🗄️ Step 4: Create Database Tables

In your Supabase dashboard, go to **SQL Editor** and run this SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar TEXT,
  friend_code TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workouts table
CREATE TABLE workouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  exercises JSONB DEFAULT '[]'::jsonb,
  duration INTEGER DEFAULT 0,
  sets INTEGER DEFAULT 0,
  completed_sets INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User stats table
CREATE TABLE user_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE UNIQUE,
  total_workouts INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_volume INTEGER DEFAULT 0,
  total_sets INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Friends table
CREATE TABLE friends (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  friend_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('pending', 'accepted', 'blocked')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

-- Achievements table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User settings table
CREATE TABLE user_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE UNIQUE,
  dark_mode BOOLEAN DEFAULT true,
  push_notifications BOOLEAN DEFAULT true,
  profile_visibility TEXT CHECK (profile_visibility IN ('public', 'friends', 'private')) DEFAULT 'public',
  units TEXT CHECK (units IN ('metric', 'imperial')) DEFAULT 'metric',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_workouts_user_id ON workouts(user_id);
CREATE INDEX idx_workouts_created_at ON workouts(created_at DESC);
CREATE INDEX idx_friends_user_id ON friends(user_id);
CREATE INDEX idx_achievements_user_id ON achievements(user_id);
CREATE INDEX idx_user_stats_user_id ON user_stats(user_id);
CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);

-- Functions for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workouts_updated_at BEFORE UPDATE ON workouts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_stats_updated_at BEFORE UPDATE ON user_stats FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_friends_updated_at BEFORE UPDATE ON friends FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_settings_updated_at BEFORE UPDATE ON user_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## 🔒 Step 5: Set Up Row Level Security (RLS)

In the SQL Editor, run these commands to enable security:

```sql
-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Workouts policies
CREATE POLICY "Users can view own workouts" ON workouts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view public workouts" ON workouts
  FOR SELECT USING (is_public = true);

CREATE POLICY "Users can manage own workouts" ON workouts
  FOR ALL USING (auth.uid() = user_id);

-- User stats policies
CREATE POLICY "Users can manage own stats" ON user_stats
  FOR ALL USING (auth.uid() = user_id);

-- Friends policies
CREATE POLICY "Users can view own friends" ON friends
  FOR SELECT USING (auth.uid() = user_id OR auth.uid() = friend_id);

CREATE POLICY "Users can manage own friend requests" ON friends
  FOR ALL USING (auth.uid() = user_id);

-- Achievements policies
CREATE POLICY "Users can view own achievements" ON achievements
  FOR ALL USING (auth.uid() = user_id);

-- User settings policies
CREATE POLICY "Users can manage own settings" ON user_settings
  FOR ALL USING (auth.uid() = user_id);
```

## 🧪 Step 6: Test Your Setup

1. Restart your Expo development server:
   ```bash
   cd LiftLink
   npx expo start --clear
   ```

2. Check the console logs for:
   ```
   🔄 Initializing Supabase client...
   ✅ Supabase client initialized successfully
   📍 Connected to: https://your-project.supabase.co
   ✅ Supabase connection test successful
   🚀 Supabase is ready for development
   ```

3. If you see errors, check:
   - Environment variables are correct
   - Supabase project is running
   - Database tables are created
   - Network connection is stable

## 📱 Step 7: Usage in Your App

### Basic Authentication
```typescript
import { AuthService } from '../services/authService';

// Sign up
const result = await AuthService.signUp({
  email: 'user@example.com',
  password: 'password123',
  userData: { name: 'John Doe' }
});

// Sign in
const result = await AuthService.signIn({
  email: 'user@example.com',
  password: 'password123'
});

// Sign out
await AuthService.signOut();
```

### Using Supabase Context
```typescript
import { useSupabase } from '../contexts/SupabaseContext';

function MyComponent() {
  const { user, session, client, connected } = useSupabase();

  // Direct database query
  const { data, error } = await client
    .from('workouts')
    .select('*')
    .eq('user_id', user?.id);

  return <div>User: {user?.email}</div>;
}
```

### Database Operations
```typescript
import { databaseService } from '../services/database';

// Save workout
const workout = await databaseService.saveWorkout(userId, {
  name: 'Morning Run',
  exercises: [{ name: 'Running', duration: 30 }],
  duration: 30,
  sets: 1,
  completedSets: 1
});

// Get user workouts
const workouts = await databaseService.getUserWorkouts(userId);
```

## 🔧 Production Considerations

### 1. Environment Management
```typescript
// For different environments
const config = {
  development: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL_DEV,
    supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY_DEV,
  },
  production: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL_PROD,
    supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY_PROD,
  }
};
```

### 2. Error Handling
```typescript
try {
  const result = await AuthService.signIn(credentials);
  if (result.error) {
    // Handle specific auth errors
    switch (result.error.message) {
      case 'Invalid login credentials':
        showError('Invalid email or password');
        break;
      case 'Email not confirmed':
        showError('Please check your email and confirm your account');
        break;
      default:
        showError('Login failed. Please try again.');
    }
  }
} catch (error) {
  // Handle network errors
  showError('Network error. Please check your connection.');
}
```

### 3. Offline Support
```typescript
// The setup already includes AsyncStorage for offline session persistence
// Additional offline data caching can be implemented as needed
```

## 🚀 Deployment Checklist

- [ ] Environment variables set in production
- [ ] Database migrations applied
- [ ] RLS policies tested
- [ ] Authentication flow tested
- [ ] Error handling implemented
- [ ] Performance optimized
- [ ] Security reviewed

## 🐛 Common Issues & Solutions

### "URL.protocol is not implemented"
- ✅ **Fixed**: Polyfill is imported first in `lib/supabase.ts`

### "Missing environment variables"
- Check `.env` file exists and uses `EXPO_PUBLIC_` prefix
- Restart Expo development server after adding variables

### "Connection test failed"
- Verify Supabase project is running
- Check URL and API key are correct
- Ensure network connectivity

### "RLS prevents access"
- Check your policies allow the operation
- Ensure user is authenticated for protected operations

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Expo Environment Variables](https://docs.expo.dev/guides/environment-variables/)
- [React Native AsyncStorage](https://react-native-async-storage.github.io/async-storage/)

## 🎯 What's Included

✅ **Singleton Supabase client** - No reinitalization issues  
✅ **TypeScript support** - Full type safety  
✅ **React Context** - Easy access throughout app  
✅ **Authentication service** - Sign up, sign in, sign out  
✅ **Database service** - CRUD operations  
✅ **Error handling** - Comprehensive error management  
✅ **Row Level Security** - Production-ready security  
✅ **Realtime subscriptions** - Live data updates  
✅ **Offline support** - Session persistence  
✅ **Production optimized** - Performance and security focused

Your Supabase integration is now production-ready! 🎉 