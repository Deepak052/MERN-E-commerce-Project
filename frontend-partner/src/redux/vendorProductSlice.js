import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchVendorProducts = createAsyncThunk('vendorProducts/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/vendors/products'); // Assumes protected backend route
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const createVendorProduct = createAsyncThunk('vendorProducts/create', async (productData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/products', productData);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateVendorProduct = createAsyncThunk(
  'vendorProducts/update',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/products/${id}`, productData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteVendorProduct = createAsyncThunk(
  'vendorProducts/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/products/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const vendorProductSlice = createSlice({
  name: 'vendorProducts',
  initialState: {
    products: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchVendorProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data || action.payload || [];
      })
      .addCase(fetchVendorProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createVendorProduct.fulfilled, (state, action) => {
        const payloadData = action.payload.data || action.payload;
        state.products.push(payloadData);
      })
      .addCase(updateVendorProduct.fulfilled, (state, action) => {
        const payloadData = action.payload.data || action.payload;
        const index = state.products.findIndex((p) => p._id === payloadData._id);
        if (index !== -1) {
          state.products[index] = payloadData;
        }
      })
      .addCase(deleteVendorProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p._id !== action.payload);
      });
  },
});

export default vendorProductSlice.reducer;
