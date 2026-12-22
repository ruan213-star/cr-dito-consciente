export type CartItem = { id: string; variation: string; quantity: number };
export function addItem(
  cart: CartItem[],
  id: string,
  variation: string,
  quantity: number,
  stock: number,
) {
  const existing = cart.find((i) => i.id === id && i.variation === variation);
  const total = cart.filter((i) => i.id === id).reduce((n, i) => n + i.quantity, 0);
  const added = Math.max(0, Math.min(Math.floor(quantity), stock - total));
  if (!added) return cart;
  if (existing)
    return cart.map((i) => (i === existing ? { ...i, quantity: i.quantity + added } : i));
  return [...cart, { id, variation, quantity: added }];
}
export function cartTotal(cart: CartItem[], products: { id: string; price_cents: number }[]) {
  return cart.reduce(
    (n, i) => n + (products.find((p) => p.id === i.id)?.price_cents ?? 0) * i.quantity,
    0,
  );
}
