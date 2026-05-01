import { createTheme } from "@mui/material/styles";

export const UI = {
  bg: "#F8FAFC", // Light slate background
  cardBg: "#FFFFFF",
  primary: "#4F46E5", // Indigo-600
  primaryHover: "#4338CA", // Indigo-700
  secondary: "#10B981", // Emerald-500
  textMain: "#0F172A", // Slate-900
  textSecondary: "#475569", // Slate-600
  textMuted: "#94A3B8", // Slate-400
  border: "1px solid #E2E8F0", // Slate-200
  shadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)", // Professional soft shadow
  softShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  radius: 8, // Rounded corners
};

export const theme = createTheme({
  palette: {
    primary: {
      main: UI.primary,
      light: "#818CF8",
      dark: UI.primaryHover,
      contrastText: "#fff",
    },
    secondary: {
      main: UI.secondary,
      contrastText: "#fff",
    },
    background: {
      default: UI.bg,
      paper: UI.cardBg,
    },
    text: {
      primary: UI.textMain,
      secondary: UI.textSecondary,
    },
    divider: "#E2E8F0",
  },
  shape: {
    borderRadius: UI.radius,
  },
  typography: {
    fontFamily: "'Inter', 'Poppins', sans-serif",
    h1: { fontSize: "2.5rem", fontWeight: 700, letterSpacing: "-0.02em" },
    h2: { fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.01em" },
    h3: { fontSize: "1.75rem", fontWeight: 600 },
    h4: { fontSize: "1.5rem", fontWeight: 600 },
    h5: { fontSize: "1.25rem", fontWeight: 600 },
    h6: { fontSize: "1rem", fontWeight: 600 },
    body1: { fontSize: "0.95rem", lineHeight: 1.5 },
    body2: { fontSize: "0.875rem", lineHeight: 1.5 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          padding: "8px 16px",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: "12px",
          boxShadow: UI.softShadow,
          border: UI.border,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        elevation1: {
          boxShadow: UI.softShadow,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: UI.textSecondary,
          backgroundColor: "#F8FAFC",
        },
      },
    },
  },
});

export default theme;
