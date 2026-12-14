/**
 * Contratos del dominio de órdenes compartidos por el formulario, el puerto
 * de aplicación y el panel de administración. Los nombres y las formas de
 * estos tipos reflejan la API HTTP del componente servidor.
 */

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderItemView {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface RegisterOrderRequest {
  orderId: string;
  customerId: string;
  items: OrderItemInput[];
  currency?: string;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  items: OrderItemView[];
  total: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor: string | null;
}

export interface UpdateOrderRequest {
  customerId: string;
  items: OrderItemInput[];
  status: string;
  expectedVersion: number;
}

export interface DeleteOrderRequest {
  expectedVersion: number;
}

export interface ErrorBody {
  code: string;
  message: string;
  details?: string[];
}

/** Criterios opcionales de paginación para el listado de órdenes. */
export interface OrdersQuery {
  limit?: number;
  cursor?: string;
}

/** Estado de la orden tal como lo devuelve el servidor (texto libre en el contrato). */
export type EstadoPedido = string;

/** Plato de la carta; el precio lo fija el servidor y el navegador solo lo muestra. */
export interface Plato {
  productId: string;
  nombre: string;
  precio: number;
}

/** Línea de una orden ya persistida, con la misma forma que OrderItemView. */
export type LineaPedido = OrderItemView;

/**
 * Orden vista como snapshot de interfaz. Su forma es compatible con
 * OrderResponse para poder combinarla con él sin conflictos de tipo.
 */
export interface Pedido {
  orderId: string;
  customerId: string;
  items: LineaPedido[];
  total: number;
  currency: string;
  status: EstadoPedido;
  version: number;
  createdAt: string;
  updatedAt: string;
}

/** Alias del cuerpo de registro usado por los adaptadores de transporte. */
export type cuerpo = RegisterOrderRequest;

/**
 * Exclusión solicitada para una línea, por ejemplo "sin cebolla". Es estado
 * de edición de la interfaz: el contrato HTTP actual solo transporta
 * productId y quantity, por lo que las exclusiones no se envían al servidor.
 */
export type OrderExclusion = string;

export interface OrderLineDraft {
  productId: string;
  quantity: number;
  exclusions: OrderExclusion[];
}

export interface OrderDraft {
  orderId: string;
  customerId: string;
  currency: string;
  items: OrderLineDraft[];
}

/** Alias de lectura frecuente en componentes y pruebas. */
export type Order = OrderResponse;
export type OrderPage = OrderPageResponse;
export type CreateOrderBody = RegisterOrderRequest;

export const DEFAULT_ORDERS_LIMIT = 20;
export const DEFAULT_CURRENCY = 'USD';

export function createOrderLineDraft(productId = '', quantity = 1): OrderLineDraft {
  return {
    productId: productId.trim(),
    quantity: Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 1,
    exclusions: [],
  };
}

export function createEmptyOrderDraft(orderId = ''): OrderDraft {
  return {
    orderId,
    customerId: '',
    currency: DEFAULT_CURRENCY,
    items: [createOrderLineDraft()],
  };
}

export function normalizeExclusions(exclusions: readonly OrderExclusion[]): OrderExclusion[] {
  const seen = new Set<string>();
  const normalized: OrderExclusion[] = [];

  for (const rawExclusion of exclusions) {
    const exclusion = rawExclusion.trim().replace(/\s+/g, ' ');
    const key = exclusion.toLocaleLowerCase();
    if (exclusion.length > 0 && !seen.has(key)) {
      seen.add(key);
      normalized.push(exclusion);
    }
  }

  return normalized;
}

/**
 * Convierte las líneas editables al cuerpo que acepta la API. Descarta
 * espacios, agrupa productos repetidos y conserva únicamente cantidades
 * enteras positivas; no calcula precios ni totales en el navegador.
 */
export function toOrderItemInputs(lines: readonly OrderLineDraft[]): OrderItemInput[] {
  const quantities = new Map<string, number>();

  for (const line of lines) {
    const productId = line.productId.trim();
    if (productId.length === 0 || !Number.isFinite(line.quantity)) {
      continue;
    }
    const quantity = Math.floor(line.quantity);
    if (quantity <= 0) {
      continue;
    }
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }

  return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
}

export function toRegisterOrderRequest(draft: OrderDraft): RegisterOrderRequest {
  const currency = draft.currency.trim().toUpperCase();
  return {
    orderId: draft.orderId.trim(),
    customerId: draft.customerId.trim(),
    items: toOrderItemInputs(draft.items),
    ...(currency.length > 0 ? { currency } : {}),
  };
}

export function formatMoney(amount: number, currency: string): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const normalizedCurrency = currency.trim().toUpperCase() || DEFAULT_CURRENCY;

  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: normalizedCurrency,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${normalizedCurrency} ${safeAmount.toFixed(2)}`;
  }
}

export function hasNextPage(page: OrderPageResponse | null | undefined): boolean {
  return typeof page?.nextCursor === 'string' && page.nextCursor.length > 0;
}