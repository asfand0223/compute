export type BasketItem = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
};

export type Basket = {
  items: BasketItem[];
};
