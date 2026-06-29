import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import ProductCard from "./ProductCard";
import type { ProductCardFragment } from "../../src/generated/graphql";

export default function ProductGrid({
  products,
  emptyMessage = "No products found.",
}: {
  products: ProductCardFragment[];
  emptyMessage?: string;
}) {
  if (products.length === 0) {
    return <Typography color="text.secondary">{emptyMessage}</Typography>;
  }

  return (
    <Grid container spacing={2}>
      {products.map((product, index) => (
        <Grid key={product.uid} size={{ xs: 6, sm: 4, md: 3 }}>
          <ProductCard product={product} priority={index < 4} />
        </Grid>
      ))}
    </Grid>
  );
}
