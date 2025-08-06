import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearAllUserData } from './authSlice';

interface ProfileInfo {
  name: string;
  email: string;
  photo: string | null;
  fitnessGoals: string[];
  bio: string;
}

interface AppSettings {
  pushNotifications: boolean;
  darkMode: boolean;
  units: 'lbs' | 'kg';
  workoutReminders: string;
  workoutRemindersEnabled: boolean;
}

interface PrivacySettings {
  profileVisibility: 'public' | 'private';
  allowFriendRequests: boolean;
  showWorkoutsToFriends: boolean;
}

interface SettingsState {
  profile: ProfileInfo;
  app: AppSettings;
  privacy: PrivacySettings;
  stats: {
    streak: number;
    totalWorkouts: number;
    totalSets: number;
  };
}

const initialState: SettingsState = {
  profile: {
    name: 'User',
    email: '',
    photo: null,
    fitnessGoals: ['Build Strength', 'Lose Weight'],
    bio: 'Fitness Enthusiast',
  },
  app: {
    pushNotifications: true,
    darkMode: false,
    units: 'lbs',
    workoutReminders: '9:00 AM',
    workoutRemindersEnabled: true,
  },
  privacy: {
    profileVisibility: 'public',
    allowFriendRequests: true,
    showWorkoutsToFriends: true,
  },
  stats: {
    streak: 7,
    totalWorkouts: 24,
    totalSets: 156,
  },
};

// Load settings from AsyncStorage
const loadSettings = async () => {
  try {
    const settingsData = await AsyncStorage.getItem('userSettings');
    if (settingsData) {
      const savedSettings = JSON.parse(settingsData);
      return { ...initialState, ...savedSettings };
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
  return initialState;
};

// Save settings to AsyncStorage
const saveSettings = async (settings: SettingsState) => {
  try {
    await AsyncStorage.setItem('userSettings', JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateProfile: (state, action: PayloadAction<Partial<ProfileInfo>>) => {
      state.profile = { ...state.profile, ...action.payload };
      saveSettings(state);
    },
    updateAppSettings: (state, action: PayloadAction<Partial<AppSettings>>) => {
      state.app = { ...state.app, ...action.payload };
      saveSettings(state);
    },
    updatePrivacySettings: (state, action: PayloadAction<Partial<PrivacySettings>>) => {
      state.privacy = { ...state.privacy, ...action.payload };
      saveSettings(state);
    },
    updateStats: (state, action: PayloadAction<Partial<SettingsState['stats']>>) => {
      state.stats = { ...state.stats, ...action.payload };
      saveSettings(state);
    },
    togglePushNotifications: (state) => {
      state.app.pushNotifications = !state.app.pushNotifications;
      saveSettings(state);
    },
    toggleDarkMode: (state) => {
      state.app.darkMode = !state.app.darkMode;
      saveSettings(state);
    },
    toggleWorkoutReminders: (state) => {
      state.app.workoutRemindersEnabled = !state.app.workoutRemindersEnabled;
      saveSettings(state);
    },
    toggleProfileVisibility: (state) => {
      state.privacy.profileVisibility = state.privacy.profileVisibility === 'public' ? 'private' : 'public';
      saveSettings(state);
    },
    toggleFriendRequests: (state) => {
      state.privacy.allowFriendRequests = !state.privacy.allowFriendRequests;
      saveSettings(state);
    },
    toggleShowWorkoutsToFriends: (state) => {
      state.privacy.showWorkoutsToFriends = !state.privacy.showWorkoutsToFriends;
      saveSettings(state);
    },
    setUnits: (state, action: PayloadAction<'lbs' | 'kg'>) => {
      state.app.units = action.payload;
      saveSettings(state);
    },
    setWorkoutReminders: (state, action: PayloadAction<string>) => {
      state.app.workoutReminders = action.payload;
      saveSettings(state);
    },
    loadSettingsFromStorage: (state, action: PayloadAction<SettingsState>) => {
      return { ...state, ...action.payload };
    },
    initializeSettings: (state, action: PayloadAction<{ email: string; name: string; theme: 'light' | 'dark' }>) => {
      state.profile.email = action.payload.email;
      state.profile.name = action.payload.name;
      state.app.darkMode = action.payload.theme === 'dark';
      saveSettings(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(clearAllUserData, (state) => {
        return initialState;
      });
  },
});

export const {
  updateProfile,
  updateAppSettings,
  updatePrivacySettings,
  updateStats,
  togglePushNotifications,
  toggleDarkMode,
  toggleWorkoutReminders,
  toggleProfileVisibility,
  toggleFriendRequests,
  toggleShowWorkoutsToFriends,
  setUnits,
  setWorkoutReminders,
  loadSettingsFromStorage,
  initializeSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer; 