import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const rawApiUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BASE_URL ||
  'http://localhost:5000/api/v1'
)
  .trim()
  .replace(/\/+$/, '');
const SERVER_ORIGIN = rawApiUrl.replace(/\/api(\/v\d+)?$/, '');

// Fetch the combined homepage layout (Banners + Categories)
export const fetchHomeLayout = createAsyncThunk(
  'layout/fetchHome',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${SERVER_ORIGIN}/api/layout/home`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

const layoutSlice = createSlice({
  name: 'layout',
  initialState: {
    promoBanners: [],
    navLinks: [],
    heroSliders: [],
    visualCategories: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomeLayout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHomeLayout.fulfilled, (state, action) => {
        state.loading = false;
        state.promoBanners = action.payload.promoBanners || [];
        state.navLinks = action.payload.navLinks || [];
        state.heroSliders = action.payload.heroSliders || [];
        state.visualCategories = action.payload.visualCategories || [];
      })
      .addCase(fetchHomeLayout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default layoutSlice.reducer;
