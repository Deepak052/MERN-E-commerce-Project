import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  selectLoggedInAdmin,
  logoutAsync,
} from "@/store/";
import { fetchAllCategoriesAsync } from "@/store/";
import { fetchAllBrandsAsync } from "@/store/";
import { fetchLoggedInUserByIdAsync } from "@/store/";

export const useFetchLoggedInUserDetails = () => {
  const loggedInUser = useSelector(selectLoggedInAdmin);
  const dispatch = useDispatch();

  useEffect(() => {
    // Note: Assuming Admins don't strictly use isVerified, or if they do, keep it.
    if (loggedInUser) {
      // 🚨 FIX: SECURITY Check using the 'role' string
      if (loggedInUser.role !== "Admin" && loggedInUser.role !== "SuperAdmin") {
        dispatch(logoutAsync());
        return;
      }

      // Fetch the full admin profile and global data needed for the dashboard
      dispatch(fetchLoggedInUserByIdAsync(loggedInUser._id));
      dispatch(fetchAllBrandsAsync());
      dispatch(fetchAllCategoriesAsync());
    }
  }, [loggedInUser, dispatch]);
};
