import type { Basket, BasketItem } from "~/types/basket";

export const emptyBasket: Basket = { items: [] };

export function addItem(
  basket: Basket,
  item: Omit<BasketItem, "quantity">,
  quantity = 1
): Basket {
  const existing = basket.items.find((i) => i.productId === item.productId);

  if (existing) {
    return {
      items: basket.items.map((i) =>
        i.productId === item.productId ? { ...i, quantity: i.quantity + quantity } : i
      ),
    };
  }

  return { items: [...basket.items, { ...item, quantity }] };
}

export function removeItem(basket: Basket, productId: number): Basket {
  return { items: basket.items.filter((i) => i.productId !== productId) };
}

export function setQuantity(basket: Basket, productId: number, quantity: number): Basket {
  if (quantity <= 0) return removeItem(basket, productId);

  return {
    items: basket.items.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
  };
}

export function itemCount(basket: Basket): number {
  return basket.items.reduce((sum, i) => sum + i.quantity, 0);
}

export function total(basket: Basket): number {
  return basket.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}
