import Image from "next/image";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import NextLink from "next/link";

type HeroBannerProps = {
  storeName: string;
  imageUrl: string | null;
};

export default function HeroBanner({ storeName, imageUrl }: HeroBannerProps) {
  return (
    <Box
      component="section"
      aria-label="Hero banner"
      sx={{
        position: "relative",
        minHeight: { xs: 340, md: 480 },
        display: "flex",
        alignItems: "center",
        bgcolor: "grey.900",
        overflow: "hidden",
      }}
    >
      {imageUrl && (
        <Image
          src={imageUrl}
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
      )}

      <Box
        aria-hidden="true"
        sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.48)" }}
      />

      <Container sx={{ position: "relative", zIndex: 1, py: { xs: 6, md: 10 } }}>
        <Typography
          variant="h1"
          sx={{ color: "common.white", mb: 2, maxWidth: 560 }}
        >
          {storeName}
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: "grey.300", mb: 4, maxWidth: 480 }}
        >
          Discover new arrivals and shop your favorite categories.
        </Typography>
        <Button
          component={NextLink}
          href="/"
          variant="contained"
          size="large"
          sx={{ fontWeight: 600 }}
        >
          Shop Now
        </Button>
      </Container>
    </Box>
  );
}
