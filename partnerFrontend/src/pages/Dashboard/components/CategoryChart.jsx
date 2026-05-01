import { Paper, Typography, Box } from "@mui/material";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { UI } from "@/theme/theme";

const COLORS = ["#4F46E5", "#10B981", "#F59E0B", "#EC4899", "#8B5CF6"];

const CategoryChart = ({ data, title = "Sales by Category" }) => (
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
        <PieChart>
          <Pie
            data={data}
            innerRadius={80}
            outerRadius={110}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.1))" }}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "none",
              boxShadow: UI.shadow,
              fontWeight: 600,
            }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', fontWeight: 500, paddingTop: '10px' }} />
        </PieChart>
      ) : (
        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
          <Typography color={UI.textMuted} fontWeight={500}>No category data available</Typography>
        </Box>
      )}
    </ResponsiveContainer>
  </Paper>
);

export default CategoryChart;
