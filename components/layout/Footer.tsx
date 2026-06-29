import NextLink from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Link from "@mui/material/Link";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import { useQuery } from "@apollo/client/react";
import { MainMenuDocument } from "../../src/generated/graphql";

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Careers", href: "/careers" },
  { label: "Press", href: "/press" },
];

const SUPPORT_LINKS = [
  { label: "FAQ", href: "/faq" },
  { label: "Shipping & Returns", href: "/shipping" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

function FacebookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073C24 5.446 18.627 0 12 0S0 5.446 0 12.073c0 6.031 4.388 11.03 10.125 11.927v-8.434H7.078v-3.493h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.493h-2.796v8.434C19.612 23.103 24 18.104 24 12.073z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

const SOCIAL = [
  { label: "Facebook", href: "https://facebook.com", Icon: FacebookIcon },
  { label: "Instagram", href: "https://instagram.com", Icon: InstagramIcon },
];

export default function Footer() {
  const { data } = useQuery(MainMenuDocument);
  const storeName = data?.storeConfig?.store_name ?? "Storefront";
  const copyright = data?.storeConfig?.copyright ?? null;
  const categories = (data?.categories?.items ?? []).filter((c) => c != null);

  return (
    <Box
      component="footer"
      sx={{ bgcolor: "grey.900", color: "grey.300", mt: 6 }}
    >
      <Container sx={{ py: { xs: 6, md: 8 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography
              component={NextLink}
              href="/"
              variant="h6"
              sx={{
                color: "common.white",
                textDecoration: "none",
                fontWeight: 700,
                display: "block",
                mb: 1.5,
              }}
            >
              {storeName}
            </Typography>
            <Typography variant="body2" sx={{ color: "grey.400", mb: 3, maxWidth: 280 }}>
              Your destination for quality products. Discover new arrivals and
              shop your favorite categories.
            </Typography>
            <Stack direction="row" spacing={0.5}>
              {SOCIAL.map(({ label, href, Icon }) => (
                <IconButton
                  key={label}
                  component="a"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  size="small"
                  sx={{ color: "grey.400", "&:hover": { color: "common.white" } }}
                >
                  <Icon />
                </IconButton>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{ color: "common.white", fontWeight: 700, mb: 2 }}
            >
              Shop
            </Typography>
            <Stack spacing={1}>
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.uid}
                  component={NextLink}
                  href={`/category/${cat.url_key}`}
                  variant="body2"
                  sx={{ color: "grey.400", "&:hover": { color: "common.white" }, textDecoration: "none" }}
                >
                  {cat.name}
                </Link>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{ color: "common.white", fontWeight: 700, mb: 2 }}
            >
              Company
            </Typography>
            <Stack spacing={1}>
              {COMPANY_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  component={NextLink}
                  href={href}
                  variant="body2"
                  sx={{ color: "grey.400", "&:hover": { color: "common.white" }, textDecoration: "none" }}
                >
                  {label}
                </Link>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{ color: "common.white", fontWeight: 700, mb: 2 }}
            >
              Support
            </Typography>
            <Stack spacing={1}>
              {SUPPORT_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  component={NextLink}
                  href={href}
                  variant="body2"
                  sx={{ color: "grey.400", "&:hover": { color: "common.white" }, textDecoration: "none" }}
                >
                  {label}
                </Link>
              ))}
            </Stack>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{ color: "common.white", fontWeight: 700, mb: 2 }}
            >
              Contact
            </Typography>
            <Stack spacing={1.5}>
              <Typography variant="body2" sx={{ color: "grey.400" }}>
                123 Commerce St.
                <br />
                New York, NY 10001
              </Typography>
              <Link
                href="mailto:hello@storefront.com"
                variant="body2"
                sx={{ color: "grey.400", "&:hover": { color: "common.white" }, textDecoration: "none" }}
              >
                hello@storefront.com
              </Link>
              <Link
                href="tel:+12125550100"
                variant="body2"
                sx={{ color: "grey.400", "&:hover": { color: "common.white" }, textDecoration: "none" }}
              >
                +1 (212) 555-0100
              </Link>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      <Divider sx={{ borderColor: "grey.800" }} />

      <Container>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ py: 3, justifyContent: "space-between", alignItems: "center" }}
        >
          <Typography variant="body2" sx={{ color: "grey.500" }}>
            {copyright
              ? `${copyright}. All rights reserved.`
              : `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}
          </Typography>
          <Stack direction="row" spacing={2}>
            {["Privacy", "Terms", "Cookies"].map((item) => (
              <Link
                key={item}
                component={NextLink}
                href={`/${item.toLowerCase()}`}
                variant="body2"
                sx={{ color: "grey.500", "&:hover": { color: "grey.300" }, textDecoration: "none" }}
              >
                {item}
              </Link>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
