import { ApiError } from '../model/api-error';
import type {
  DeleteOrderRequest,
  ErrorBody,
  OrderItemView,
  OrderPageResponse,
  OrderResponse,
  OrdersQuery,
  RegisterOrderRequest,
  UpdateOrderRequest,
} from '../model/orders';
import { ordersApiConfig } from '../orders-api.config';
import type { OrdersApiConfig } from '../orders-api.config';
import type { OrdersApiFactory, OrdersApiFactoryOptions, OrdersApiPort } from './orders-api.port';

const DEFAULT_BASE_URL = 'http://localhost:3000';
const DEFAULT_TIMEOUT_MS = 15000;

export interface HttpOrdersApiOptions {
  baseUrl?: string;
  fetcher?: typeof fetch;
  timeoutMs?: number;
  config?: OrdersApiConfig;
}

interface ResolvedHttpSettings {
  baseUrl: string;
  fetcher: typeof fetch;
  timeoutMs: number;
}

interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  query?: OrdersQuery;
  body?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function readFiniteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readFirstString(source: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = readNonEmptyString(source[key]);
    if (value) {
      return value;
    }
  }
  return null;
}

function readFirstNumber(source: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const value = readFiniteNumber(source[key]);
    if (value !== null) {
      return value;
    }
  }
  return null;
}

function invalidResponse(message: string, status = 0): ApiError {
  return new ApiError('INVALID_RESPONSE', message, status);
}

/** Serializa el cuerpo de la solicitud en JSON; falla con error tipado si no es posible. */
function serializeBody(payload: unknown): string {
  const serialized = JSON.stringify(payload);
  if (serialized === undefined) {
    throw new ApiError('SERIALIZATION_ERROR', 'No se pudo serializar el cuerpo de la solicitud.', 0);
  }
  return serialized;
}

function buildUrl(baseUrl: string, path: string, query?: OrdersQuery): string {
  const normalizedBase = baseUrl.trim().replace(/\/+$/, '') || DEFAULT_BASE_URL;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const params: string[] = [];

  if (query) {
    const limit = readFiniteNumber(query.limit);
    if (limit !== null) {
      params.push(`limit=${encodeURIComponent(String(Math.max(0, Math.trunc(limit))))}`);
    }

    const cursor = readNonEmptyString(query.cursor);
    if (cursor) {
      params.push(`cursor=${encodeURIComponent(cursor)}`);
    }
  }

  const queryString = params.length > 0 ? `?${params.join('&')}` : '';
  return `${normalizedBase}${normalizedPath}${queryString}`;
}

function parseOrderItem(payload: unknown, index: number, status: number): OrderItemView {
  if (!isRecord(payload)) {
    throw invalidResponse(`El producto ${index + 1} de la respuesta no es un objeto válido.`, status);
  }

  const productId = readNonEmptyString(payload.productId);
  const quantity = readFiniteNumber(payload.quantity);
  const unitPrice = readFiniteNumber(payload.unitPrice);
  const lineTotal = readFiniteNumber(payload.lineTotal);

  if (!productId || quantity === null || unitPrice === null || lineTotal === null) {
    throw invalidResponse(`El producto ${index + 1} de la respuesta no cumple el contrato.`, status);
  }

  return { productId, quantity, unitPrice, lineTotal };
}

function parseOrder(payload: unknown, status: number): OrderResponse {
  if (!isRecord(payload)) {
    throw invalidResponse('La respuesta de la orden no es un objeto JSON.', status);
  }

  const orderId = readNonEmptyString(payload.orderId);
  const customerId = readNonEmptyString(payload.customerId);
  const currency = readNonEmptyString(payload.currency);
  const orderStatus = readNonEmptyString(payload.status);
  const total = readFiniteNumber(payload.total);
  const version = readFiniteNumber(payload.version);
  const createdAt = readNonEmptyString(payload.createdAt);
  const updatedAt = readNonEmptyString(payload.updatedAt);
  const items = payload.items;

  if (
    !orderId ||
    !customerId ||
    !currency ||
    !orderStatus ||
    total === null ||
    version === null ||
    !createdAt ||
    !updatedAt ||
    !Array.isArray(items)
  ) {
    throw invalidResponse('La respuesta de la orden no cumple el contrato esperado.', status);
  }

  return {
    orderId,
    customerId,
    items: items.map((item, index) => parseOrderItem(item, index, status)),
    total,
    currency,
    status: orderStatus,
    version,
    createdAt,
    updatedAt,
  };
}

function parseOrderPage(payload: unknown, status: number): OrderPageResponse {
  if (!isRecord(payload) || !Array.isArray(payload.items)) {
    throw invalidResponse('La respuesta paginada de órdenes no cumple el contrato esperado.', status);
  }

  const nextCursor = payload.nextCursor;

  return {
    items: payload.items.map((item) => parseOrder(item, status)),
    nextCursor: typeof nextCursor === 'string' && nextCursor.length > 0 ? nextCursor : null,
  };
}

function parseErrorBody(payload: unknown, status: number, statusText: string): ErrorBody {
  const fallbackMessage =
    statusText.trim() || `La solicitud al servicio de órdenes falló con estado HTTP ${status}.`;

  if (!isRecord(payload)) {
    return { code: `HTTP_${status}`, message: fallbackMessage };
  }

  const code = readNonEmptyString(payload.code) ?? `HTTP_${status}`;
  const message = readNonEmptyString(payload.message) ?? fallbackMessage;
  const details = Array.isArray(payload.details)
    ? payload.details.filter((detail): detail is string => typeof detail === 'string')
    : [];

  return details.length > 0 ? { code, message, details } : { code, message };
}

function parseJsonPayload(rawBody: string, status: number): unknown {
  if (!rawBody.trim()) {
    return undefined;
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    throw invalidResponse('La respuesta del servicio de órdenes no es JSON válido.', status);
  }
}

function resolveSettings(options: HttpOrdersApiOptions): ResolvedHttpSettings {
  const configured: Record<string, unknown> = isRecord(options.config ?? ordersApiConfig)
    ? ((options.config ?? ordersApiConfig) as unknown as Record<string, unknown>)
    : {};

  const baseUrl =
    readNonEmptyString(options.baseUrl) ??
    readFirstString(configured, ['baseUrl', 'baseURL', 'apiUrl', 'apiBaseUrl', 'url', 'endpoint']) ??
    DEFAULT_BASE_URL;

  const timeoutCandidate =
    readFiniteNumber(options.timeoutMs) ??
    readFirstNumber(configured, ['timeoutMs', 'timeout']) ??
    DEFAULT_TIMEOUT_MS;

  const fetcher = options.fetcher ?? globalThis.fetch.bind(globalThis);

  return {
    baseUrl,
    fetcher,
    timeoutMs: timeoutCandidate > 0 ? timeoutCandidate : DEFAULT_TIMEOUT_MS,
  };
}

async function requestJson<T>(
  settings: ResolvedHttpSettings,
  request: HttpRequest,
  parse: (payload: unknown, status: number) => T,
): Promise<T> {
  const url = buildUrl(settings.baseUrl, request.path, request.query);
  const init: RequestInit = {
    method: request.method,
    headers: { Accept: 'application/json' },
  };

  if (request.body !== undefined) {
    (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
    init.body = serializeBody(request.body);
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  if (controller && settings.timeoutMs > 0) {
    timeoutId = setTimeout(() => controller.abort(), settings.timeoutMs);
    init.signal = controller.signal;
  }

  let response: Response;

  try {
    response = await settings.fetcher(url, init);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (controller?.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      throw new ApiError('TIMEOUT', 'La solicitud al servicio de órdenes excedió el tiempo de espera.', 0);
    }
    throw new ApiError('NETWORK_ERROR', 'No fue posible comunicarse con el servicio de órdenes.', 0);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let rawBody: string;

  try {
    rawBody = await response.text();
  } catch {
    throw new ApiError('NETWORK_ERROR', 'No se pudo leer la respuesta del servicio de órdenes.', response.status);
  }

  const payload = parseJsonPayload(rawBody, response.status);

  if (!response.ok) {
    const body = parseErrorBody(payload, response.status, response.statusText);
    throw new ApiError(response.status, body);
  }

  return parse(payload, response.status);
}

/** Crea el adaptador HTTP del puerto de órdenes con fetch inyectable. */
export function createHttpOrdersApi(options: HttpOrdersApiOptions = {}): OrdersApiPort {
  const settings = resolveSettings(options);

  return {
    listOrders: (query?: OrdersQuery) =>
      requestJson(settings, { method: 'GET', path: '/orders', query }, parseOrderPage),

    createOrder: (request: RegisterOrderRequest) =>
      requestJson(
        settings,
        { method: 'POST', path: '/orders', body: request },
        (payload, status) => parseOrder(payload, status),
      ),

    updateOrder: (orderId: string, request: UpdateOrderRequest) =>
      requestJson(
        settings,
        { method: 'PUT', path: `/orders/${encodeURIComponent(orderId)}`, body: request },
        (payload, status) => parseOrder(payload, status),
      ),

    deleteOrder: async (orderId: string, request: DeleteOrderRequest) => {
      await requestJson(
        settings,
        { method: 'DELETE', path: `/orders/${encodeURIComponent(orderId)}`, body: request },
        () => undefined,
      );
    },
  };
}

let defaultOrdersApi: OrdersApiPort | null = null;

function getDefaultOrdersApi(): OrdersApiPort {
  if (!defaultOrdersApi) {
    defaultOrdersApi = createHttpOrdersApi({ config: ordersApiConfig });
  }
  return defaultOrdersApi;
}

export function getOrdersApi(): OrdersApiPort {
  return getDefaultOrdersApi();
}

/**
 * Instancia perezosa: la configuración se resuelve en la primera llamada para
 * no romper el ciclo de imports entre la configuración y el adaptador.
 */
export const httpOrdersApi: OrdersApiPort = {
  listOrders: (query?: OrdersQuery) => getDefaultOrdersApi().listOrders(query),
  createOrder: (request: RegisterOrderRequest) => getDefaultOrdersApi().createOrder(request),
  updateOrder: (orderId: string, request: UpdateOrderRequest) =>
    getDefaultOrdersApi().updateOrder(orderId, request),
  deleteOrder: (orderId: string, request: DeleteOrderRequest) =>
    getDefaultOrdersApi().deleteOrder(orderId, request),
};

export const ordersApi: OrdersApiPort = httpOrdersApi;
export const ordersApiAdapter: OrdersApiPort = httpOrdersApi;
export const createOrdersApiAdapter = createHttpOrdersApi;

export const createOrdersApi: OrdersApiFactory = (options: OrdersApiFactoryOptions) =>
  createHttpOrdersApi({
    baseUrl: options.baseUrl,
    fetcher: options.fetcher,
    timeoutMs: options.timeoutMs,
  });

export default httpOrdersApi;