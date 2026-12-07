import { describe, expect, test } from "vitest";
import { addItem, emptyBasket, removeItem, setQuantity, itemCount, total } from "./basket";

const cpu = { productId: 1, name: "CPU", price: 239.99 };
const gpu = { productId: 2, name: "GPU", price: 529.99 };

describe("addItem", () => {
  test("adds a new item with quantity 1 by default", () => {
    const basket = addItem(emptyBasket, cpu);

    expect(basket.items).toEqual([{ ...cpu, quantity: 1 }]);
  });

  test("increases quantity when the item is already in the basket", () => {
    const basket = addItem(addItem(emptyBasket, cpu), cpu, 2);

    expect(basket.items).toEqual([{ ...cpu, quantity: 3 }]);
  });

  test("keeps other items when adding a different product", () => {
    const basket = addItem(addItem(emptyBasket, cpu), gpu);

    expect(basket.items).toHaveLength(2);
  });

  test("does not change the original basket", () => {
    const original = addItem(emptyBasket, cpu);
    addItem(original, cpu);

    expect(original.items[0].quantity).toBe(1);
  });
});

describe("removeItem", () => {
  test("removes the item with the given productId", () => {
    const basket = removeItem(addItem(addItem(emptyBasket, cpu), gpu), cpu.productId);

    expect(basket.items).toEqual([{ ...gpu, quantity: 1 }]);
  });

  test("does nothing when the item is not in the basket", () => {
    const basket = removeItem(addItem(emptyBasket, cpu), 999);

    expect(basket.items).toHaveLength(1);
  });
});

describe("setQuantity", () => {
  test("updates the quantity of an item", () => {
    const basket = setQuantity(addItem(emptyBasket, cpu), cpu.productId, 5);

    expect(basket.items[0].quantity).toBe(5);
  });

  test("removes the item when quantity is 0", () => {
    const basket = setQuantity(addItem(emptyBasket, cpu), cpu.productId, 0);

    expect(basket.items).toHaveLength(0);
  });

  test("removes the item when quantity is negative", () => {
    const basket = setQuantity(addItem(emptyBasket, cpu), cpu.productId, -1);

    expect(basket.items).toHaveLength(0);
  });
});

describe("itemCount", () => {
  test("is 0 for an empty basket", () => {
    expect(itemCount(emptyBasket)).toBe(0);
  });

  test("sums quantities across items", () => {
    const basket = addItem(addItem(emptyBasket, cpu, 2), gpu, 3);

    expect(itemCount(basket)).toBe(5);
  });
});

describe("total", () => {
  test("is 0 for an empty basket", () => {
    expect(total(emptyBasket)).toBe(0);
  });

  test("sums price times quantity", () => {
    const basket = addItem(addItem(emptyBasket, cpu, 2), gpu);

    expect(total(basket)).toBeCloseTo(1009.97, 2);
  });
});
