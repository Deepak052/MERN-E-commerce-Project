import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Paper, Stack, IconButton, Button, Menu, MenuItem, Typography, Avatar, Divider, ListItemIcon, Box, Tooltip
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import MenuOpenRoundedIcon from "@mui/icons-material/MenuOpenRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import BrandingWatermarkRoundedIcon from "@mui/icons-material/BrandingWatermarkRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";

import { UI } from "@/theme/theme";
import { logoutAsync, selectLoggedInAdmin } from "@/store/AuthSlice";

const AdminTopbar = ({ activeTab, isMobile, sidebarOpen, setSidebarOpen }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectLoggedInAdmin);

  const [createAnchorEl, setCreateAnchorEl] = useState(null);
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);

  const handleCreateClick = (event) => setCreateAnchorEl(event.currentTarget);
  const handleCreateClose = () => setCreateAnchorEl(null);

  const handleProfileClick = (event) => setProfileAnchorEl(event.currentTarget);
  const handleProfileClose = () => setProfileAnchorEl(null);

  const handleLogout = () => {
    dispatch(logoutAsync());
    handleProfileClose();
  };

  return (
    <Paper
      elevation={0}
      sx={{
        height: 70,
        borderBottom: UI.border,
        display: "flex",
        alignItems: "center",
        px: { xs: 2, md: 4 },
        justifyContent: "space-between",
        borderRadius: 0,
        position: "sticky",
        top: 0,
        zIndex: 1100,
        bgcolor: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* LEFT SECTION */}
      <Stack direction="row" alignItems="center" spacing={2}>
        <Tooltip title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}>
          <IconButton 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            sx={{ 
              color: UI.textSecondary,
              "&:hover": { bgcolor: "#f1f5f9" }
            }}
          >
            {sidebarOpen ? <MenuOpenRoundedIcon /> : <MenuRoundedIcon />}
          </IconButton>
        </Tooltip>
        
        <Typography 
          variant="h5" 
          fontWeight={700} 
          color={UI.textMain}
          sx={{ display: { xs: 'none', sm: 'block' } }}
        >
          {activeTab}
        </Typography>
      </Stack>

      {/* RIGHT SECTION */}
      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={handleCreateClick}
          sx={{
            display: { xs: "none", md: "flex" },
            bgcolor: UI.primary,
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            "&:hover": { bgcolor: UI.primaryHover },
          }}
        >
          Create
        </Button>

        <IconButton sx={{ color: UI.textSecondary, "&:hover": { bgcolor: "#f1f5f9" } }}>
          <NotificationsNoneRoundedIcon />
        </IconButton>

        <Box sx={{ ml: 2, pl: 2, borderLeft: UI.border }}>
          <Tooltip title="Account settings">
            <IconButton onClick={handleProfileClick} sx={{ p: 0.5 }}>
              <Avatar
                sx={{
                  width: 38,
                  height: 38,
                  bgcolor: UI.primary,
                  fontSize: "1rem",
                  fontWeight: 600,
                  boxShadow: UI.softShadow
                }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
              </Avatar>
            </IconButton>
          </Tooltip>
        </Box>

        {/* CREATE DROPDOWN */}
        <Menu
          anchorEl={createAnchorEl}
          open={Boolean(createAnchorEl)}
          onClose={handleCreateClose}
          PaperProps={{
            elevation: 0,
            sx: {
              mt: 1.5,
              borderRadius: "12px",
              boxShadow: UI.shadow,
              border: UI.border,
              minWidth: 180,
            },
          }}
        >
          <MenuItem component={Link} to="/products/add" onClick={handleCreateClose} sx={{ py: 1.2, borderRadius: 1, mx: 1 }}>
            <ListItemIcon><Inventory2RoundedIcon fontSize="small" sx={{ color: UI.primary }} /></ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontWeight: 500 }}>New Product</ListItemText>
          </MenuItem>
          <MenuItem component={Link} to="/brands/add" onClick={handleCreateClose} sx={{ py: 1.2, borderRadius: 1, mx: 1 }}>
            <ListItemIcon><BrandingWatermarkRoundedIcon fontSize="small" sx={{ color: UI.primary }} /></ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontWeight: 500 }}>New Brand</ListItemText>
          </MenuItem>
          <MenuItem component={Link} to="/categories/add" onClick={handleCreateClose} sx={{ py: 1.2, borderRadius: 1, mx: 1 }}>
            <ListItemIcon><CategoryRoundedIcon fontSize="small" sx={{ color: UI.primary }} /></ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontWeight: 500 }}>New Category</ListItemText>
          </MenuItem>
        </Menu>

        {/* PROFILE DROPDOWN */}
        <Menu
          anchorEl={profileAnchorEl}
          open={Boolean(profileAnchorEl)}
          onClose={handleProfileClose}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          PaperProps={{
            elevation: 0,
            sx: {
              mt: 1.5,
              borderRadius: "12px",
              boxShadow: UI.shadow,
              border: UI.border,
              minWidth: 240,
            },
          }}
        >
          <Box sx={{ px: 2.5, py: 2 }}>
            <Typography variant="subtitle1" fontWeight={700} color={UI.textMain}>
              {user?.name || "Admin User"}
            </Typography>
            <Typography variant="body2" color={UI.textSecondary} noWrap>
              {user?.email || "admin@store.com"}
            </Typography>
          </Box>
          <Divider sx={{ mb: 1 }} />
          <MenuItem onClick={handleProfileClose} sx={{ py: 1.2, mx: 1, borderRadius: 1 }}>
            <ListItemIcon><AccountCircleRoundedIcon fontSize="small" sx={{ color: UI.textSecondary }} /></ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontWeight: 500 }}>Account Settings</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleLogout} sx={{ py: 1.2, mx: 1, borderRadius: 1, color: "error.main" }}>
            <ListItemIcon><LogoutRoundedIcon fontSize="small" color="error" /></ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontWeight: 600 }}>Logout</ListItemText>
          </MenuItem>
        </Menu>
      </Stack>
    </Paper>
  );
};

export default AdminTopbar;
