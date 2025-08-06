import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'workout_count' | 'streak' | 'weight' | 'distance';
  target: number;
  current: number;
  startDate: string;
  endDate: string;
  createdBy: string;
  participants: string[];
  isActive: boolean;
  reward?: string;
}

interface ChallengesState {
  challenges: Challenge[];
  userChallenges: Challenge[];
  loading: boolean;
  error: string | null;
}

const initialState: ChallengesState = {
  challenges: [],
  userChallenges: [],
  loading: false,
  error: null,
};

// Helper functions
const loadChallenges = async () => {
  try {
    const stored = await AsyncStorage.getItem('challenges');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading challenges:', error);
    return [];
  }
};

const saveChallenges = async (challenges: Challenge[]) => {
  try {
    await AsyncStorage.setItem('challenges', JSON.stringify(challenges));
  } catch (error) {
    console.error('Error saving challenges:', error);
  }
};

// Async thunks
export const fetchChallenges = createAsyncThunk(
  'challenges/fetchChallenges',
  async () => {
    const challenges = await loadChallenges();
    return challenges;
  }
);

export const createChallenge = createAsyncThunk(
  'challenges/createChallenge',
  async (challengeData: Omit<Challenge, 'id' | 'current' | 'participants'>) => {
    const challenges = await loadChallenges();
    const newChallenge: Challenge = {
      ...challengeData,
      id: Date.now().toString(),
      current: 0,
      participants: [challengeData.createdBy],
    };
    
    const updatedChallenges = [...challenges, newChallenge];
    await saveChallenges(updatedChallenges);
    return newChallenge;
  }
);

export const joinChallenge = createAsyncThunk(
  'challenges/joinChallenge',
  async ({ challengeId, userId }: { challengeId: string; userId: string }) => {
    const challenges = await loadChallenges();
    const updatedChallenges = challenges.map((challenge: Challenge) => {
      if (challenge.id === challengeId && !challenge.participants.includes(userId)) {
        return { ...challenge, participants: [...challenge.participants, userId] };
      }
      return challenge;
    });
    
    await saveChallenges(updatedChallenges);
    return { challengeId, userId };
  }
);

export const updateChallengeProgress = createAsyncThunk(
  'challenges/updateProgress',
  async ({ challengeId, progress }: { challengeId: string; progress: number }) => {
    const challenges = await loadChallenges();
    const updatedChallenges = challenges.map((challenge: Challenge) => {
      if (challenge.id === challengeId) {
        return { ...challenge, current: Math.min(challenge.current + progress, challenge.target) };
      }
      return challenge;
    });
    
    await saveChallenges(updatedChallenges);
    return { challengeId, progress };
  }
);

const challengesSlice = createSlice({
  name: 'challenges',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChallenges.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchChallenges.fulfilled, (state, action) => {
        state.loading = false;
        state.challenges = action.payload;
        state.error = null;
      })
      .addCase(fetchChallenges.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch challenges';
      })
      .addCase(createChallenge.fulfilled, (state, action) => {
        state.challenges.push(action.payload);
        state.userChallenges.push(action.payload);
      })
      .addCase(joinChallenge.fulfilled, (state, action) => {
        const { challengeId, userId } = action.payload;
        const challenge = state.challenges.find(c => c.id === challengeId);
        if (challenge && !challenge.participants.includes(userId)) {
          challenge.participants.push(userId);
        }
      })
      .addCase(updateChallengeProgress.fulfilled, (state, action) => {
        const { challengeId, progress } = action.payload;
        const challenge = state.challenges.find(c => c.id === challengeId);
        if (challenge) {
          challenge.current = Math.min(challenge.current + progress, challenge.target);
        }
      });
  },
});

export const { clearError, setLoading } = challengesSlice.actions;
export default challengesSlice.reducer; 