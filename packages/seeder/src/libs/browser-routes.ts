export interface BrowserRouteTemplate {
  apiRoute?: string | undefined;
  path: string;
  transaction: string;
  vitalsBias?: number | undefined;
  weight: number;
}
export const browserRoutes: readonly BrowserRouteTemplate[] = [
  { transaction: "/", path: "/", weight: 24, apiRoute: "/api/products" },
  { transaction: "/products", path: "/products", weight: 26, apiRoute: "/api/products" },
  {
    transaction: "/products/:id",
    path: "/products/:id",
    weight: 18,
    apiRoute: "/api/products/:id",
  },
  { transaction: "/cart", path: "/cart", weight: 13, apiRoute: "/api/cart" },
  { transaction: "/checkout", path: "/checkout", weight: 11, apiRoute: "/api/checkout" },
  { transaction: "/orders", path: "/orders", weight: 8, apiRoute: "/api/orders" },
];
