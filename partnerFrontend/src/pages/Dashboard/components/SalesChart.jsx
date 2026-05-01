import { Paper, Typography, Box } from "@mui/material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { UI } from "@/theme/theme";

const SalesChart = ({ data, title = "Revenue Overview (Last 7 Days)" }) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      borderRadius: "16px",
      border: UI.border,
      boxShadow: UI.softShadow,
      height: "100%",
    }}
  >
    <Typography variant="h6" fontWeight={700} mb={3} color={UI.textMain}>
      {title}
    </Typography>
    <ResponsiveContainer width="100%" height={320}>
      {data?.length > 0 ? (
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={UI.primary} stopOpacity={0.3} />
              <stop offset="95%" stopColor={UI.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: UI.textSecondary, fontSize: 12 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: UI.textSecondary, fontSize: 12 }}
            tickFormatter={(val) => `$${val}`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "none",
              boxShadow: UI.shadow,
              fontWeight: 600,
            }}
          />
          <Area
            type="monotone"
            dataKey="sales"
            stroke={UI.primary}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorSales)"
            activeDot={{ r: 6, strokeWidth: 0, fill: UI.primary }}
          />
        </AreaChart>
      ) : (
        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
          <Typography color={UI.textMuted} fontWeight={500}>No sales data available</Typography>
        </Box>
      )}
    </ResponsiveContainer>
  </Paper>
);

export default SalesChart;
