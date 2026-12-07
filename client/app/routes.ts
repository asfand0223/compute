import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("products", "routes/products.tsx"),
  route("basket", "routes/basket.tsx"),
  route("checkout", "routes/checkout.tsx"),
  route("orders/:reference", "routes/order-confirmation.tsx"),
  route("products/:id", "routes/product-detail.tsx"),
] satisfies RouteConfig;
