import { useState, useEffect } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { UI } from "@/theme/theme";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import { motion, AnimatePresence } from "framer-motion";

const AdminLayout = ({
  children,
  activeTab = "Admin Panel",
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", backgroundColor: UI.bg, overflow: "hidden" }}>
      {/* Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        isMobile={isMobile}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <Box
        component={motion.div}
        layout
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          width: { xs: '100%', md: `calc(100% - ${sidebarOpen ? 260 : 80}px)` },
          minHeight: "100vh",
          transition: "width 0.3s ease",
        }}
      >
        <AdminTopbar
          activeTab={activeTab}
          isMobile={isMobile}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Page Content with Framer Motion Fade In */}
        <Box 
          component="main" 
          sx={{ 
            p: { xs: 2, md: 4 }, 
            overflowY: "auto", 
            flexGrow: 1,
            position: "relative"
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
      
      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <Box 
          onClick={() => setSidebarOpen(false)}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0,0,0,0.4)',
            zIndex: 1100,
            backdropFilter: 'blur(2px)'
          }}
        />
      )}
    </Box>
  );
};

export default AdminLayout;
