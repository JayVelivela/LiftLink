import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { databaseService } from '../services/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearAllUserData } from './authSlice';

interface ExerciseSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

interface WorkoutExercise {
  id: string;
  name: string;
  sets: ExerciseSet[];
  notes?: string;
}

interface Workout {
  id: string;
  userId: string;
  name: string;
  date: string;
  duration: number;
  exercises: WorkoutExercise[];
  sets: number;
  completedSets: number;
  notes?: string;
  isPublic: boolean;
}

interface WorkoutState {
  workouts: Workout[];
  currentWorkout: Workout | null;
  loading: boolean;
  error: string | null;
  stats: {
    totalWorkouts: number;
    totalSets: number;
    currentStreak: number;
    personalRecords: Record<string, number>;
    lastWorkoutDate: string | null;
  };
}

const initialState: WorkoutState = {
  workouts: [],
  currentWorkout: null,
  loading: false,
  error: null,
  stats: {
    totalWorkouts: 0,
    totalSets: 0,
    currentStreak: 0,
    personalRecords: {},
    lastWorkoutDate: null,
  },
};

const loadStats = async (userId: string) => {
  try {
    const statsData = await AsyncStorage.getItem(`workoutStats_${userId}`);
    if (statsData) {
      return JSON.parse(statsData);
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
  return initialState.stats;
};

const saveStats = async (userId: string, stats: WorkoutState['stats']) => {
  try {
    await AsyncStorage.setItem(`workoutStats_${userId}`, JSON.stringify(stats));
  } catch (error) {
    console.error('Error saving stats:', error);
  }
};

const calculateStreak = (workouts: Workout[]): number => {
  if (workouts.length === 0) return 0;
  
  const sortedWorkouts = workouts
    .map(w => new Date(w.date))
    .sort((a, b) => b.getTime() - a.getTime());
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let streak = 0;
  let currentDate = today;
  
  for (const workoutDate of sortedWorkouts) {
    const workoutDay = new Date(workoutDate);
    workoutDay.setHours(0, 0, 0, 0);
    
    const diffTime = currentDate.getTime() - workoutDay.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) {
      streak++;
      currentDate = workoutDay;
    } else {
      break;
    }
  }
  
  return streak;
};

export const fetchWorkouts = createAsyncThunk(
  'workout/fetchWorkouts',
  async (userId: string, { rejectWithValue }) => {
    try {
      const workouts = await databaseService.getUserWorkouts(userId);
      const userStats = await databaseService.getUserStats(userId);
      
      const convertedWorkouts = workouts.map((w: any) => ({
        id: w.id,
        userId: w.user_id,
        name: w.name,
        date: w.created_at,
        duration: w.duration,
        exercises: w.exercises || [],
        sets: w.sets,
        completedSets: w.completed_sets,
        notes: w.notes,
        isPublic: w.is_public,
      }));
      
      const stats = userStats ? {
        totalWorkouts: userStats.total_workouts,
        totalSets: userStats.total_sets,
        currentStreak: userStats.current_streak,
        longestStreak: userStats.longest_streak,
        totalVolume: userStats.total_volume,
        personalRecords: {},
        lastWorkoutDate: userStats.updated_at,
      } : {
        totalWorkouts: convertedWorkouts.length,
        totalSets: convertedWorkouts.reduce((total: number, w: any) => total + (w.sets || 0), 0),
        currentStreak: calculateStreak(convertedWorkouts),
        longestStreak: 0,
        totalVolume: 0,
        personalRecords: {},
        lastWorkoutDate: convertedWorkouts.length > 0 ? convertedWorkouts[0].date : null,
      };
      
      await saveStats(userId, stats);
      
      return { workouts: convertedWorkouts, stats };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const saveWorkout = createAsyncThunk(
  'workout/saveWorkout',
  async (workout: Omit<Workout, 'id'>, { rejectWithValue, getState }) => {
    try {
      if (!workout.userId) {
        throw new Error('User ID is required to save workout');
      }
      
      const savedWorkout = await databaseService.saveWorkout(workout.userId, {
        name: workout.name,
        exercises: workout.exercises,
        duration: workout.duration,
        sets: workout.sets,
        completedSets: workout.completedSets,
      });

      if (!savedWorkout) {
        throw new Error('Failed to save workout');
      }

      const state = getState() as any;
      const currentStats = state.workout.stats;
      const newStats = {
        totalWorkouts: currentStats.totalWorkouts + 1,
        totalSets: currentStats.totalSets + workout.sets,
        currentStreak: currentStats.currentStreak,
        longestStreak: currentStats.longestStreak,
        totalVolume: currentStats.totalVolume,
        personalRecords: currentStats.personalRecords,
        lastWorkoutDate: workout.date,
      };

      await databaseService.updateUserStats(workout.userId, newStats);
      await saveStats(workout.userId, newStats);

      const convertedWorkout = {
        id: savedWorkout.id,
        userId: savedWorkout.user_id,
        name: savedWorkout.name,
        date: savedWorkout.created_at,
        duration: savedWorkout.duration,
        exercises: savedWorkout.exercises || [],
        sets: savedWorkout.sets,
        completedSets: savedWorkout.completed_sets,
        notes: savedWorkout.notes,
        isPublic: savedWorkout.is_public,
      };

      return { workout: convertedWorkout, stats: newStats };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const workoutSlice = createSlice({
  name: 'workout',
  initialState,
  reducers: {
    startWorkout: (state, action: PayloadAction<{ name: string; exercises: WorkoutExercise[]; startTime: string; userId: string }>) => {
      state.currentWorkout = {
        id: Date.now().toString(),
        userId: action.payload.userId, // Use real user ID
        name: action.payload.name,
        date: action.payload.startTime,
        duration: 0,
        exercises: action.payload.exercises,
        sets: 0,
        completedSets: 0,
        isPublic: true,
      };
    },
    addSet: (state, action: PayloadAction<{ exerciseId: string; set: ExerciseSet }>) => {
      if (state.currentWorkout) {
        const exercise = state.currentWorkout.exercises.find(e => e.id === action.payload.exerciseId);
        if (exercise) {
          exercise.sets.push(action.payload.set);
        }
      }
    },
    updateWorkoutName: (state, action: PayloadAction<string>) => {
      if (state.currentWorkout) {
        state.currentWorkout.name = action.payload;
      }
    },
    finishWorkout: (state, action: PayloadAction<Workout>) => {
      if (state.currentWorkout) {
        const workout = action.payload;
        state.workouts.unshift(workout);
        state.currentWorkout = null;
        
        state.stats.totalWorkouts += 1;
        state.stats.totalSets += workout.sets;
        state.stats.lastWorkoutDate = workout.date;
        state.stats.currentStreak = calculateStreak(state.workouts);
        
        saveStats(workout.userId, state.stats);
      }
    },
    clearCurrentWorkout: (state) => {
      state.currentWorkout = null;
    },
    updateStats: (state, action: PayloadAction<{ userId: string; stats: Partial<WorkoutState['stats']> }>) => {
      state.stats = { ...state.stats, ...action.payload.stats };
      saveStats(action.payload.userId, state.stats);
    },
    loadStatsFromStorage: (state, action: PayloadAction<WorkoutState['stats']>) => {
      state.stats = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkouts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkouts.fulfilled, (state, action) => {
        state.workouts = action.payload.workouts;
        state.stats = action.payload.stats;
        state.loading = false;
      })
      .addCase(fetchWorkouts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(saveWorkout.fulfilled, (state, action) => {
        state.workouts.unshift(action.payload.workout);
        state.stats = action.payload.stats;
      })
      .addCase(clearAllUserData, (state) => {
        return initialState;
      });
  },
});

export const {
  startWorkout,
  addSet,
  updateWorkoutName,
  finishWorkout,
  clearCurrentWorkout,
  updateStats,
  loadStatsFromStorage,
} = workoutSlice.actions;

export default workoutSlice.reducer; 