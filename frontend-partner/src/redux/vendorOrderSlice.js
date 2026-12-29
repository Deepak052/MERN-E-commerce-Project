import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchVendorOrders = createAsyncThunk(
  'vendorOrder/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      // Assuming a specific backend route to get orders relevant to a specific vendor
      const { data } = await api.get('/orders/vendor'); 
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateVendorOrderStatus = createAsyncThunk(
  'vendorOrder/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const vendorOrderSlice = createSlice({
  name: 'vendorOrder',
  initialState: {
    orders: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearVendorOrderError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchVendorOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchVendorOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateVendorOrderStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex((o) => o._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
      });
  },
});

export const { clearVendorOrderError } = vendorOrderSlice.actions;
export default vendorOrderSlice.reducer;
