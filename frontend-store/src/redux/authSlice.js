import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

let userFromStorage = null;
try {
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser && (parsedUser.accessToken || parsedUser.token)) {
      userFromStorage = parsedUser;
    } else {
      localStorage.removeItem('user');
    }
  }
} catch (error) {
  localStorage.removeItem('user');
}

// Async thunks
export const login = createAsyncThunk('auth/customerLogin', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/customer/login', credentials);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const vendorLoginAction = createAsyncThunk('auth/vendorLogin', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/partner/login', credentials);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const adminLoginAction = createAsyncThunk('auth/adminLogin', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/admin/login', credentials);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const superAdminLoginAction = createAsyncThunk('auth/superAdminLogin', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/superadmin/login', credentials);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const googleLogin = createAsyncThunk('auth/googleLogin', async (tokenData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/google', tokenData);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const customerRegister = createAsyncThunk('auth/customerRegister', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/customer/register', userData);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const vendorRegister = createAsyncThunk('auth/vendorRegister', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/vendor/register', userData);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const getProfile = createAsyncThunk('auth/getProfile', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/profile');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: userFromStorage,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      localStorage.removeItem('user');
    },
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const asyncCases = [login, vendorLoginAction, adminLoginAction, superAdminLoginAction, googleLogin, customerRegister, vendorRegister];
    asyncCases.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;
          state.user = action.payload;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload;
        });
    });

    // Preserve existing access/refresh tokens when refreshing profile data
    builder
      .addCase(getProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('user', JSON.stringify(state.user));
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, updateUser, clearError } = authSlice.actions;
export default authSlice.reducer;
