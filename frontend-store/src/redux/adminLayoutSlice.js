import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// Banners operations
export const fetchAdminBanners = createAsyncThunk(
  'adminLayout/fetchBanners',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/layout/banners');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createBanner = createAsyncThunk(
  'adminLayout/createBanner',
  async (bannerData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/layout/banners', bannerData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateBanner = createAsyncThunk(
  'adminLayout/updateBanner',
  async ({ id, bannerData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/layout/banners/${id}`, bannerData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteBanner = createAsyncThunk(
  'adminLayout/deleteBanner',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/layout/banners/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Categories operations
export const fetchAdminCategories = createAsyncThunk(
  'adminLayout/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/categories');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createCategory = createAsyncThunk(
  'adminLayout/createCategory',
  async (categoryData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/categories', categoryData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateCategory = createAsyncThunk(
  'adminLayout/updateCategory',
  async ({ id, categoryData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/categories/${id}`, categoryData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'adminLayout/deleteCategory',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/categories/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const adminLayoutSlice = createSlice({
  name: 'adminLayout',
  initialState: {
    banners: [],
    categories: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearAdminLayoutError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Banners
      .addCase(fetchAdminBanners.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = action.payload;
      })
      .addCase(fetchAdminBanners.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      .addCase(createBanner.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createBanner.fulfilled, (state, action) => {
        state.loading = false;
        state.banners.push(action.payload);
      })
      .addCase(createBanner.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      .addCase(updateBanner.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateBanner.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.banners.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.banners[index] = action.payload;
        }
      })
      .addCase(updateBanner.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      .addCase(deleteBanner.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteBanner.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = state.banners.filter(b => b._id !== action.payload);
      })
      .addCase(deleteBanner.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Categories
      .addCase(fetchAdminCategories.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchAdminCategories.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createCategory.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories.push(action.payload);
      })
      .addCase(createCategory.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(updateCategory.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.categories.findIndex(c => c._id === action.payload._id);
        if (index !== -1) {
          state.categories[index] = action.payload;
        }
      })
      .addCase(updateCategory.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(deleteCategory.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = state.categories.filter(c => c._id !== action.payload);
      })
      .addCase(deleteCategory.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearAdminLayoutError } = adminLayoutSlice.actions;
export default adminLayoutSlice.reducer;
