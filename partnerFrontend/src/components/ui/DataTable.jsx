import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Pagination,
} from "@mui/material";
import { UI } from "@/theme/theme";

const DataTable = ({ columns, data, emptyMessage = "No data found.", pagination = false }) => (
  <Paper 
    elevation={0} 
    sx={{ 
      border: UI.border, 
      boxShadow: UI.softShadow, 
      borderRadius: "12px", 
      overflow: "hidden",
      bgcolor: UI.cardBg 
    }}
  >
    <TableContainer sx={{ maxHeight: 600, "&::-webkit-scrollbar": { width: "6px", height: "6px" }, "&::-webkit-scrollbar-thumb": { backgroundColor: "#e2e8f0", borderRadius: "10px" } }}>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            {columns.map((col, idx) => (
              <TableCell 
                key={idx} 
                sx={{ 
                  fontWeight: 600, 
                  color: UI.textSecondary, 
                  backgroundColor: "#F8FAFC",
                  borderBottom: UI.border,
                  whiteSpace: "nowrap",
                  py: 2
                }}
              >
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length > 0 ? (
            data.map((row, rowIdx) => (
              <TableRow
                key={rowIdx}
                hover
                sx={{ 
                  "&:last-child td, &:last-child th": { border: 0 },
                  transition: "background-color 0.2s",
                }}
              >
                {columns.map((col, colIdx) => (
                  <TableCell key={colIdx} sx={{ ...col.sx, py: 2, borderBottom: UI.border }}>
                    {col.render ? col.render(row) : row[col.field]}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" sx={{ py: 8 }}>
                <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
                  <img src="/empty-state.png" alt="Empty" style={{ width: 80, opacity: 0.5, display: "none" }} />
                  <Typography color={UI.textMuted} fontWeight={500}>{emptyMessage}</Typography>
                </Box>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
    {pagination && (
      <Box sx={{ p: 2, borderTop: UI.border, display: "flex", justifyContent: "flex-end", bgcolor: "#fff" }}>
        <Pagination count={10} color="primary" shape="rounded" />
      </Box>
    )}
  </Paper>
);

export default DataTable;
