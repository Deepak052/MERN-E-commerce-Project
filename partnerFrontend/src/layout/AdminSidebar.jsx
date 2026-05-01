import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider, Avatar, Typography, Tooltip } from "@mui/material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { UI } from "@/theme/theme";

import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import BrandingWatermarkRoundedIcon from "@mui/icons-material/BrandingWatermarkRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import ViewCarouselRoundedIcon from "@mui/icons-material/ViewCarouselRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";

const menuItems = [
  { text: "Dashboard", icon: <DashboardRoundedIcon />, path: "/" },
  { text: "Banners", icon: <ViewCarouselRoundedIcon />, path: "/banners" },
  { text: "Orders", icon: <ShoppingCartRoundedIcon />, path: "/orders" },
  { text: "Products", icon: <Inventory2RoundedIcon />, path: "/products" },
  { text: "Brands", icon: <BrandingWatermarkRoundedIcon />, path: "/brands" },
  { text: "Categories", icon: <CategoryRoundedIcon />, path: "/categories" },
  { text: "Customers", icon: <PeopleAltRoundedIcon />, path: "/customers" },
];

const AdminSidebar = ({ activeTab, isMobile, sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();

  const handleItemClick = (item) => {
    if (isMobile) setSidebarOpen(false);
    navigate(item.path);
  };

  const sidebarWidth = sidebarOpen ? 260 : 80;

  return (
    <Box
      component={motion.div}
      initial={false}
      animate={{ 
        width: isMobile ? 260 : sidebarWidth,
        x: isMobile ? (sidebarOpen ? 0 : -260) : 0
      }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      sx={{
        height: "100vh",
        bgcolor: "#ffffff",
        borderRight: UI.border,
        position: isMobile ? "fixed" : "sticky",
        top: 0,
        left: 0,
        zIndex: 1200,
        overflowX: "hidden",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        "&::-webkit-scrollbar": { width: "6px" },
        "&::-webkit-scrollbar-thumb": { backgroundColor: "#e2e8f0", borderRadius: "10px" },
      }}
    >
      {/* Brand Header */}
      <Box 
        p={3} 
        display="flex" 
        alignItems="center" 
        gap={2} 
        sx={{ minHeight: 70, borderBottom: UI.border }}
      >
        <Avatar sx={{ bgcolor: UI.primary, width: 36, height: 36, boxShadow: UI.shadow }}>
          <StorefrontRoundedIcon fontSize="small" />
        </Avatar>
        <Typography
          variant="h6"
          fontWeight={800}
          color={UI.textMain}
          sx={{ opacity: sidebarOpen ? 1 : 0, transition: "opacity 0.2s" }}
          noWrap
        >
          PartnerHub
        </Typography>
      </Box>

      {/* Navigation List */}
      <List sx={{ px: 2, flexGrow: 1, mt: 2 }}>
        {menuItems.map((item) => {
          const isActive = activeTab === item.text;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
              <Tooltip title={!sidebarOpen && !isMobile ? item.text : ""} placement="right">
                <ListItemButton
                  onClick={() => handleItemClick(item)}
                  sx={{
                    borderRadius: "10px",
                    justifyContent: sidebarOpen ? "initial" : "center",
                    backgroundColor: isActive ? `${UI.primary}15` : "transparent",
                    color: isActive ? UI.primary : UI.textSecondary,
                    minHeight: 48,
                    px: sidebarOpen ? 2 : 0,
                    transition: "all 0.2s ease",
                    "&:hover": {
                      backgroundColor: isActive ? `${UI.primary}20` : "#f1f5f9",
                      color: isActive ? UI.primary : UI.textMain,
                    },
                  }}
                >
                  <ListItemIcon 
                    sx={{ 
                      color: "inherit", 
                      minWidth: sidebarOpen ? 40 : 'auto',
                      justifyContent: "center",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    sx={{ 
                      opacity: sidebarOpen ? 1 : 0, 
                      display: sidebarOpen ? "block" : "none",
                    }}
                    primaryTypographyProps={{
                      fontWeight: isActive ? 600 : 500,
                      fontSize: "0.95rem",
                    }}
                  />
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ mx: 2 }} />

      {/* Settings / Footer */}
      <List sx={{ px: 2, pb: 2, pt: 2 }}>
        <ListItem disablePadding>
          <Tooltip title={!sidebarOpen && !isMobile ? "Settings" : ""} placement="right">
            <ListItemButton 
              sx={{ 
                borderRadius: "10px", 
                color: UI.textSecondary,
                justifyContent: sidebarOpen ? "initial" : "center",
                px: sidebarOpen ? 2 : 0,
                minHeight: 48,
                "&:hover": { bgcolor: "#f1f5f9", color: UI.textMain }
              }}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: sidebarOpen ? 40 : 'auto', justifyContent: "center" }}>
                <SettingsRoundedIcon />
              </ListItemIcon>
              <ListItemText
                primary="Settings"
                sx={{ display: sidebarOpen ? "block" : "none" }}
                primaryTypographyProps={{ fontWeight: 500, fontSize: "0.95rem" }}
              />
            </ListItemButton>
          </Tooltip>
        </ListItem>
      </List>
    </Box>
  );
};

export default AdminSidebar;
