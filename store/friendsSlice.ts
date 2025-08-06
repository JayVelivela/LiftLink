import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearAllUserData } from './authSlice';

interface Friend {
  id: string;
  userId: string;
  friendId: string;
  friendName: string;
  friendEmail: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserEmail: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

interface FriendsState {
  friends: Friend[];
  friendRequests: FriendRequest[];
  friendCode: string;
  loading: boolean;
  error: string | null;
}

const initialState: FriendsState = {
  friends: [],
  friendRequests: [],
  friendCode: '',
  loading: false,
  error: null,
};

// Generate a unique friend code
const createFriendCode = (userId: string): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${userId.substring(0, 4)}${timestamp}${random}`.toUpperCase();
};

// Store friends data with user-specific keys
const storeFriendsData = async (userId: string, friends: Friend[], friendRequests: FriendRequest[]) => {
  try {
    await AsyncStorage.setItem(`friends_${userId}`, JSON.stringify(friends));
    await AsyncStorage.setItem(`friendRequests_${userId}`, JSON.stringify(friendRequests));
  } catch (error) {
    console.error('Error storing friends data:', error);
  }
};

// Load friends data for specific user
const loadFriendsData = async (userId: string) => {
  try {
    const friendsData = await AsyncStorage.getItem(`friends_${userId}`);
    const friendRequestsData = await AsyncStorage.getItem(`friendRequests_${userId}`);
    
    return {
      friends: friendsData ? JSON.parse(friendsData) : [],
      friendRequests: friendRequestsData ? JSON.parse(friendRequestsData) : [],
    };
  } catch (error) {
    console.error('Error loading friends data:', error);
    return { friends: [], friendRequests: [] };
  }
};

// Mock async thunks for friend operations
export const fetchFriends = createAsyncThunk(
  'friends/fetchFriends',
  async (userId: string, { rejectWithValue }) => {
    try {
      const data = await loadFriendsData(userId);
      return data.friends;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchFriendRequests = createAsyncThunk(
  'friends/fetchFriendRequests',
  async (userId: string, { rejectWithValue }) => {
    try {
      const data = await loadFriendsData(userId);
      return data.friendRequests;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendFriendRequest = createAsyncThunk(
  'friends/sendFriendRequest',
  async ({ fromUserId, friendCode }: { fromUserId: string; friendCode: string }, { rejectWithValue }) => {
    try {
      // Mock successful friend request
      const mockRequest: FriendRequest = {
        id: Date.now().toString(),
        fromUserId,
        fromUserName: 'Demo User',
        fromUserEmail: 'demo@example.com',
        toUserId: 'friend-user',
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      
      return mockRequest;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const acceptFriendRequest = createAsyncThunk(
  'friends/acceptFriendRequest',
  async (requestId: string, { rejectWithValue }) => {
    try {
      // Mock successful acceptance
      return requestId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const rejectFriendRequest = createAsyncThunk(
  'friends/rejectFriendRequest',
  async (requestId: string, { rejectWithValue }) => {
    try {
      // Mock successful rejection
      return requestId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const generateFriendCode = createAsyncThunk(
  'friends/generateFriendCode',
  async (userId: string, { rejectWithValue }) => {
    try {
      const code = createFriendCode(userId);
      await AsyncStorage.setItem('friendCode', code);
      return code;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const friendsSlice = createSlice({
  name: 'friends',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Friends
      .addCase(fetchFriends.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFriends.fulfilled, (state, action) => {
        state.friends = action.payload;
        state.loading = false;
      })
      .addCase(fetchFriends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Friend Requests
      .addCase(fetchFriendRequests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFriendRequests.fulfilled, (state, action) => {
        state.friendRequests = action.payload;
        state.loading = false;
      })
      .addCase(fetchFriendRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Send Friend Request
      .addCase(sendFriendRequest.pending, (state) => {
        state.loading = true;
      })
      .addCase(sendFriendRequest.fulfilled, (state, action) => {
        state.friendRequests.unshift(action.payload);
        state.loading = false;
      })
      .addCase(sendFriendRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Accept Friend Request
      .addCase(acceptFriendRequest.pending, (state) => {
        state.loading = true;
      })
      .addCase(acceptFriendRequest.fulfilled, (state, action) => {
        // This case is not directly applicable with mock data,
        // as the friend relationship is not stored in AsyncStorage.
        // For now, we'll just remove the request.
        state.friendRequests = state.friendRequests.filter(
          req => req.id !== action.payload
        );
        state.loading = false;
      })
      .addCase(acceptFriendRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Reject Friend Request
      .addCase(rejectFriendRequest.pending, (state) => {
        state.loading = true;
      })
      .addCase(rejectFriendRequest.fulfilled, (state, action) => {
        state.friendRequests = state.friendRequests.filter(
          req => req.id !== action.payload
        );
        state.loading = false;
      })
      .addCase(rejectFriendRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Generate Friend Code
      .addCase(generateFriendCode.pending, (state) => {
        state.loading = true;
      })
      .addCase(generateFriendCode.fulfilled, (state, action) => {
        state.friendCode = action.payload;
        state.loading = false;
      })
      .addCase(generateFriendCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(clearAllUserData, (state) => {
        return initialState;
      });
  },
});

export const { clearError, setLoading } = friendsSlice.actions;
export default friendsSlice.reducer; 