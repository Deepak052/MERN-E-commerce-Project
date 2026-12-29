import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const createOrder = createAsyncThunk(
  'orders/create',
  async (orderData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/orders', orderData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createPaymentIntent = createAsyncThunk(
  'orders/paymentIntent',
  async (amount, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/orders/create-payment-intent', { amount });
      return data.clientSecret;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const payOrder = createAsyncThunk(
  'orders/pay',
  async ({ orderId, paymentResult }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/pay`, paymentResult);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  'orders/myOrders',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders/my-orders');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchAllOrders = createAsyncThunk(
  'orders/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    order: null,
    orders: [],
    clientSecret: null,
    loading: false,
    payLoading: false,
    error: null,
  },
  reducers: {
    clearOrderError: (state) => { state.error = null; },
    clearOrder: (state) => { state.order = null; state.clientSecret = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createOrder.fulfilled, (state, action) => { state.loading = false; state.order = action.payload; })
      .addCase(createOrder.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createPaymentIntent.pending, (state) => { state.loading = true; })
      .addCase(createPaymentIntent.fulfilled, (state, action) => { state.loading = false; state.clientSecret = action.payload; })
      .addCase(createPaymentIntent.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(payOrder.pending, (state) => { state.payLoading = true; })
      .addCase(payOrder.fulfilled, (state, action) => { state.payLoading = false; state.order = action.payload; })
      .addCase(payOrder.rejected, (state, action) => { state.payLoading = false; state.error = action.payload; })
      .addCase(fetchMyOrders.fulfilled, (state, action) => { state.orders = action.payload; })
      .addCase(fetchOrderById.fulfilled, (state, action) => { state.order = action.payload; })
      .addCase(fetchAllOrders.fulfilled, (state, action) => { state.orders = action.payload; });
  },
});

export const { clearOrderError, clearOrder } = orderSlice.actions;
export default orderSlice.reducer;
