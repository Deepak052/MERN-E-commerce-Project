import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import productReducer from './productSlice';
import cartReducer from './cartSlice';
import orderReducer from './orderSlice';
import wishlistReducer from './wishlistSlice';
import layoutReducer from './layoutSlice';
import adminLayoutReducer from './adminLayoutSlice';
import adminUsersReducer from './adminUsersSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    orders: orderReducer,
    wishlist: wishlistReducer,
    layout: layoutReducer,
    adminLayout: adminLayoutReducer,
    adminUsers: adminUsersReducer,
  },
});

export default store;
