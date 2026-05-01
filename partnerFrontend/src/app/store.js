import { configureStore } from "@reduxjs/toolkit";
import AuthReducer from "@/store/";
import ProductReducer from "@/store/";
import BrandReducer from "@/store/";
import CategoryReducer from "@/store/";
import OrderReducer from "@/store/"
import UserReducer from "@/store/";
import BannerReducer from "@/store/";
import DashboardReducer from "@/store/";

// ❌ Removed CartSlice, WishlistSlice, AddressSlice, ReviewSlice

export const store = configureStore({
  reducer: {
    AuthSlice: AuthReducer,
    ProductSlice: ProductReducer,
    BrandSlice: BrandReducer,
    CategoriesSlice: CategoryReducer,
    OrderSlice: OrderReducer,
    UserSlice: UserReducer,
    BannerSlice: BannerReducer,
    DashboardSlice: DashboardReducer,
  },
});
