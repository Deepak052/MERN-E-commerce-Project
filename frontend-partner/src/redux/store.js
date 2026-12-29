import { configureStore } from '@reduxjs/toolkit';
import vendorAuthReducer from './vendorAuthSlice';
import vendorProductReducer from './vendorProductSlice';
import vendorOrderReducer from './vendorOrderSlice';

export const store = configureStore({
  reducer: {
    auth: vendorAuthReducer,
    vendorProducts: vendorProductReducer,
    vendorOrders: vendorOrderReducer,
  },
});
