import NextLink from "next/link";
import Image from "next/image";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { useReactiveVar } from "@apollo/client/react";
import { cartItemsVar, removeFromCart, updateCartItemQty } from "../../lib/cartVar";
import QuantitySelector from "../product/QuantitySelector";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function CartDrawer({ open, onClose }: Props) {
  const items = useReactiveVar(cartItemsVar);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currency = items[0]?.currency ?? "USD";
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  const fmt = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box
        sx={{ width: { xs: "100vw", sm: 400 }, display: "flex", flexDirection: "column", height: "100%" }}
        role="dialog"
        aria-label="Shopping cart"
        aria-modal="true"
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
            Cart {totalQty > 0 && `(${totalQty})`}
          </Typography>
          <IconButton onClick={onClose} aria-label="Close cart">
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1 }}>
          {items.length === 0 ? (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
              <Stack sx={{ alignItems: "center" }} spacing={1}>
                <Typography color="text.secondary">Your cart is empty.</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={onClose}
                  component={NextLink}
                  href="/"
                >
                  Continue Shopping
                </Button>
              </Stack>
            </Box>
          ) : (
            <Stack divider={<Divider />} spacing={0}>
              {items.map((item) => (
                <Box key={item.key} sx={{ py: 2, display: "flex", gap: 2 }}>
                  <Box
                    sx={{ position: "relative", width: 80, height: 80, flexShrink: 0, bgcolor: "grey.100", borderRadius: 1, overflow: "hidden" }}
                  >
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        style={{ objectFit: "cover" }}
                      />
                    )}
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                      {item.name}
                    </Typography>
                    {item.optionLabels.length > 0 && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        {item.optionLabels.join(" · ")}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {fmt(item.price)}
                    </Typography>

                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                      <QuantitySelector
                        value={item.quantity}
                        onChange={(qty) => updateCartItemQty(item.key, qty)}
                      />
                      <IconButton
                        size="small"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name} from cart`}
                        sx={{ color: "text.secondary" }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Stack>
          )}
        </Box>

        {items.length > 0 && (
          <Box sx={{ borderTop: "1px solid", borderColor: "divider", px: 2, py: 2 }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", mb: 2 }}>
              <Typography sx={{ fontWeight: 600 }}>Subtotal</Typography>
              <Typography sx={{ fontWeight: 700 }}>{fmt(subtotal)}</Typography>
            </Stack>
            <Button variant="contained" fullWidth size="large">
              Checkout
            </Button>
          </Box>
        )}
      </Box>
    </Drawer>
  );
}
