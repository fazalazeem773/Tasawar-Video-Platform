import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { channelAPI } from '../../services/api';

// Get channel
export const getChannel = createAsyncThunk(
  'channel/getChannel',
  async (id, { rejectWithValue }) => {
    try {
      const response = await channelAPI.getChannel(id);
      return response.data.channel;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch channel');
    }
  }
);

// Get channel videos
export const getChannelVideos = createAsyncThunk(
  'channel/getChannelVideos',
  async ({ id, params }, { rejectWithValue }) => {
    try {
      const response = await channelAPI.getChannelVideos(id, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch videos');
    }
  }
);

// Subscribe/unsubscribe
export const toggleSubscribe = createAsyncThunk(
  'channel/toggleSubscribe',
  async (id, { rejectWithValue }) => {
    try {
      const response = await channelAPI.subscribe(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to subscribe');
    }
  }
);

// Get subscriptions
export const getSubscriptions = createAsyncThunk(
  'channel/getSubscriptions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await channelAPI.getSubscriptions();
      return response.data.subscriptions;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch subscriptions');
    }
  }
);

const initialState = {
  currentChannel: null,
  channelVideos: [],
  subscriptions: [],
  pagination: null,
  loading: false,
  error: null
};

const channelSlice = createSlice({
  name: 'channel',
  initialState,
  reducers: {
    clearChannel: (state) => {
      state.currentChannel = null;
      state.channelVideos = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // Get channel
      .addCase(getChannel.pending, (state) => {
        state.loading = true;
      })
      .addCase(getChannel.fulfilled, (state, action) => {
        state.currentChannel = action.payload;
        state.loading = false;
      })
      .addCase(getChannel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get channel videos
      .addCase(getChannelVideos.fulfilled, (state, action) => {
        state.channelVideos = action.payload.videos;
        state.pagination = action.payload.pagination;
      })
      // Toggle subscribe
      .addCase(toggleSubscribe.fulfilled, (state, action) => {
        if (state.currentChannel) {
          state.currentChannel.isSubscribed = action.payload.isSubscribed;
          state.currentChannel.subscriberCount = action.payload.subscriberCount;
        }
      })
      // Get subscriptions
      .addCase(getSubscriptions.fulfilled, (state, action) => {
        state.subscriptions = action.payload;
      });
  }
});

export const { clearChannel } = channelSlice.actions;
export default channelSlice.reducer;
