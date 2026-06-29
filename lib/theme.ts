import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
  palette: {
    mode: "light",
    primary: { main: "#1a1a1a" },
    secondary: { main: "#d6322f" },
    background: { default: "#ffffff" },
  },
  typography: {
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    h1: { fontSize: "2rem", fontWeight: 600 },
    h2: { fontSize: "1.5rem", fontWeight: 600 },
  },
  shape: { borderRadius: 2 },
  components: {
    MuiContainer: {
      defaultProps: { maxWidth: "lg" },
    },
  },
});

export default theme;
