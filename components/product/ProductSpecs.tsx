import * as React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import NextLink from "next/link";
import Link from "@mui/material/Link";

type SpecRow = {
  label: string;
  value: React.ReactNode;
};

type Props = {
  sku: string | null;
  weight?: number | null;
  stockStatus?: string | null;
  categories?: Array<{ uid: string; name: string | null; url_key: string | null } | null> | null;
};

export default function ProductSpecs({ sku, weight, stockStatus, categories }: Props) {
  const rows: SpecRow[] = [];

  if (sku) rows.push({ label: "SKU", value: sku });
  if (weight != null) rows.push({ label: "Weight", value: `${weight} kg` });
  if (stockStatus) {
    rows.push({
      label: "Availability",
      value: (
        <Typography
          variant="body2"
          component="span"
          sx={{ color: stockStatus === "IN_STOCK" ? "success.main" : "text.secondary" }}
        >
          {stockStatus === "IN_STOCK" ? "In stock" : "Out of stock"}
        </Typography>
      ),
    });
  }
  if (categories?.length) {
    const validCats = categories.filter((c): c is NonNullable<typeof c> => c != null);
    if (validCats.length) {
      rows.push({
        label: "Categories",
        value: validCats.map((cat, i) => (
          <span key={cat.uid}>
            <Link
              component={NextLink}
              href={`/category/${cat.url_key}`}
              underline="hover"
              color="inherit"
            >
              {cat.name}
            </Link>
            {i < validCats.length - 1 && ", "}
          </span>
        )),
      });
    }
  }

  if (!rows.length) return null;

  return (
    <Box>
      <Typography variant="h6" component="h2" sx={{ mb: 1.5, fontWeight: 700 }}>
        Specifications
      </Typography>
      <Table size="small" sx={{ "& td": { borderColor: "divider" } }}>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.label}>
              <TableCell
                sx={{
                  width: 140,
                  color: "text.secondary",
                  fontWeight: 500,
                  pl: 0,
                  fontSize: "0.875rem",
                }}
              >
                {row.label}
              </TableCell>
              <TableCell sx={{ fontSize: "0.875rem" }}>{row.value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
