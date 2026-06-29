import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import type { ProductDetailQuery } from "../../src/generated/graphql";

type ConfigurableProduct = Extract<
  NonNullable<NonNullable<ProductDetailQuery["products"]>["items"]>[number],
  { __typename: "ConfigurableProduct" }
>;

type Option = NonNullable<NonNullable<ConfigurableProduct["configurable_options"]>[number]>;
type Variant = NonNullable<NonNullable<ConfigurableProduct["variants"]>[number]>;

type Props = {
  options: Option[];
  variants: Variant[];
  selected: Record<string, string>;
  onChange: (code: string, uid: string) => void;
};

function isValueInStock(
  code: string,
  uid: string,
  selected: Record<string, string>,
  variants: Variant[]
): boolean {
  return variants.some((v) => {
    if (!v?.attributes || !v.product) return false;
    const hasThis = v.attributes.some((a) => a?.code === code && a.uid === uid);
    if (!hasThis) return false;
    for (const [selCode, selUid] of Object.entries(selected)) {
      if (selCode === code) continue;
      if (!v.attributes.some((a) => a?.code === selCode && a?.uid === selUid)) return false;
    }
    return v.product.stock_status === "IN_STOCK";
  });
}

export default function ConfigurableOptions({ options, variants, selected, onChange }: Props) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {options.map((option) => {
        if (!option?.attribute_code || !option.values) return null;
        const code = option.attribute_code;
        const values = option.values.filter((v) => v != null);

        return (
          <Box key={option.id}>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              {option.label}
              {selected[code] && (
                <Typography component="span" variant="body2" color="text.secondary" sx={{ fontWeight: 400, ml: 1 }}>
                  {values.find((v) => v?.uid === selected[code])?.label}
                </Typography>
              )}
            </Typography>
            <ToggleButtonGroup
              value={selected[code] ?? null}
              exclusive
              onChange={(_, uid) => { if (uid) onChange(code, uid); }}
              size="small"
              sx={{ flexWrap: "wrap", gap: 0.5 }}
            >
              {values.map((val) => {
                if (!val?.uid) return null;
                const inStock = isValueInStock(code, val.uid, selected, variants);
                return (
                  <ToggleButton
                    key={val.uid}
                    value={val.uid}
                    disabled={!inStock}
                    sx={{
                      px: 2,
                      py: 0.75,
                      borderRadius: "4px !important",
                      border: "1px solid !important",
                      mr: 0.5,
                      mb: 0.5,
                      "&.Mui-disabled": { opacity: 0.35, textDecoration: "line-through" },
                    }}
                  >
                    {val.label}
                  </ToggleButton>
                );
              })}
            </ToggleButtonGroup>
          </Box>
        );
      })}
    </Box>
  );
}
