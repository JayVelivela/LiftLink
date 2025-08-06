# Quick Supabase Setup for WorkPlus

## Option 1: Free Supabase Setup (Recommended)

### Step 1: Create Supabase Account
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up for free (no credit card required)
3. Create a new project

### Step 2: Get Your Credentials
1. In your Supabase dashboard, go to Settings > API
2. Copy your:
   - Project URL (looks like: `https://abc123.supabase.co`)
   - Anon/Public Key (starts with `eyJ...`)

### Step 3: Update Your App
1. Open `lib/supabase.ts`
2. Replace these lines:
   ```typescript
   const supabaseUrl = 'https://your-project-ref.supabase.co';
   const supabaseAnonKey = 'your-anon-key-here';
   ```
   With your actual credentials:
   ```typescript
   const supabaseUrl = 'https://abc123.supabase.co'; // Your URL
   const supabaseAnonKey = 'eyJ...'; // Your key
   ```

### Step 4: Create Database Tables
1. In Supabase dashboard, go to Table Editor
2. Create these tables:

#### Users Table
```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email TEXT,
  name TEXT,
  avatar TEXT,
  friend_code TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Workouts Table
```sql
CREATE TABLE workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  name TEXT,
  exercises JSONB,
  duration INTEGER,
  sets INTEGER,
  completed_sets INTEGER,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Step 5: Set Row Level Security
1. In Supabase dashboard, go to Authentication > Policies
2. Enable RLS for both tables
3. Add policies to allow users to access their own data

## Option 2: Use Mock Database (Testing Only)

If you just want to test the app without setting up Supabase:

1. Keep the current setup - it will use mock data
2. The app will work but won't persist data between sessions

## Option 3: Alternative Free Databases

### Firebase (Google)
- Free tier: 1GB storage, 50k reads/day
- Good React Native support

### MongoDB Atlas
- Free tier: 512MB storage
- Good for JSON-like data

### PlanetScale (MySQL)
- Free tier: 1 database, 1 billion reads/month
- Serverless MySQL

## Need Help?

If you run into issues:
1. Check the console for error messages
2. Verify your Supabase URL and key are correct
3. Make sure the database tables are created
4. Check that RLS policies allow your operations

The app is currently using mock data, so it will work even without a real database! 