import { useCallback, useEffect, useRef, useState } from 'react';
import type { OrdersApiPort } from './api/orders-api.port';
import { ApiError } from './model/api-error';
import {
  cuerpo,
  type CreateOrderBody,
  type EstadoPedido,
  type OrderDraft,
  type OrderItemInput,
  type OrderLineDraft,
  type OrderPageResponse,
  type OrderResponse,
  type OrdersQuery,
  type Pedido,
  type Plato,
  type RegisterOrderRequest,
  type UpdateOrderRequest,
} from './model/orders';
import { ordersApiConfig } from './orders-api.config';

export type PedidoVista = Pedido & OrderResponse;
export type OrdersRequestStatus = 'idle' | 'loading' | 'ready' | 'error';
export type OrderReference = string | PedidoVista;
export type RegistrarPedidoInput =
  | OrderDraft
  | RegisterOrderRequest
  | Pedido
  | Record<string, unknown>
  | string;

export interface UseOrdersOptions {
  api?: OrdersApiPort | null;
  ordersApi?: OrdersApiPort | null;
  client?: OrdersApiPort | null;
  service?: OrdersApiPort | null;
  carta?: readonly Plato[];
  platos?: readonly Plato[];
  cartaInicial?: readonly Plato[];
  initialCarta?: readonly Plato[];
  pageSize?: number;
  limit?: number;
  autoLoad?: boolean;
  initialQuery?: OrdersQuery;
  onOrderCreated?: (order: OrderResponse) => void;
  onOrderUpdated?: (order: OrderResponse) => void;
  onOrderDeleted?: (orderId: string) => void;
  onError?: (error: ApiError) => void;
}

export interface UseOrdersResult {
  api: OrdersApiPort | null;
  config: typeof ordersApiConfig;
  rutas: typeof ordersApiConfig.routes;
  carta: Plato[];
  platos: Plato[];
  menu: Plato[];
  pedidos: PedidoVista[];
  orders: PedidoVista[];
  pagina: OrderPageResponse | null;
  page: OrderPageResponse | null;
  nextCursor: string | null;
  cursor: string | null;
  hasMore: boolean;
  hayMas: boolean;
  pedidoSeleccionado: PedidoVista | null;
  selectedOrder: PedidoVista | null;
  ultimoPedidoCreado: PedidoVista | null;
  lastCreatedOrder: PedidoVista | null;
  ultimoPedidoActualizado: PedidoVista | null;
  error: ApiError | null;
  listError: ApiError | null;
  errorListado: ApiError | null;
  mutationError: ApiError | null;
  errorMutacion: ApiError | null;
  cartaError: ApiError | null;
  status: OrdersRequestStatus;
  requestStatus: OrdersRequestStatus;
  isLoading: boolean;
  loading: boolean;
  cargando: boolean;
  isLoadingOrders: boolean;
  isLoadingMore: boolean;
  isCartaLoading: boolean;
  isLoadingCarta: boolean;
  isSubmitting: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  isMutating: boolean;
  notice: string | null;
  mensaje: string | null;
  cargarCarta: (
    source?: readonly Plato[] | (() => Promise<readonly Plato[]>),
  ) => Promise<Plato[]>;
  loadMenu: (
    source?: readonly Plato[] | (() => Promise<readonly Plato[]>),
  ) => Promise<Plato[]>;
  actualizarCarta: (platos: readonly Plato[]) => Plato[];
  cargarPedidos: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  listarPedidos: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  loadOrders: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  cargarPrimeraPagina: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  refrescarPedidos: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  cargarMasPedidos: () => Promise<OrderPageResponse | null>;
  loadMoreOrders: () => Promise<OrderPageResponse | null>;
  registrarPedido: (
    input: RegistrarPedidoInput,
    customerId?: string,
    items?: OrderItemInput[],
    currency?: string,
  ) => Promise<PedidoVista>;
  crearPedido: (
    input: RegistrarPedidoInput,
    customerId?: string,
    items?: OrderItemInput[],
    currency?: string,
  ) => Promise<PedidoVista>;
  createOrder: (
    input: RegistrarPedidoInput,
    customerId?: string,
    items?: OrderItemInput[],
    currency?: string,
  ) => Promise<PedidoVista>;
  actualizarPedido: (
    reference: OrderReference,
    request: UpdateOrderRequest,
  ) => Promise<PedidoVista>;
  updateOrder: (
    reference: OrderReference,
    request: UpdateOrderRequest,
  ) => Promise<PedidoVista>;
  cambiarEstado: (
    reference: OrderReference,
    estado: EstadoPedido | string,
    expectedVersion?: number,
  ) => Promise<PedidoVista>;
  cambiarEstadoPedido: (
    reference: OrderReference,
    estado: EstadoPedido | string,
    expectedVersion?: number,
  ) => Promise<PedidoVista>;
  updateOrderStatus: (
    reference: OrderReference,
    estado: EstadoPedido | string,
    expectedVersion?: number,
  ) => Promise<PedidoVista>;
  eliminarPedido: (reference: OrderReference, expectedVersion?: number) => Promise<void>;
  deleteOrder: (reference: OrderReference, expectedVersion?: number) => Promise<void>;
  seleccionarPedido: (reference: OrderReference | null) => void;
  selectOrder: (reference: OrderReference | null) => void;
  limpiarError: () => void;
  clearError: () => void;
  limpiarAviso: () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOrdersApiPort(value: unknown): value is OrdersApiPort {
  return isRecord(value) && typeof value.listOrders === 'function';
}

function firstValue(
  source: Record<string, unknown>,
  keys: readonly string[],
): unknown {
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null) {
      return value;
    }
  }
  return undefined;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function normalizeExclusions(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function normalizeDraftLine(value: unknown): OrderLineDraft | null {
  if (!isRecord(value)) {
    return null;
  }

  return {
    productId: asText(firstValue(value, ['productId', 'productoId', 'platoId', 'id'])),
    quantity:
      asFiniteNumber(firstValue(value, ['quantity', 'cantidad', 'units'])) ?? 0,
    exclusions: normalizeExclusions(
      firstValue(value, ['exclusions', 'exclusiones', 'excludedIngredients']),
    ),
  };
}

function normalizeDraft(input: unknown): OrderDraft {
  const source = isRecord(input) ? input : {};
  const rawItems = firstValue(source, ['items', 'productos', 'lineas', 'lines']);
  const items = Array.isArray(rawItems)
    ? rawItems
        .map((line) => normalizeDraftLine(line))
        .filter((line): line is OrderLineDraft => line !== null)
    : [];

  return {
    orderId: asText(firstValue(source, ['orderId', 'id', 'idPedido', 'pedidoId'])),
    customerId: asText(
      firstValue(source, ['customerId', 'clienteId', 'cliente', 'clientId']),
    ),
    currency:
      asText(firstValue(source, ['currency', 'moneda'])) || 'USD',
    items,
  };
}

function validateDraft(draft: OrderDraft): string[] {
  const details: string[] = [];

  if (!draft.orderId) {
    details.push('Indica el identificador de la orden.');
  }
  if (!draft.customerId) {
    details.push('Indica el cliente de la orden.');
  }
  if (draft.items.length === 0) {
    details.push('Agrega al menos un producto a la orden.');
  }

  draft.items.forEach((line, index) => {
    if (!line.productId.trim()) {
      details.push(`La línea ${index + 1} no tiene producto.`);
    }
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      details.push(`La cantidad de la línea ${index + 1} debe ser un entero mayor que cero.`);
    }
  });

  return details;
}

function toItemInputs(value: unknown): OrderItemInput[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const items: OrderItemInput[] = [];
  for (const rawItem of value) {
    if (!isRecord(rawItem)) {
      continue;
    }
    const productId = asText(
      firstValue(rawItem, ['productId', 'productoId', 'platoId', 'id']),
    );
    if (!productId) {
      continue;
    }
    items.push({
      productId,
      quantity:
        asFiniteNumber(firstValue(rawItem, ['quantity', 'cantidad', 'units'])) ?? 0,
    });
  }
  return items;
}

function invokeCuerpo(draft: OrderDraft): unknown {
  const builder = cuerpo as unknown as (...args: unknown[]) => unknown;

  if (builder.length >= 3) {
    return builder(draft.orderId, draft.customerId, draft.items, draft.currency);
  }
  if (builder.length === 2) {
    return builder(draft, draft.currency);
  }
  return builder(draft);
}

function buildRequestBody(draft: OrderDraft): RegisterOrderRequest {
  let built: unknown = null;
  try {
    built = invokeCuerpo(draft);
  } catch {
    built = null;
  }

  const source = isRecord(built) ? built : {};
  const builtItems = toItemInputs(
    firstValue(source, ['items', 'productos', 'lineas']),
  );
  const fallbackItems = draft.items.map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
  }));

  return {
    orderId:
      asText(firstValue(source, ['orderId', 'id', 'idPedido'])) || draft.orderId,
    customerId:
      asText(firstValue(source, ['customerId', 'clienteId', 'cliente'])) ||
      draft.customerId,
    items: builtItems.length > 0 ? builtItems : fallbackItems,
    currency:
      asText(firstValue(source, ['currency', 'moneda'])) || draft.currency || 'USD',
  };
}

function toPedidoVista(order: OrderResponse): PedidoVista {
  return order as PedidoVista;
}

function normalizePage(page: OrderPageResponse): OrderPageResponse {
  const source = isRecord(page) ? page : {};
  const rawItems = source.items;
  const items: OrderResponse[] = [];

  if (Array.isArray(rawItems)) {
    for (const rawOrder of rawItems) {
      if (isRecord(rawOrder)) {
        items.push(rawOrder as unknown as OrderResponse);
      }
    }
  }

  const rawCursor = source.nextCursor;
  const nextCursor =
    typeof rawCursor === 'string' && rawCursor.trim() ? rawCursor : null;

  return { items, nextCursor };
}

function normalizeQuery(query?: OrdersQuery | number): OrdersQuery {
  if (typeof query === 'number' && Number.isFinite(query)) {
    return { limit: Math.max(1, Math.floor(query)) };
  }
  return query ? { ...query } : {};
}

function normalizePageSize(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 10;
}

function orderKey(order: PedidoVista): string {
  const source = order as unknown as Record<string, unknown>;
  return asText(firstValue(source, ['orderId', 'id', 'idPedido']));
}

function orderReferenceId(reference: OrderReference): string {
  if (typeof reference === 'string') {
    return reference.trim();
  }
  return orderKey(reference);
}

function findPedido(
  pedidos: readonly PedidoVista[],
  reference: OrderReference,
): PedidoVista | null {
  if (typeof reference !== 'string') {
    return reference;
  }

  const id = reference.trim();
  return pedidos.find((pedido) => orderKey(pedido) === id) ?? null;
}

function estadoToText(estado: EstadoPedido | string): string {
  if (typeof estado === 'string') {
    return estado.trim();
  }
  if (isRecord(estado)) {
    return asText(firstValue(estado, ['value', 'status', 'estado', 'nombre', 'code']));
  }
  return String(estado);
}

function buildUpdateRequest(
  order: PedidoVista,
  estado: EstadoPedido | string,
  expectedVersion?: number,
): UpdateOrderRequest {
  const source = order as unknown as Record<string, unknown>;
  const customerId = asText(
    firstValue(source, ['customerId', 'clienteId', 'cliente']),
  );
  const items = toItemInputs(firstValue(source, ['items', 'productos', 'lineas']));
  const status =
    estadoToText(estado) ||
    asText(firstValue(source, ['status', 'estado', 'orderStatus']));
  const version =
    expectedVersion !== undefined
      ? expectedVersion
      : asFiniteNumber(firstValue(source, ['version', 'versionNumber']));

  if (!customerId) {
    throw new ApiError(
      'INVALID_ORDER',
      'La orden no contiene el cliente necesario para actualizarla.',
      422,
    );
  }
  if (!status) {
    throw new ApiError(
      'INVALID_ORDER_STATUS',
      'Indica el estado que debe tener la orden.',
      422,
    );
  }
  if (
    items.length === 0 ||
    items.some((item) => !Number.isInteger(item.quantity) || item.quantity <= 0)
  ) {
    throw new ApiError(
      'INVALID_ORDER_ITEMS',
      'La orden debe conservar productos con cantidades válidas.',
      422,
    );
  }
  if (version === null || !Number.isInteger(version) || version < 0) {
    throw new ApiError(
      'INVALID_ORDER_VERSION',
      'No se pudo determinar la versión de la orden que estás modificando.',
      422,
    );
  }

  return {
    customerId,
    items,
    status,
    expectedVersion: version,
  };
}

export function useOrders(
  apiOrOptions: OrdersApiPort | UseOrdersOptions | null = {},
  maybeOptions: Omit<UseOrdersOptions, 'api' | 'ordersApi'> = {},
): UseOrdersResult {
  const directApi = isOrdersApiPort(apiOrOptions) ? apiOrOptions : null;
  const optionBag: UseOrdersOptions = directApi
    ? maybeOptions
    : (apiOrOptions ?? {});

  const service =
    directApi ??
    optionBag.api ??
    optionBag.ordersApi ??
    optionBag.client ??
    optionBag.service ??
    null;

  const initialCarta =
    optionBag.cartaInicial ??
    optionBag.initialCarta ??
    optionBag.carta ??
    optionBag.platos ??
    [];
  const pageSize = normalizePageSize(optionBag.pageSize ?? optionBag.limit);
  const autoLoad = optionBag.autoLoad ?? true;

  const [carta, setCarta] = useState<Plato[]>(() => [...initialCarta]);
  const [pedidos, setPedidos] = useState<PedidoVista[]>([]);
  const [pagina, setPagina] = useState<OrderPageResponse | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState<PedidoVista | null>(
    null,
  );
  const [ultimoPedidoCreado, setUltimoPedidoCreado] =
    useState<PedidoVista | null>(null);
  const [ultimoPedidoActualizado, setUltimoPedidoActualizado] =
    useState<PedidoVista | null>(null);

  const [requestStatus, setRequestStatus] = useState<OrdersRequestStatus>('idle');
  const [error, setError] = useState<ApiError | null>(null);
  const [listError, setListError] = useState<ApiError | null>(null);
  const [mutationError, setMutationError] = useState<ApiError | null>(null);
  const [cartaError, setCartaError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isCartaLoading, setIsCartaLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const mountedRef = useRef(true);
  const listRequestRef = useRef(0);

  const onError = optionBag.onError;
  const onOrderCreated = optionBag.onOrderCreated;
  const onOrderUpdated = optionBag.onOrderUpdated;
  const onOrderDeleted = optionBag.onOrderDeleted;
  const initialQueryLimit = optionBag.initialQuery?.limit;
  const initialQueryCursor = optionBag.initialQuery?.cursor;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      listRequestRef.current += 1;
    };
  }, []);

  const notifyError = useCallback(
    (cause: unknown, fallback: string): ApiError => {
      const apiError = ApiError.fromUnknown(cause, fallback);
      if (mountedRef.current) {
        setError(apiError);
        onError?.(apiError);
      }
      return apiError;
    },
    [onError],
  );

  const requireApi = useCallback((): OrdersApiPort => {
    if (!service) {
      throw new ApiError(
        'ORDERS_API_UNAVAILABLE',
        'No se configuró el servicio de órdenes.',
        0,
      );
    }
    return service;
  }, [service]);

  const cargarPedidos = useCallback(
    async (query?: OrdersQuery | number): Promise<OrderPageResponse> => {
      const requestId = listRequestRef.current + 1;
      listRequestRef.current = requestId;

      if (mountedRef.current) {
        setIsLoading(true);
        setListError(null);
        setError(null);
        setRequestStatus('loading');
      }

      try {
        const api = requireApi();
        const request: OrdersQuery = {
          limit: pageSize,
          ...normalizeQuery(query),
        };
        const page = normalizePage(await api.listOrders(request));

        if (mountedRef.current && listRequestRef.current === requestId) {
          setPedidos(page.items.map(toPedidoVista));
          setPagina(page);
          setNextCursor(page.nextCursor);
          setRequestStatus('ready');
        }

        return page;
      } catch (cause) {
        const apiError = notifyError(
          cause,
          'No se pudieron cargar los pedidos.',
        );
        if (mountedRef.current && listRequestRef.current === requestId) {
          setListError(apiError);
          setRequestStatus('error');
        }
        throw apiError;
      } finally {
        if (mountedRef.current && listRequestRef.current === requestId) {
          setIsLoading(false);
        }
      }
    },
    [pageSize, requireApi, notifyError],
  );

  const cargarMasPedidos = useCallback(async (): Promise<OrderPageResponse | null> => {
    if (!nextCursor) {
      return pagina;
    }

    setIsLoadingMore(true);
    setListError(null);

    try {
      const api = requireApi();
      const page = normalizePage(
        await api.listOrders({ limit: pageSize, cursor: nextCursor }),
      );
      const incoming = page.items.map(toPedidoVista);

      if (mountedRef.current) {
        setPedidos((current) => {
          const known = new Set(current.map(orderKey));
          const nuevos = incoming.filter((order) => !known.has(orderKey(order)));
          return [...current, ...nuevos];
        });
        setPagina(page);
        setNextCursor(page.nextCursor);
      }

      return page;
    } catch (cause) {
      const apiError = notifyError(
        cause,
        'No se pudo cargar la siguiente página de pedidos.',
      );
      if (mountedRef.current) {
        setListError(apiError);
      }
      throw apiError;
    } finally {
      if (mountedRef.current) {
        setIsLoadingMore(false);
      }
    }
  }, [nextCursor, pagina, pageSize, requireApi, notifyError]);

  const cargarCarta = useCallback(
    async (
      source?: readonly Plato[] | (() => Promise<readonly Plato[]>),
    ): Promise<Plato[]> => {
      setIsCartaLoading(true);
      setCartaError(null);

      try {
        let next: readonly Plato[];
        if (typeof source === 'function') {
          next = await source();
        } else if (Array.isArray(source)) {
          next = source;
        } else {
          next = carta.length > 0 ? carta : initialCarta;
        }

        const snapshot = Array.isArray(next) ? [...next] : [];
        if (mountedRef.current) {
          setCarta(snapshot);
        }
        return snapshot;
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo cargar la carta.');
        if (mountedRef.current) {
          setCartaError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsCartaLoading(false);
        }
      }
    },
    [carta, initialCarta, notifyError],
  );

  const actualizarCarta = useCallback((platos: readonly Plato[]): Plato[] => {
    const snapshot = Array.isArray(platos) ? [...platos] : [];
    if (mountedRef.current) {
      setCarta(snapshot);
    }
    return snapshot;
  }, []);

  const registrarPedido = useCallback(
    async (
      input: RegistrarPedidoInput,
      customerId?: string,
      items?: OrderItemInput[],
      currency?: string,
    ): Promise<PedidoVista> => {
      setIsSubmitting(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        const draft = normalizeDraft(
          typeof input === 'string'
            ? {
                orderId: input,
                customerId: customerId ?? '',
                items: items ?? [],
                currency: currency ?? 'USD',
              }
            : input,
        );
        const details = validateDraft(draft);

        if (details.length > 0) {
          throw new ApiError(
            'VALIDATION_ERROR',
            'Revisa los datos del pedido antes de enviarlo.',
            400,
            details,
          );
        }

        const request: CreateOrderBody = buildRequestBody(draft);
        const created = await api.createOrder(request);
        const vista = toPedidoVista(created);

        if (mountedRef.current) {
          setPedidos((current) => [
            vista,
            ...current.filter((order) => orderKey(order) !== orderKey(vista)),
          ]);
          setUltimoPedidoCreado(vista);
          setNotice(`Pedido ${created.orderId} registrado correctamente.`);
          setRequestStatus('ready');
        }

        onOrderCreated?.(created);
        return vista;
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo registrar el pedido.');
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsSubmitting(false);
        }
      }
    },
    [requireApi, notifyError, onOrderCreated],
  );

  const applyUpdatedOrder = useCallback((updated: OrderResponse): PedidoVista => {
    const vista = toPedidoVista(updated);

    if (mountedRef.current) {
      setPedidos((current) => {
        const id = orderKey(vista);
        const exists = current.some((order) => orderKey(order) === id);
        return exists
          ? current.map((order) => (orderKey(order) === id ? vista : order))
          : [vista, ...current];
      });
      setUltimoPedidoActualizado(vista);
      setPedidoSeleccionado((current) =>
        current && orderKey(current) === orderKey(vista) ? vista : current,
      );
      setNotice(`Pedido ${updated.orderId} actualizado. Versión ${updated.version}.`);
      setRequestStatus('ready');
    }

    return vista;
  }, []);

  const actualizarPedido = useCallback(
    async (
      reference: OrderReference,
      request: UpdateOrderRequest,
    ): Promise<PedidoVista> => {
      const orderId = orderReferenceId(reference);
      setIsUpdating(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        if (!orderId) {
          throw new ApiError(
            'INVALID_ORDER_ID',
            'Indica la orden que deseas actualizar.',
            400,
          );
        }

        const updated = await api.updateOrder(orderId, request);
        const vista = applyUpdatedOrder(updated);
        onOrderUpdated?.(updated);
        return vista;
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo actualizar el pedido.');
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsUpdating(false);
        }
      }
    },
    [requireApi, notifyError, applyUpdatedOrder, onOrderUpdated],
  );

  const cambiarEstado = useCallback(
    async (
      reference: OrderReference,
      estado: EstadoPedido | string,
      expectedVersion?: number,
    ): Promise<PedidoVista> => {
      setIsUpdating(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        const order =
          findPedido(pedidos, reference) ??
          (ultimoPedidoActualizado &&
          orderKey(ultimoPedidoActualizado) === orderReferenceId(reference)
            ? ultimoPedidoActualizado
            : null);

        if (!order) {
          throw new ApiError(
            'ORDER_NOT_FOUND',
            'No se encontró la orden en el estado actual de la vista.',
            404,
          );
        }

        const orderId = orderReferenceId(reference);
        const request = buildUpdateRequest(order, estado, expectedVersion);
        const updated = await api.updateOrder(orderId, request);
        const vista = applyUpdatedOrder(updated);
        onOrderUpdated?.(updated);
        return vista;
      } catch (cause) {
        const apiError = notifyError(
          cause,
          'No se pudo cambiar el estado del pedido.',
        );
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsUpdating(false);
        }
      }
    },
    [
      pedidos,
      ultimoPedidoActualizado,
      requireApi,
      notifyError,
      applyUpdatedOrder,
      onOrderUpdated,
    ],
  );

  const eliminarPedido = useCallback(
    async (reference: OrderReference, expectedVersion?: number): Promise<void> => {
      setIsDeleting(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        const orderId = orderReferenceId(reference);
        const order = findPedido(pedidos, reference);
        const source = order
          ? (order as unknown as Record<string, unknown>)
          : null;
        const version =
          expectedVersion !== undefined
            ? expectedVersion
            : source
              ? asFiniteNumber(firstValue(source, ['version', 'versionNumber']))
              : null;

        if (!orderId) {
          throw new ApiError(
            'INVALID_ORDER_ID',
            'Indica la orden que deseas eliminar.',
            400,
          );
        }
        if (version === null || !Number.isInteger(version) || version < 0) {
          throw new ApiError(
            'INVALID_ORDER_VERSION',
            'No se pudo determinar la versión de la orden que deseas eliminar.',
            422,
          );
        }

        await api.deleteOrder(orderId, { expectedVersion: version });

        if (mountedRef.current) {
          setPedidos((current) =>
            current.filter((item) => orderKey(item) !== orderId),
          );
          setPedidoSeleccionado((current) =>
            current && orderKey(current) === orderId ? null : current,
          );
          setUltimoPedidoActualizado((current) =>
            current && orderKey(current) === orderId ? null : current,
          );
          setNotice(`Pedido ${orderId} eliminado.`);
        }

        onOrderDeleted?.(orderId);
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo eliminar el pedido.');
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsDeleting(false);
        }
      }
    },
    [pedidos, requireApi, notifyError, onOrderDeleted],
  );

  const seleccionarPedido = useCallback(
    (reference: OrderReference | null): void => {
      if (reference === null) {
        setPedidoSeleccionado(null);
        return;
      }
      setPedidoSeleccionado(findPedido(pedidos, reference));
    },
    [pedidos],
  );

  const limpiarError = useCallback((): void => {
    setError(null);
    setListError(null);
    setMutationError(null);
    setCartaError(null);
  }, []);

  const limpiarAviso = useCallback((): void => {
    setNotice(null);
  }, []);

  useEffect(() => {
    if (!autoLoad || !service) {
      return;
    }

    const query: OrdersQuery = {};
    if (typeof initialQueryLimit === 'number') {
      query.limit = initialQueryLimit;
    }
    if (typeof initialQueryCursor === 'string') {
      query.cursor = initialQueryCursor;
    }

    void cargarPedidos(query).catch(() => undefined);
  }, [
    autoLoad,
    service,
    cargarPedidos,
    initialQueryLimit,
    initialQueryCursor,
  ]);

  const isLoadingAny = isLoading || isLoadingMore;
  const hasMore = nextCursor !== null;

  return {
    api: service,
    config: ordersApiConfig,
    rutas: ordersApiConfig.routes,
    carta,
    platos: carta,
    menu: carta,
    pedidos,
    orders: pedidos,
    pagina,
    page: pagina,
    nextCursor,
    cursor: nextCursor,
    hasMore,
    hayMas: hasMore,
    pedidoSeleccionado,
    selectedOrder: pedidoSeleccionado,
    ultimoPedidoCreado,
    lastCreatedOrder: ultimoPedidoCreado,
    ultimoPedidoActualizado,
    error,
    listError,
    errorListado: listError,
    mutationError,
    errorMutacion: mutationError,
    cartaError,
    status: requestStatus,
    requestStatus,
    isLoading: isLoadingAny,
    loading: isLoadingAny,
    cargando: isLoadingAny,
    isLoadingOrders: isLoading,
    isLoadingMore,
    isCartaLoading,
    isLoadingCarta: isCartaLoading,
    isSubmitting,
    isUpdating,
    isDeleting,
    isMutating: isSubmitting || isUpdating || isDeleting,
    notice,
    mensaje: notice,
    cargarCarta,
    loadMenu: cargarCarta,
    actualizarCarta,
    cargarPedidos,
    listarPedidos: cargarPedidos,
    loadOrders: cargarPedidos,
    cargarPrimeraPagina: cargarPedidos,
    refrescarPedidos: cargarPedidos,
    cargarMasPedidos,
    loadMoreOrders: cargarMasPedidos,
    registrarPedido,
    crearPedido: registrarPedido,
    createOrder: registrarPedido,
    actualizarPedido,
    updateOrder: actualizarPedido,
    cambiarEstado,
    cambiarEstadoPedido: cambiarEstado,
    updateOrderStatus: cambiarEstado,
    eliminarPedido,
    deleteOrder: eliminarPedido,
    seleccionarPedido,
    selectOrder: seleccionarPedido,
    limpiarError,
    clearError: limpiarError,
    limpiarAviso,
  };
}

export default useOrders;