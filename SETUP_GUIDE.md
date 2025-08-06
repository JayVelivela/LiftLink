# 🚀 WorkPlus Setup Guide

## 📋 **Complete User-Specific Data Implementation**

### 🔧 **Step 1: Set Up Supabase Database**

1. **Go to your Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard
   - Select your WorkPlus project

2. **Run the Database Schema**
   - Go to **SQL Editor** in your Supabase dashboard
   - Copy and paste the entire contents of `database-schema.sql`
   - Click **Run** to create all tables and policies

3. **Verify Tables Created**
   - Go to **Table Editor**
   - You should see these tables:
     - `user_profiles`
     - `user_stats`
     - `workouts`
     - `friends`
     - `achievements`
     - `user_settings`

### 🔐 **Step 2: Test Authentication**

1. **Create Test Users**
   - Go to **Authentication > Users** in Supabase
   - Click **Add User**
   - Create a test user with email and password
   - Repeat for 2-3 test users

2. **Test Login**
   - Start your app: `npx expo start`
   - Try logging in with different test accounts
   - Each user should see their own data

### 📱 **Step 3: Test User-Specific Features**

#### **✅ What Should Work Now:**

1. **Authentication**
   - ✅ Real Supabase authentication
   - ✅ No fake login fallback
   - ✅ Each user has unique data

2. **User Profiles**
   - ✅ Each user has their own profile
   - ✅ Profile data is saved to database
   - ✅ Friend codes are unique per user

3. **Workouts**
   - ✅ Each user sees only their workouts
   - ✅ Workouts are saved to database
   - ✅ Stats are calculated per user

4. **Friends**
   - ✅ Friend requests are saved to database
   - ✅ Each user has their own friends list

5. **Settings**
   - ✅ Each user has their own settings
   - ✅ Dark mode preference is saved per user

### 🧪 **Step 4: Testing Checklist**

#### **Test with Multiple Users:**

1. **User A (test@user1.com)**
   - Log in
   - Add a workout
   - Change profile settings
   - Add a friend

2. **User B (test@user2.com)**
   - Log in
   - Verify you see different data
   - Add different workout
   - Verify settings are separate

3. **Switch Back to User A**
   - Log out and log back in
   - Verify your original data is still there
   - Verify User B's data is not visible

### 🔍 **Step 5: Debugging**

#### **If Authentication Fails:**

1. **Check Console Logs**
   ```
   Creating Supabase client...
   URL polyfill available: true
   TextEncoder available: true
   TextDecoder available: true
   Supabase client created successfully
   ```

2. **Check Supabase Connection**
   - Use the "Test Supabase Connection" button in login screen
   - Should show "Connection successful"

3. **Check Database Tables**
   - Verify all tables exist in Supabase Table Editor
   - Check RLS policies are enabled

#### **If Data is Shared Between Users:**

1. **Check User ID**
   - Each user should have a unique UUID
   - Check `auth.users` table in Supabase

2. **Check RLS Policies**
   - Verify Row Level Security is enabled
   - Check policies are correctly filtering by `auth.uid()`

### 🎯 **Expected Behavior:**

#### **✅ Each User Should Have:**

- **Unique Profile**: Name, avatar, friend code
- **Unique Workouts**: Only see their own workouts
- **Unique Stats**: Streaks, totals, personal records
- **Unique Friends**: Only their own friends list
- **Unique Settings**: Dark mode, notifications, etc.

#### **❌ What Should NOT Happen:**

- Users seeing each other's data
- Fake login working with invalid credentials
- Data persisting between different users
- Shared workout history

### 🚨 **Troubleshooting**

#### **"Authentication service not available"**
- Check Supabase URL and Anon Key in `constants/supabase.ts`
- Verify internet connection
- Check if Supabase project is active

#### **"User not found"**
- Verify user exists in Supabase Auth
- Check if user profile was created automatically
- Look for trigger function errors in Supabase logs

#### **"Permission denied"**
- Check RLS policies are correctly set up
- Verify user is authenticated
- Check if tables have proper permissions

### 📞 **Need Help?**

If you encounter issues:

1. **Share Console Logs** - Copy all console output
2. **Check Supabase Logs** - Go to Logs in Supabase dashboard
3. **Verify Database** - Check if tables and data exist
4. **Test Connection** - Use the test button in login screen

### 🎉 **Success Indicators**

You'll know it's working when:

- ✅ Different users see different data
- ✅ Invalid credentials show "Invalid login credentials"
- ✅ Valid credentials log in successfully
- ✅ Each user's data persists between app restarts
- ✅ No more shared data between users

---

**Ready to test? Start with Step 1 and let me know if you encounter any issues!** 🚀 