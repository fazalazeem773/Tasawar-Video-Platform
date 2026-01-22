import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { videoAPI } from '../../services/api';

// Get videos
export const getVideos = createAsyncThunk(
  'video/getVideos',
  async (params, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getVideos(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch videos');
    }
  }
);

// Get single video
export const getVideo = createAsyncThunk(
  'video/getVideo',
  async (id, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getVideo(id);
      return response.data.video;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch video');
    }
  }
);

// Get trending videos
export const getTrending = createAsyncThunk(
  'video/getTrending',
  async (limit = 20, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getTrending(limit);
      return response.data.videos;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch trending');
    }
  }
);

// Get subscription feed
export const getFeed = createAsyncThunk(
  'video/getFeed',
  async (params, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getFeed(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch feed');
    }
  }
);

// Like video
export const likeVideo = createAsyncThunk(
  'video/like',
  async (id, { rejectWithValue }) => {
    try {
      const response = await videoAPI.like(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to like video');
    }
  }
);

// Dislike video
export const dislikeVideo = createAsyncThunk(
  'video/dislike',
  async (id, { rejectWithValue }) => {
    try {
      const response = await videoAPI.dislike(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to dislike video');
    }
  }
);

const initialState = {
  videos: [],
  currentVideo: null,
  trending: [],
  feed: [],
  pagination: null,
  loading: false,
  error: null
};

const videoSlice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    clearCurrentVideo: (state) => {
      state.currentVideo = null;
    },
    clearVideos: (state) => {
      state.videos = [];
      state.pagination = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get videos
      .addCase(getVideos.pending, (state) => {
        state.loading = true;
      })
      .addCase(getVideos.fulfilled, (state, action) => {
        state.videos = action.payload.videos;
        state.pagination = action.payload.pagination;
        state.loading = false;
      })
      .addCase(getVideos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get single video
      .addCase(getVideo.pending, (state) => {
        state.loading = true;
      })
      .addCase(getVideo.fulfilled, (state, action) => {
        state.currentVideo = action.payload;
        state.loading = false;
      })
      .addCase(getVideo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get trending
      .addCase(getTrending.fulfilled, (state, action) => {
        state.trending = action.payload;
      })
      // Get feed
      .addCase(getFeed.fulfilled, (state, action) => {
        state.feed = action.payload.videos;
        state.pagination = action.payload.pagination;
      })
      // Like video
      .addCase(likeVideo.fulfilled, (state, action) => {
        if (state.currentVideo) {
          state.currentVideo.likeCount = action.payload.likes;
          state.currentVideo.dislikeCount = action.payload.dislikes;
          state.currentVideo.userLiked = action.payload.userLiked;
          state.currentVideo.userDisliked = action.payload.userDisliked;
        }
      })
      // Dislike video
      .addCase(dislikeVideo.fulfilled, (state, action) => {
        if (state.currentVideo) {
          state.currentVideo.likeCount = action.payload.likes;
          state.currentVideo.dislikeCount = action.payload.dislikes;
          state.currentVideo.userLiked = action.payload.userLiked;
          state.currentVideo.userDisliked = action.payload.userDisliked;
        }
      });
  }
});

export const { clearCurrentVideo, clearVideos } = videoSlice.actions;
export default videoSlice.reducer;
