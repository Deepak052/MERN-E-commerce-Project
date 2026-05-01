import { Paper, Typography, Stack, Chip, Box } from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import MonetizationOnOutlinedIcon from "@mui/icons-material/MonetizationOnOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import { motion } from "framer-motion";
import { UI } from "@/theme/theme";

const getIcon = (title) => {
  if (title.toLowerCase().includes("revenue")) return <MonetizationOnOutlinedIcon color="primary" />;
  if (title.toLowerCase().includes("order")) return <ShoppingCartOutlinedIcon color="secondary" />;
  if (title.toLowerCase().includes("product")) return <Inventory2OutlinedIcon sx={{ color: "#F59E0B" }} />;
  if (title.toLowerCase().includes("customer")) return <GroupOutlinedIcon sx={{ color: "#3B82F6" }} />;
  return <TrendingUpRoundedIcon color="primary" />;
};

const getIconBg = (title) => {
  if (title.toLowerCase().includes("revenue")) return `${UI.primary}15`;
  if (title.toLowerCase().includes("order")) return `${UI.secondary}15`;
  if (title.toLowerCase().includes("product")) return `#FEF3C7`;
  if (title.toLowerCase().includes("customer")) return `#DBEAFE`;
  return `${UI.primary}15`;
};

const StatCard = ({ title, value, trend, isPositive }) => (
  <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: "16px",
        border: UI.border,
        boxShadow: UI.softShadow,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
        <Box>
          <Typography variant="body2" color={UI.textSecondary} fontWeight={600} mb={0.5} textTransform="uppercase" letterSpacing="0.5px">
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={800} color={UI.textMain} sx={{ letterSpacing: "-0.5px" }}>
            {value}
          </Typography>
        </Box>
        <Box 
          sx={{ 
            p: 1.2, 
            borderRadius: "12px", 
            bgcolor: getIconBg(title),
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          {getIcon(title)}
        </Box>
      </Box>

      <Stack direction="row" alignItems="center" spacing={1} mt="auto">
        <Chip
          icon={isPositive ? <TrendingUpRoundedIcon fontSize="small" /> : <TrendingDownRoundedIcon fontSize="small" />}
          label={`${trend}%`}
          size="small"
          sx={{
            backgroundColor: isPositive ? "#d1fae5" : "#fee2e2",
            color: isPositive ? "#065f46" : "#991b1b",
            fontWeight: 700,
            "& .MuiChip-icon": { color: "inherit" }
          }}
        />
        <Typography variant="caption" color={UI.textMuted} fontWeight={500}>
          vs last month
        </Typography>
      </Stack>
    </Paper>
  </motion.div>
);

export default StatCard;
