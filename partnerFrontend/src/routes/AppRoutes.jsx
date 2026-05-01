import { Route, Navigate, createBrowserRouter, createRoutesFromElements, RouterProvider } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAuthChecked } from "@/store/AuthSlice";
import { useAuthCheck } from "@/hooks/useAuthCheck";
import { useFetchLoggedInUserDetails } from "@/hooks/useFetchLoggedInUserDetails";

import { Protected } from "@/pages/Auth/components/Protected";
import AdminLayout from "@/layout/AdminLayout";

import Login from "@/pages/Auth/Login";
import { ForgotPassword } from "@/pages/Auth/ForgotPassword";
import { ResetPassword } from "@/pages/Auth/ResetPassword";

import DashboardView from "@/pages/Dashboard/DashboardView";
import OrderManagerView from "@/pages/Order/OrderManagerView";
import ProductManagerView from "@/pages/Products/ProductManagerView";
import CustomerManagerView from "@/pages/Customers/CustomerManagerView";
import { AddProduct } from "@/pages/Products/AddProduct";
import { ProductUpdate } from "@/pages/Products/ProductUpdate";
import { CustomerDetailView } from "@/pages/Customers/CustomerDetailView";
import BannerManagerView from "@/pages/Banners/BannerManagerView";
import { AddEditBannerView } from "@/pages/Banners/AddEditBannerView";
import BrandManagerView from "@/pages/Brands/BrandManagerView";
import { AddEditCategoryView } from "@/pages/Categories/AddEditCategoryView";
import CategoryManagerView from "@/pages/Categories/CategoryManagerView";
import AdminManagerView from "@/pages/Customers/AdminManagerView";
import { AddEditBrandView } from "@/pages/Brands/AddEditBrandView";
import { ProductDetailsView } from "@/pages/Products/ProductDetailsView";

export const AppRoutes = () => {
  const isAuthChecked = useSelector(selectIsAuthChecked);
  useAuthCheck();
  useFetchLoggedInUserDetails();

  const routes = createBrowserRouter(
    createRoutesFromElements(
      <>
        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:userId/:token" element={<ResetPassword />} />

        {/* PROTECTED ADMIN ROUTES */}
        <Route path="/" element={<Protected><AdminLayout activeTab="Dashboard"><DashboardView /></AdminLayout></Protected>} />
        
        <Route path="/products" element={<Protected><AdminLayout activeTab="Products"><ProductManagerView /></AdminLayout></Protected>} />
        <Route path="/products/add" element={<Protected><AdminLayout activeTab="Products"><AddProduct /></AdminLayout></Protected>} />
        <Route path="/products/edit/:id" element={<Protected><AdminLayout activeTab="Products"><ProductUpdate /></AdminLayout></Protected>} />
        <Route path="/products/view/:id" element={<Protected><AdminLayout activeTab="Products"><ProductDetailsView /></AdminLayout></Protected>} />

        <Route path="/orders" element={<Protected><AdminLayout activeTab="Orders"><OrderManagerView /></AdminLayout></Protected>} />
        
        <Route path="/customers" element={<Protected><AdminLayout activeTab="Customers"><CustomerManagerView /></AdminLayout></Protected>} />
        <Route path="/customers/:id" element={<Protected><AdminLayout activeTab="Customers"><CustomerDetailView /></AdminLayout></Protected>} />

        <Route path="/banners" element={<Protected><AdminLayout activeTab="Banners"><BannerManagerView /></AdminLayout></Protected>} />
        <Route path="/banners/add" element={<Protected><AdminLayout activeTab="Banners"><AddEditBannerView /></AdminLayout></Protected>} />
        <Route path="/banners/edit/:id" element={<Protected><AdminLayout activeTab="Banners"><AddEditBannerView /></AdminLayout></Protected>} />

        <Route path="/brands" element={<Protected><AdminLayout activeTab="Brands"><BrandManagerView /></AdminLayout></Protected>} />
        <Route path="/brands/add" element={<Protected><AdminLayout activeTab="Brands"><AddEditBrandView /></AdminLayout></Protected>} />
        <Route path="/brands/edit/:id" element={<Protected><AdminLayout activeTab="Brands"><AddEditBrandView /></AdminLayout></Protected>} />

        <Route path="/categories" element={<Protected><AdminLayout activeTab="Categories"><CategoryManagerView /></AdminLayout></Protected>} />
        <Route path="/categories/add" element={<Protected><AdminLayout activeTab="Categories"><AddEditCategoryView /></AdminLayout></Protected>} />
        <Route path="/categories/edit/:id" element={<Protected><AdminLayout activeTab="Categories"><AddEditCategoryView /></AdminLayout></Protected>} />

        <Route path="/admins" element={<Protected adminOnly={true}><AdminLayout activeTab="Admins"><AdminManagerView /></AdminLayout></Protected>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </>
    )
  );

  return isAuthChecked ? <RouterProvider router={routes} /> : null;
};
