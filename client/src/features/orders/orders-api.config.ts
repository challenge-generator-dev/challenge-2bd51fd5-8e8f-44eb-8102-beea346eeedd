export interface OrdersApiRoutes {
  readonly carta: string;
  readonly menu: string;
  readonly orders: string;
  readonly listOrders: string;
  readonly alta: string;
  readonly createOrder: string;
  readonly consulta: string;
  readonly retrieveOrder: string;
  readonly orderById: string;
  readonly updateOrder: string;
  readonly deleteOrder: string;
  readonly orderStatus: string;
  readonly changeOrderStatus: string;
  readonly cambiarEstado: string;
}

export interface OrdersApiEndpoints {
  readonly carta: string;
  readonly menu: string;
  readonly orders: string;
  readonly listOrders: string;
  readonly createOrder: string;
  readonly orderById: (orderId: string) => string;
  readonly retrieveOrder: (orderId: string) => string;
  readonly updateOrder: (orderId: string) => string;
  readonly deleteOrder: (orderId: string) => string;
  readonly orderStatus: (orderId: string) => string;
  readonly changeOrderStatus: (orderId: string) => string;
}

export interface OrdersApiRutas {
  readonly carta: string;
  readonly alta: string;
  readonly consulta: string;
  readonly cambioEstado: string;
  readonly pedido: (orderId: string) => string;
}

export interface OrdersApiConfig {
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly routes: OrdersApiRoutes;
  readonly endpoints: OrdersApiEndpoints;
  readonly rutas: OrdersApiRutas;
  readonly cartaUrl: string;
  readonly ordersUrl: string;
}

export const DEFAULT_ORDERS_API_BASE_URL = 'http://localhost:3000';
export const DEFAULT_ORDERS_API_TIMEOUT_MS = 10_000;

function readText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeBaseUrl(value: string): string {
  const trimmed = value.trim();
  return (trimmed || DEFAULT_ORDERS_API_BASE_URL).replace(/\/+$/, '');
}

function readConfiguredBaseUrl(): string {
  const env = import.meta.env as Record<string, unknown> | undefined;
  const configured =
    readText(env?.VITE_ORDERS_API_BASE_URL) ||
    readText(env?.VITE_API_BASE_URL) ||
    readText(env?.VITE_API_URL);

  return normalizeBaseUrl(configured || DEFAULT_ORDERS_API_BASE_URL);
}

function encodeOrderId(orderId: string): string {
  return encodeURIComponent(String(orderId).trim());
}

export const ORDERS_API_BASE_URL = readConfiguredBaseUrl();

export const ORDERS_API_ROUTES: OrdersApiRoutes = Object.freeze({
  carta: '/carta',
  menu: '/carta',
  orders: '/orders',
  listOrders: '/orders',
  alta: '/orders',
  createOrder: '/orders',
  consulta: '/orders',
  retrieveOrder: '/orders/{orderId}',
  orderById: '/orders/{orderId}',
  updateOrder: '/orders/{orderId}',
  deleteOrder: '/orders/{orderId}',
  orderStatus: '/orders/{orderId}',
  changeOrderStatus: '/orders/{orderId}',
  cambiarEstado: '/orders/{orderId}',
});

export function buildOrderPath(orderId: string): string {
  return `/orders/${encodeOrderId(orderId)}`;
}

export function buildOrderStatusPath(orderId: string): string {
  return buildOrderPath(orderId);
}

export function buildOrdersApiUrl(
  path: string,
  baseUrl: string = ORDERS_API_BASE_URL,
): string {
  const normalizedBase = normalizeBaseUrl(baseUrl);
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export const ORDERS_API_ENDPOINTS: OrdersApiEndpoints = Object.freeze({
  carta: ORDERS_API_ROUTES.carta,
  menu: ORDERS_API_ROUTES.menu,
  orders: ORDERS_API_ROUTES.orders,
  listOrders: ORDERS_API_ROUTES.listOrders,
  createOrder: ORDERS_API_ROUTES.createOrder,
  orderById: buildOrderPath,
  retrieveOrder: buildOrderPath,
  updateOrder: buildOrderPath,
  deleteOrder: buildOrderPath,
  orderStatus: buildOrderStatusPath,
  changeOrderStatus: buildOrderStatusPath,
});

const ordersApiRutas: OrdersApiRutas = Object.freeze({
  carta: ORDERS_API_ROUTES.carta,
  alta: ORDERS_API_ROUTES.createOrder,
  consulta: ORDERS_API_ROUTES.listOrders,
  cambioEstado: ORDERS_API_ROUTES.changeOrderStatus,
  pedido: buildOrderPath,
});

export const ordersApiConfig = {
  baseUrl: ORDERS_API_BASE_URL,
  timeoutMs: DEFAULT_ORDERS_API_TIMEOUT_MS,
  routes: ORDERS_API_ROUTES,
  endpoints: ORDERS_API_ENDPOINTS,
  rutas: ordersApiRutas,
  cartaUrl: buildOrdersApiUrl(ORDERS_API_ROUTES.carta),
  ordersUrl: buildOrdersApiUrl(ORDERS_API_ROUTES.orders),
} satisfies OrdersApiConfig;

export const ordersApiRoutes = ORDERS_API_ROUTES;
export const ordersApiEndpoints = ORDERS_API_ENDPOINTS;
export const ORDERS_API_CONFIG = ordersApiConfig;
export const API_BASE_URL = ORDERS_API_BASE_URL;
export const ORDERS_API_URL = ORDERS_API_BASE_URL;
export const API_ROUTES = ORDERS_API_ROUTES;
export const API_ENDPOINTS = ORDERS_API_ENDPOINTS;
export const apiConfig = ordersApiConfig;

export default ordersApiConfig;