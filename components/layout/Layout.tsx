import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Header from "./Header";
import Footer from "./Footer";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: "absolute",
          top: -200,
          left: 16,
          zIndex: 9999,
          bgcolor: "background.paper",
          color: "text.primary",
          fontWeight: 700,
          px: 2,
          py: 1,
          borderRadius: 1,
          boxShadow: 3,
          textDecoration: "none",
          "&:focus": { top: 16 },
        }}
      >
        Skip to main content
      </Box>

      <Header />
      <Box component="main" id="main-content" sx={{ flex: 1 }}>
        {children}
      </Box>
      <Footer />
    </Box>
  );
}
