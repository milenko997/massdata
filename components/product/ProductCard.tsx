import NextLink from "next/link";
import Image from "next/image";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import ProductPrice from "./ProductPrice";
import type { ProductCardFragment } from "../../src/generated/graphql";

export default function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardFragment;
  priority?: boolean;
}) {
  const image = product.small_image;

  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
      <CardActionArea component={NextLink} href={`/product/${product.url_key}`}>
        <Box sx={{ position: "relative", width: "100%", aspectRatio: "3 / 4", bgcolor: "grey.100" }}>
          {image?.url && (
            <Image
              src={image.url}
              alt={image.label ?? product.name ?? ""}
              fill
              sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 25vw"
              style={{ objectFit: "cover" }}
              priority={priority}
            />
          )}
          {product.stock_status === "OUT_OF_STOCK" && (
            <Chip
              label="Out of stock"
              size="small"
              sx={{ position: "absolute", top: 8, left: 8 }}
            />
          )}
        </Box>
        <CardContent>
          <Typography variant="body2" noWrap title={product.name ?? undefined}>
            {product.name}
          </Typography>
          <ProductPrice priceRange={product.price_range} />
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
