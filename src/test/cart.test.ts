import { describe, it, expect } from "vitest";
import { addItem, cartTotal } from "@/lib/cart";
describe("sacola", () => {
  it("adiciona e acumula a mesma variação", () => {
    expect(addItem([{ id: "a", variation: "Queen", quantity: 1 }], "a", "Queen", 2, 10)).toEqual([
      { id: "a", variation: "Queen", quantity: 3 },
    ]);
  });
  it("limita todas as variações ao estoque total", () => {
    expect(addItem([{ id: "a", variation: "Queen", quantity: 2 }], "a", "King", 5, 3)).toEqual([
      { id: "a", variation: "Queen", quantity: 2 },
      { id: "a", variation: "King", quantity: 1 },
    ]);
  });
  it("calcula subtotal em centavos sem inventar frete", () => {
    expect(
      cartTotal([{ id: "a", variation: "Queen", quantity: 2 }], [{ id: "a", price_cents: 38990 }]),
    ).toBe(77980);
  });
});
