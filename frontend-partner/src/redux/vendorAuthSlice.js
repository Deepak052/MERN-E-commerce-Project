import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

let userFromStorage = null;
try {
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    const parsedUser = JSON.parse(storedUser);
    const token = parsedUser?.accessToken || parsedUser?.token;
    // Allow admin, employee, or superadmin roles in the admin panel
    if (parsedUser && token && ['admin', 'employee', 'superadmin'].includes(parsedUser.role)) {
      userFromStorage = parsedUser;
    } else {
      localStorage.removeItem('user');
    }
  }
} catch (error) {
  localStorage.removeItem('user');
}

export const vendorLogin = createAsyncThunk('auth/vendorLogin', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/admin/login', credentials);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const vendorRegister = createAsyncThunk('auth/vendorRegister', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/admin/register', userData);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const vendorLogout = createAsyncThunk('auth/vendorLogout', async (_, { getState }) => {
  try {
    const refreshToken = getState()?.auth?.user?.refreshToken;
    await api.post('/auth/logout', refreshToken ? { refreshToken } : {});
  } catch (err) {
    // Ignore error and proceed to clear local data
  }
  localStorage.removeItem('user');
  return null;
});

const vendorAuthSlice = createSlice({
  name: 'vendorAuth',
  initialState: {
    user: userFromStorage,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Logins
      .addCase(vendorLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(vendorLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(vendorLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Registrations
      .addCase(vendorRegister.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(vendorRegister.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(vendorRegister.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logouts
      .addCase(vendorLogout.fulfilled, (state) => {
        state.user = null;
        state.loading = false;
        state.error = null;
      });
  },
});

export const { clearError } = vendorAuthSlice.actions;
export default vendorAuthSlice.reducer;
