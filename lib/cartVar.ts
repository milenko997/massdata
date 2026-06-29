import { makeVar } from "@apollo/client";

export type CartItem = {
  key: string;
  sku: string;
  name: string;
  imageUrl: string | null;
  price: number;
  currency: string;
  quantity: number;
  optionLabels: string[];
};

export const cartItemsVar = makeVar<CartItem[]>([]);

export function cartTotalItems(): number {
  return cartItemsVar().reduce((sum, item) => sum + item.quantity, 0);
}

export function addToCart(item: Omit<CartItem, "key"> & { variantSku?: string }) {
  const key = item.variantSku ?? item.sku;
  const current = cartItemsVar();
  const existingIdx = current.findIndex((i) => i.key === key);

  if (existingIdx >= 0) {
    const updated = [...current];
    updated[existingIdx] = {
      ...updated[existingIdx],
      quantity: updated[existingIdx].quantity + item.quantity,
    };
    cartItemsVar(updated);
  } else {
    cartItemsVar([...current, { ...item, key }]);
  }
}

export function removeFromCart(key: string) {
  cartItemsVar(cartItemsVar().filter((i) => i.key !== key));
}

export function updateCartItemQty(key: string, quantity: number) {
  if (quantity <= 0) {
    removeFromCart(key);
    return;
  }
  cartItemsVar(
    cartItemsVar().map((i) => (i.key === key ? { ...i, quantity } : i))
  );
}

export function clearCart() {
  cartItemsVar([]);
}
