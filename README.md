# WorkPlus - Social Fitness Network 🏋️‍♂️

A comprehensive social fitness app built with React Native, Expo, and Redux Toolkit. Connect with friends, track your workouts, and achieve your fitness goals together!

## ✨ Features

### 🎯 Core Functionality
- **Real-time Workout Logging** - Track exercises, sets, reps, and weights
- **Exercise Library** - 50+ exercises with form guides and tips
- **Social Feed** - Share workouts and achievements with friends
- **Friend System** - Add friends with unique friend codes
- **Achievement System** - Unlock badges and track progress
- **Leaderboards** - Compete with friends and community
- **Analytics Dashboard** - Visualize your progress and trends

### 🎨 User Experience
- **Dark/Light Mode** - Universal theme support across all screens
- **Responsive Design** - Optimized for iOS and Android
- **Smooth Animations** - Engaging user interactions
- **Offline Support** - Works without internet connection
- **Push Notifications** - Stay motivated with reminders

### 🔧 Technical Features
- **Redux Toolkit** - State management with async thunks
- **Supabase Integration** - Real-time database and authentication
- **AsyncStorage** - Local data persistence
- **TypeScript** - Type-safe development
- **Expo Router** - File-based navigation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd WorkPlus/LiftLink
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
# Use the robust startup script
./start-robust.sh

# Or manually
ulimit -n 10240
EXPO_ROUTER_APP_ROOT=app npx expo start --clear
```

4. **Run on device/simulator**
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Press `w` for Web Browser
- Scan QR code with Expo Go app

## 📱 App Structure

### Screens
- **Login/Signup** - Authentication with multi-step onboarding
- **Feed** - Social feed with workout posts and achievements
- **Log** - Comprehensive workout logging with exercise library
- **Analytics** - Progress tracking and data visualization
- **Leaderboard** - Community and friend rankings
- **Profile** - User settings, friends, and achievements

### Key Components
- **Exercise Library** - 50+ exercises with form guides
- **Workout Logger** - Real-time set tracking
- **Friend System** - Add and manage friends
- **Achievement System** - Gamification and motivation
- **Theme System** - Universal dark/light mode

## 🛠️ Development

### Project Structure
```
LiftLink/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation
│   ├── login.tsx          # Authentication
│   └── signup.tsx         # User registration
├── components/            # Reusable components
├── constants/             # App constants and data
│   ├── exercises.ts       # Exercise library
│   ├── motivation.ts      # Motivational quotes
│   └── supabase.ts        # Database configuration
├── contexts/              # React contexts
│   └── ThemeContext.tsx   # Theme management
├── store/                 # Redux store
│   ├── authSlice.ts       # Authentication state
│   ├── workoutSlice.ts    # Workout management
│   ├── friendsSlice.ts    # Friend system
│   ├── settingsSlice.ts   # User settings
│   └── store.ts           # Store configuration
├── hooks/                 # Custom hooks
└── assets/                # Images and fonts
```

### State Management
- **Redux Toolkit** for global state
- **AsyncStorage** for local persistence
- **Supabase** for backend data (with mock fallback)

### Key Features Implemented

#### 1. Enhanced Workout Logging
- Exercise library with 50+ exercises
- Real-time set tracking
- Form guides and tips
- Workout templates
- Progress tracking

#### 2. Social Features
- Friend system with unique codes
- Social feed with workout sharing
- Achievement sharing
- Community leaderboards

#### 3. Gamification
- Achievement system
- Streak tracking
- Personal records
- Progress badges

#### 4. User Experience
- Universal dark/light mode
- Smooth animations
- Responsive design
- Offline functionality

## 🔧 Configuration

### Supabase Setup (Optional)
1. Create a Supabase project
2. Update `constants/supabase.ts` with your credentials
3. Set up database tables (see schema below)

### Environment Variables
```bash
EXPO_ROUTER_APP_ROOT=app
```

## 📊 Database Schema

### Tables
```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar TEXT,
  friend_code TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Workouts table
CREATE TABLE workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  name TEXT NOT NULL,
  exercises JSONB,
  duration INTEGER,
  sets INTEGER,
  completed_sets INTEGER,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Friends table
CREATE TABLE friends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  friend_id UUID REFERENCES users(id),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Achievements table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  earned_at TIMESTAMP DEFAULT NOW()
);
```

## 🚀 Deployment

### App Store Preparation
1. Update app.json with your bundle identifier
2. Configure app icons and splash screens
3. Set up app store assets
4. Configure build settings

### Build Commands
```bash
# iOS build
npx expo build:ios

# Android build
npx expo build:android

# Web build
npx expo build:web
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

#### "EMFILE: too many open files" Error
```bash
# Increase file limit
ulimit -n 10240

# Clear caches
rm -rf node_modules/.cache .expo

# Restart with robust script
./start-robust.sh
```

#### Metro Bundler Issues
```bash
# Clear Metro cache
npx expo start --clear

# Reset Expo
npx expo install --fix
```

#### iOS Simulator Issues
```bash
# Use iOS-specific script
./start-ios.sh

# Or with tunnel
./start-ios-tunnel.sh
```

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Core workout logging
- ✅ Social features
- ✅ Achievement system
- ✅ Dark/light mode

### Phase 2 (Next)
- 🔄 Real-time notifications
- 🔄 Video exercise guides
- 🔄 Advanced analytics
- 🔄 Workout plans

### Phase 3 (Future)
- 📋 AI workout recommendations
- 📋 Wearable integration
- 📋 Nutrition tracking
- 📋 Community challenges

## 📞 Support

For support and questions:
- Email: support@workplus.app
- GitHub Issues: [Create an issue](https://github.com/your-repo/issues)

---

**Built with ❤️ using React Native, Expo, and Redux Toolkit**
