import NextLink from "next/link";
import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <MuiBreadcrumbs sx={{ mb: 2 }} aria-label="breadcrumb">
      {items.map((item, index) =>
        item.href && index !== items.length - 1 ? (
          <Typography
            key={item.label}
            component={NextLink}
            href={item.href}
            sx={{ color: "text.secondary", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
          >
            {item.label}
          </Typography>
        ) : (
          <Typography key={item.label} color="text.primary">
            {item.label}
          </Typography>
        )
      )}
    </MuiBreadcrumbs>
  );
}
