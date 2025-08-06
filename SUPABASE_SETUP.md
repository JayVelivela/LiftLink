# Supabase Setup Guide for WorkPlus

## 🔧 **Step-by-Step Configuration**

### **Step 1: Get Your Supabase Credentials**

1. **Go to your Supabase project:**
   - Visit [supabase.com](https://supabase.com)
   - Sign in to your account
   - Select your project (or create a new one)

2. **Find your API credentials:**
   - Go to **Settings** → **API**
   - Copy your **Project URL** (looks like: `https://abcdefghijklmnop.supabase.co`)
   - Copy your **anon/public key** (starts with: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### **Step 2: Create Environment File**

Create a `.env` file in the root directory (`LiftLink/.env`):

```bash
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-actual-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key

# App Configuration
EXPO_ROUTER_APP_ROOT=app
```

**Replace the values with your actual credentials from Step 1.**

### **Step 3: Set Up Database Tables**

Run these SQL commands in your Supabase SQL Editor:

```sql
-- Users table (extends Supabase auth)
CREATE TABLE public.user_profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT,
  avatar TEXT,
  friend_code TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Workouts table
CREATE TABLE public.workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  exercises JSONB,
  duration INTEGER,
  sets INTEGER,
  completed_sets INTEGER,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Friends table
CREATE TABLE public.friends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  friend_id UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Achievements table
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  earned_at TIMESTAMP DEFAULT NOW()
);

-- Row Level Security (RLS) policies
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view their own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Workouts policies
CREATE POLICY "Users can view public workouts" ON public.workouts
  FOR SELECT USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can insert their own workouts" ON public.workouts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own workouts" ON public.workouts
  FOR UPDATE USING (auth.uid() = user_id);

-- Friends policies
CREATE POLICY "Users can view their friends" ON public.friends
  FOR SELECT USING (auth.uid() = user_id OR auth.uid() = friend_id);

CREATE POLICY "Users can insert friend requests" ON public.friends
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their friend requests" ON public.friends
  FOR UPDATE USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- Achievements policies
CREATE POLICY "Users can view public achievements" ON public.achievements
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own achievements" ON public.achievements
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

### **Step 4: Enable Authentication**

1. **Go to Authentication settings:**
   - In your Supabase dashboard, go to **Authentication** → **Settings**

2. **Configure email auth:**
   - Enable "Enable email confirmations" (optional)
   - Set your site URL to `http://localhost:8081` for development

3. **Add redirect URLs:**
   - Add `http://localhost:8081` for development
   - Add your production URL when ready

### **Step 5: Test the Connection**

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the app:**
   ```bash
   ./start-fixed.sh
   ```

3. **Test authentication:**
   - Try to sign up with a new account
   - Check your Supabase dashboard to see if the user was created

### **Step 6: Verify Database Connection**

Check your Supabase dashboard:
- **Authentication** → **Users** - Should show new users
- **Table Editor** - Should show your tables
- **Logs** - Should show API calls

## 🔍 **Troubleshooting**

### **Common Issues:**

1. **"Invalid API key" error:**
   - Double-check your anon key
   - Make sure you copied the full key

2. **"URL.protocol" error:**
   - Run `./start-fixed.sh` to install polyfills
   - The app will fall back to mock data if needed

3. **Authentication not working:**
   - Check your redirect URLs in Supabase
   - Verify RLS policies are set up correctly

4. **Tables not found:**
   - Run the SQL commands in Step 3
   - Check the Table Editor in Supabase

## ✅ **Verification Checklist**

- [ ] Environment file created with correct credentials
- [ ] Database tables created
- [ ] RLS policies enabled
- [ ] Authentication configured
- [ ] App starts without errors
- [ ] User registration works
- [ ] Data appears in Supabase dashboard

## 🚀 **Next Steps**

Once Supabase is connected:
1. **Test all features** - Workout logging, social features, etc.
2. **Deploy to production** - Update environment variables
3. **Monitor usage** - Check Supabase dashboard for analytics

Your WorkPlus app will now have a real backend! 🎉 