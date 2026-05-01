import React, { useEffect } from "react";
import {
  Box,
  FormHelperText,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
  Paper,
  InputAdornment,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import LoadingButton from "@mui/lab/LoadingButton";

import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";

import {
  selectLoggedInAdmin, 
  loginAdminAsync, 
  selectAuthStatus,
  selectAuthErrors,
  resetAuthStatus,
} from "@/store/AuthSlice";
import { UI } from "@/theme/theme";

const Login = () => {
  const dispatch = useDispatch();
  const status = useSelector(selectAuthStatus);
  const error = useSelector(selectAuthErrors);
  const loggedInAdmin = useSelector(selectLoggedInAdmin);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    if (loggedInAdmin) {
      if (loggedInAdmin.role === "Admin" || loggedInAdmin.role === "SuperAdmin") {
        navigate("/");
      } else {
        toast.error("Unauthorized. Partner access required.");
      }
    }
  }, [loggedInAdmin, navigate]);

  useEffect(() => {
    if (status === "fulfilled" && loggedInAdmin) {
      toast.success(`Welcome back, ${loggedInAdmin.name}`);
      reset();
    }
  }, [status, loggedInAdmin, reset]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Login failed");
    }
    return () => {
      dispatch(resetAuthStatus());
    };
  }, [error, dispatch]);

  const handleLogin = (data) => {
    dispatch(loginAdminAsync(data));
  };

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        bgcolor: UI.bg,
      }}
    >
      {/* Left Side - Form */}
      <Box
        sx={{
          flex: { xs: 1, md: 0.5 },
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          p: 4,
          bgcolor: UI.cardBg,
          boxShadow: { md: "20px 0 40px rgba(0,0,0,0.03)" },
          zIndex: 1,
        }}
      >
        <Box width="100%" maxWidth={400}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Box display="flex" alignItems="center" gap={1.5} mb={4}>
              <Box sx={{ p: 1, bgcolor: UI.primary, borderRadius: 2, display: "flex" }}>
                <StorefrontRoundedIcon sx={{ color: "#fff" }} />
              </Box>
              <Typography variant="h5" fontWeight={800} color={UI.textMain} letterSpacing="-0.5px">
                PartnerHub
              </Typography>
            </Box>

            <Typography variant="h4" fontWeight={700} color={UI.textMain} mb={1} letterSpacing="-0.5px">
              Welcome back
            </Typography>
            <Typography variant="body1" color={UI.textSecondary} mb={5}>
              Please enter your details to sign in.
            </Typography>

            <Stack
              spacing={3}
              component="form"
              noValidate
              onSubmit={handleSubmit(handleLogin)}
            >
              <Box>
                <Typography variant="body2" fontWeight={600} color={UI.textMain} mb={1}>
                  Email Address
                </Typography>
                <TextField
                  fullWidth
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/, message: "Enter a valid email" },
                  })}
                  placeholder="Enter your email"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon sx={{ color: UI.textMuted }} fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
                {errors.email && <FormHelperText error>{errors.email.message}</FormHelperText>}
              </Box>

              <Box>
                <Typography variant="body2" fontWeight={600} color={UI.textMain} mb={1}>
                  Password
                </Typography>
                <TextField
                  type="password"
                  fullWidth
                  {...register("password", { required: "Password is required" })}
                  placeholder="••••••••"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon sx={{ color: UI.textMuted }} fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
                {errors.password && <FormHelperText error>{errors.password.message}</FormHelperText>}
                <Box textAlign="right" mt={1}>
                  <Typography
                    variant="body2"
                    component={Link}
                    to="/forgot-password"
                    sx={{ textDecoration: "none", color: UI.primary, fontWeight: 600, "&:hover": { color: UI.primaryHover } }}
                  >
                    Forgot password?
                  </Typography>
                </Box>
              </Box>

              <LoadingButton
                fullWidth
                size="large"
                sx={{ height: 48, bgcolor: UI.primary, fontWeight: 600, borderRadius: "10px", "&:hover": { bgcolor: UI.primaryHover } }}
                loading={status === "pending"}
                type="submit"
                variant="contained"
                disableElevation
              >
                Sign In
              </LoadingButton>
            </Stack>
          </motion.div>
        </Box>
      </Box>

      {/* Right Side - Graphic */}
      {!isMobile && (
        <Box
          sx={{
            flex: 0.5,
            bgcolor: UI.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 8,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Decorative Background Elements */}
          <Box sx={{ position: "absolute", width: "600px", height: "600px", borderRadius: "50%", background: `linear-gradient(135deg, ${UI.primary}20 0%, transparent 100%)`, top: "-10%", right: "-10%", filter: "blur(40px)" }} />
          <Box sx={{ position: "absolute", width: "400px", height: "400px", borderRadius: "50%", background: `linear-gradient(135deg, ${UI.secondary}20 0%, transparent 100%)`, bottom: "-10%", left: "-10%", filter: "blur(40px)" }} />
          
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <Paper elevation={0} sx={{ p: 4, borderRadius: "24px", bgcolor: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.8)", maxWidth: 500, textAlign: "center" }}>
              <Typography variant="h4" fontWeight={800} color={UI.textMain} mb={2}>
                Manage your store with precision.
              </Typography>
              <Typography variant="body1" color={UI.textSecondary}>
                Access comprehensive analytics, process orders faster, and scale your business globally.
              </Typography>
            </Paper>
          </motion.div>
        </Box>
      )}
    </Box>
  );
};

export default Login;
