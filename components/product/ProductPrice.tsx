import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ProductCardFragment } from "../../src/generated/graphql";

function formatMoney(value: number | null | undefined, currency: string | null | undefined) {
  if (value == null) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency ?? "USD",
  }).format(value);
}

export default function ProductPrice({
  priceRange,
}: {
  priceRange: ProductCardFragment["price_range"] | null | undefined;
}) {
  const regular = priceRange?.minimum_price?.regular_price;
  const final = priceRange?.minimum_price?.final_price;

  if (!regular || !final) return null;

  const onSale = final.value != null && regular.value != null && final.value < regular.value;

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "baseline" }}>
      <Typography
        variant="subtitle1"
        color={onSale ? "error" : "text.primary"}
        sx={{ fontWeight: 600 }}
      >
        {formatMoney(final.value, final.currency)}
      </Typography>
      {onSale && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textDecoration: "line-through" }}
        >
          {formatMoney(regular.value, regular.currency)}
        </Typography>
      )}
    </Stack>
  );
}
