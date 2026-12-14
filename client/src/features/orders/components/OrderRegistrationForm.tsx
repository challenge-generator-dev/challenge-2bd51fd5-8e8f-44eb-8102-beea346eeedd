import { createContext, useContext, useId, useRef, useState } from 'react';
import type { FormEvent, ReactElement } from 'react';

import { ApiError } from '../model/api-error';
import type { OrdersApi } from '../api/orders-api.port';
import {
  cuerpo,
  sin,
  type CreateOrderBody,
  type EstadoPedido,
  type LineaPedido,
  type OrderExclusion,
  type OrderItemInput,
  type OrderLineDraft,
  type OrderResponse,
  type Pedido,
  type Plato,
} from '../model/orders';
import * as ordersApiConfig from '../orders-api.config';

export type PlatoFormulario = Plato;
export type LineaPedidoFormulario = LineaPedido;
export type PedidoFormulario = Pedido;
export type EstadoPedidoFormulario = EstadoPedido;

export interface OrderRegistrationFormProps {
  api?: OrdersApi;
  ordersApi?: OrdersApi;
  onCreated?: (order: OrderResponse) => void;
}

interface ProductoDisponible {
  productId: string;
  nombre: string;
  referencia?: Plato;
}

interface LineaFormulario {
  id: string;
  productId: string;
  quantity: string;
  exclusions: string;
  referencia?: LineaPedido;
}

interface SubmissionError {
  title: string;
  message: string;
  details: string[];
  retryable: boolean;
}

type OrdersApiAlias = {
  listOrders?: OrdersApi['listOrders'];
  createOrder?: OrdersApi['createOrder'];
  updateOrder?: OrdersApi['updateOrder'];
  deleteOrder?: OrdersApi['deleteOrder'];
  list?: OrdersApi['listOrders'];
  create?: OrdersApi['createOrder'];
  update?: OrdersApi['updateOrder'];
  remove?: OrdersApi['deleteOrder'];
  delete?: OrdersApi['deleteOrder'];
};

const PRODUCTOS_SUGERIDOS: readonly ProductoDisponible[] = [
  { productId: 'PLATO-001', nombre: 'Plato del día' },
  { productId: 'PLATO-002', nombre: 'Plato vegetariano' },
  { productId: 'BEBIDA-001', nombre: 'Bebida natural' },
];

export const OrderRegistrationFormApiContext = createContext<OrdersApi | null>(null);

let secuenciaLineas = 0;

function nuevaLinea(): LineaFormulario {
  secuenciaLineas += 1;
  return {
    id: `linea-${secuenciaLineas}`,
    productId: '',
    quantity: '1',
    exclusions: '',
  };
}

function isOrdersApi(value: unknown): value is OrdersApi {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return [
    'listOrders',
    'createOrder',
    'updateOrder',
    'deleteOrder',
    'list',
    'create',
    'update',
    'remove',
    'delete',
  ].some((method) => typeof candidate[method] === 'function');
}

function readConfiguredOrdersApi(): OrdersApi | null {
  const moduleExports = ordersApiConfig as unknown as Record<string, unknown>;
  for (const key of ['ordersApi', 'api', 'default']) {
    const candidate = moduleExports[key];
    if (isOrdersApi(candidate)) {
      return candidate;
    }
  }
  return null;
}

function readGlobalOrdersApi(): OrdersApi | null {
  const runtime = globalThis as typeof globalThis & { __ORDERS_API__?: unknown };
  return isOrdersApi(runtime.__ORDERS_API__) ? runtime.__ORDERS_API__ : null;
}

function methodUnavailable<T>(methodName: string): Promise<T> {
  return Promise.reject(
    new ApiError(
      'ORDERS_API_METHOD_UNAVAILABLE',
      `El servicio de órdenes no implementa la operación ${methodName}.`,
      0,
    ),
  );
}

function adaptOrdersApi(service: OrdersApi): OrdersApi {
  const candidate = service as unknown as OrdersApiAlias;
  const listOrders = candidate.listOrders ?? candidate.list;
  const createOrder = candidate.createOrder ?? candidate.create;
  const updateOrder = candidate.updateOrder ?? candidate.update;
  const deleteOrder = candidate.deleteOrder ?? candidate.delete ?? candidate.remove;

  return {
    listOrders: listOrders
      ? (query) => listOrders.call(service, query)
      : () => methodUnavailable('listOrders'),
    createOrder: createOrder
      ? (request) => createOrder.call(service, request)
      : () => methodUnavailable('createOrder'),
    updateOrder: updateOrder
      ? (orderId, request) => updateOrder.call(service, orderId, request)
      : () => methodUnavailable('updateOrder'),
    deleteOrder: deleteOrder
      ? (orderId, request) => deleteOrder.call(service, orderId, request)
      : () => methodUnavailable('deleteOrder'),
  };
}

function normalizarExclusiones(rawValue: string): OrderExclusion[] {
  const values = rawValue
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (values.length === 0) {
    return [];
  }

  try {
    const normalizador = sin as unknown as (
      exclusions: readonly OrderExclusion[],
    ) => OrderExclusion[];
    const normalized = normalizador(values);
    return Array.isArray(normalized)
      ? normalized.filter((value): value is string => typeof value === 'string' && value.length > 0)
      : values;
  } catch {
    return Array.from(new Set(values));
  }
}

function agruparItems(lines: readonly OrderLineDraft[]): OrderItemInput[] {
  const quantities = new Map<string, number>();
  for (const line of lines) {
    quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + line.quantity);
  }
  return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
}

function construirItems(lines: readonly OrderLineDraft[]): OrderItemInput[] {
  try {
    const constructorCuerpo = cuerpo as unknown as (
      lineas: readonly OrderLineDraft[],
    ) => unknown;
    const built = constructorCuerpo(lines);

    if (Array.isArray(built)) {
      return built as OrderItemInput[];
    }

    if (built && typeof built === 'object') {
      const possibleItems = (built as { items?: unknown }).items;
      if (Array.isArray(possibleItems)) {
        return possibleItems as OrderItemInput[];
      }
    }
  } catch {
    // La validación local conserva un cuerpo mínimo válido si el adaptador de dominio falla.
  }

  return agruparItems(lines);
}

function formatearTotal(amount: number, currency: string): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `${currency || 'USD'} ${safeAmount.toFixed(2)}`;
}

export function OrderRegistrationForm({
  api,
  ordersApi,
  onCreated,
}: OrderRegistrationFormProps = {}): ReactElement {
  const baseId = useId();
  const contextApi = useContext(OrderRegistrationFormApiContext);
  const service = api ?? ordersApi ?? contextApi ?? readGlobalOrdersApi() ?? readConfiguredOrdersApi();

  const [orderId, setOrderId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [lineas, setLineas] = useState<LineaFormulario[]>(() => [nuevaLinea()]);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [submissionError, setSubmissionError] = useState<SubmissionError | null>(null);
  const [confirmation, setConfirmation] = useState<OrderResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const limpiarMensajes = (): void => {
    setSubmissionError(null);
    setConfirmation(null);
  };

  const actualizarLinea = (
    lineId: string,
    field: keyof Pick<LineaFormulario, 'productId' | 'quantity' | 'exclusions'>,
    value: string,
  ): void => {
    setLineas((current) =>
      current.map((linea) => (linea.id === lineId ? { ...linea, [field]: value } : linea)),
    );
    limpiarMensajes();
  };

  const agregarLinea = (): void => {
    setLineas((current) => [...current, nuevaLinea()]);
    limpiarMensajes();
  };

  const eliminarLinea = (lineId: string): void => {
    setLineas((current) =>
      current.length === 1 ? current : current.filter((linea) => linea.id !== lineId),\n    );
    limpiarMensajes();
  };

  const validar = (): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!orderId.trim()) {
      errors.orderId = 'Ingresa el identificador de la orden.';
    }\n    if (!customerId.trim()) {
      errors.customerId = 'Ingresa el identificador del cliente.';
    }\n\n    const normalizedCurrency = currency.trim().toUpperCase();
    if (normalizedCurrency && !/^[A-Z]{3}$/.test(normalizedCurrency)) {
      errors.currency = 'La moneda debe tener tres letras, por ejemplo USD o COP.';
    }\n\n    if (lineas.length === 0) {
      errors.items = 'Agrega al menos un producto a la orden.';
    }\n\n    for (const linea of lineas) {
      if (!linea.productId.trim()) {
        errors[`${linea.id}.productId`] = 'Indica el producto de esta línea.';
      }\n\n      const quantity = Number(linea.quantity);\n      if (!linea.quantity.trim() || !Number.isInteger(quantity) || quantity <= 0) {
        errors[`${linea.id}.quantity`] = 'La cantidad debe ser un entero mayor que cero.';
      }\n    }\n\n    return errors;\n  };\n\n  const procesarEnvio = async (): Promise<void> => {\n    if (submittingRef.current) {\n      return;\n    }\n\n    const errors = validar();\n    setValidationErrors(errors);\n    setSubmissionError(null);\n    setConfirmation(null);\n\n    if (Object.keys(errors).length > 0) {\n      return;\n    }\n\n    if (!service) {\n      setSubmissionError({\n        title: 'Servicio no disponible',\n        message: 'No se configuró el servicio de órdenes para registrar el pedido.',\n        details: [],\n        retryable: false,\n      });\n      return;\n    }\n\n    const lineasBorrador: OrderLineDraft[] = lineas.map((linea) => ({\n      productId: linea.productId.trim(),\n      quantity: Number(linea.quantity),\n      exclusions: normalizarExclusiones(linea.exclusions),\n    }));\n\n    const normalizedCurrency = currency.trim().toUpperCase();\n    const request: CreateOrderBody = {\n      orderId: orderId.trim(),\n      customerId: customerId.trim(),\n      items: construirItems(lineasBorrador),\n    };\n\n    if (normalizedCurrency) {\n      request.currency = normalizedCurrency;\n    }\n\n    submittingRef.current = true;\n    setIsSubmitting(true);\n\n    try {\n      const created = await adaptOrdersApi(service).createOrder(request);\n      setConfirmation(created);\n      onCreated?.(created);\n    } catch (error) {\n      const apiError = ApiError.fromUnknown(error, 'No se pudo registrar la orden.');\n      const isDuplicate = apiError.status === 409;\n      const isNetworkFailure = apiError.status === 0;\n\n      setSubmissionError({\n        title: isDuplicate\n          ? 'La orden no se puede registrar'\n          : isNetworkFailure\n            ? 'No hay comunicación con el servicio'\n            : 'No se pudo registrar la orden',\n        message: isDuplicate\n          ? 'Ya existe una orden con ese identificador o la operación entra en conflicto con el estado actual. Conservamos los datos para que puedas corregirlos.'\n          : isNetworkFailure\n            ? 'La solicitud no llegó al servidor. Puedes reintentar explícitamente sin perder lo capturado.'\n            : apiError.message,\n        details: apiError.details,\n        retryable: isNetworkFailure || apiError.status >= 500,\n      });\n    } finally {\n      submittingRef.current = false;\n      setIsSubmitting(false);\n    }\n  };\n\n  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {\n    event.preventDefault();\n    void procesarEnvio();\n  };\n\n  const summaryId = `${baseId}-validation-summary`;\n\n  return (\n    <section aria-labelledby={`${baseId}-title`}>\n      <h2 id={`${baseId}-title`}>Registrar orden</h2>\n      <p>Completa los datos del cliente y configura una o más líneas de productos.</p>\n\n      <form onSubmit={handleSubmit} noValidate aria-describedby={summaryId}>\n        {Object.keys(validationErrors).length > 0 && (\n          <div id={summaryId} role=\"alert\">\n            Revisa los campos marcados antes de registrar la orden.\n          </div>\n        )}\n\n        <div>\n          <label htmlFor={`${baseId}-order-id`}>ID de la orden</label>\n          <input\n            id={`${baseId}-order-id`}\n            name=\"orderId\"\n            value={orderId}\n            onChange={(event) => {\n              setOrderId(event.target.value);\n              limpiarMensajes();\n            }}\n            aria-invalid={Boolean(validationErrors.orderId)}\n            aria-describedby={validationErrors.orderId ? `${baseId}-order-id-error` : undefined}\n            autoComplete=\"off\"\n          />\n          {validationErrors.orderId && (\n            <p id={`${baseId}-order-id-error`}>{validationErrors.orderId}</p>\n          )}\n        </div>\n\n        <div>\n          <label htmlFor={`${baseId}-customer-id`}>ID del cliente</label>\n          <input\n            id={`${baseId}-customer-id`}\n            name=\"customerId\"\n            value={customerId}\n            onChange={(event) => {\n              setCustomerId(event.target.value);\n              limpiarMensajes();\n            }}\n            aria-invalid={Boolean(validationErrors.customerId)}\n            aria-describedby={\n              validationErrors.customerId ? `${baseId}-customer-id-error` : undefined\n            }\n            autoComplete=\"off\"\n          />\n          {validationErrors.customerId && (\n            <p id={`${baseId}-customer-id-error`}>{validationErrors.customerId}</p>\n          )}\n        </div>\n\n        <div>\n          <label htmlFor={`${baseId}-currency`}>Moneda (opcional)</label>\n          <input\n            id={`${baseId}-currency`}\n            name=\"currency\"\n            value={currency}\n            maxLength={3}\n            onChange={(event) => {\n              setCurrency(event.target.value.toUpperCase());\n              limpiarMensajes();\n            }}\n            aria-invalid={Boolean(validationErrors.currency)}\n            aria-describedby={validationErrors.currency ? `${baseId}-currency-error` : undefined}\n            autoComplete=\"off\"\n          />\n          {validationErrors.currency && (\n            <p id={`${baseId}-currency-error`}>{validationErrors.currency}</p>\n          )}\n        </div>\n\n        <fieldset>\n          <legend>Productos de la orden</legend>\n          {validationErrors.items && <p role=\"alert\">{validationErrors.items}</p>}\n\n          {lineas.map((linea, index) => {\n            const productError = validationErrors[`${linea.id}.productId`];\n            const quantityError = validationErrors[`${linea.id}.quantity`];\n            const productId = `${baseId}-${linea.id}-product`;\n            const quantityId = `${baseId}-${linea.id}-quantity`;\n            const exclusionsId = `${baseId}-${linea.id}-exclusions`;\n\n            return (\n              <div key={linea.id} role=\"group\" aria-label={`Línea ${index + 1}`}>\n                <div>\n                  <label htmlFor={productId}>{`Producto de la línea ${index + 1}`}</label>\n                  <input\n                    id={productId}\n                    name={`items.${index}.productId`}\n                    list={`${baseId}-productos`}\n                    value={linea.productId}\n                    onChange={(event) =>\n                      actualizarLinea(linea.id, 'productId', event.target.value)\n                    }\n                    aria-invalid={Boolean(productError)}\n                    autoComplete=\"off\"\n                  />\n                  {productError && <p>{productError}</p>}\n                </div>\n\n                <div>\n                  <label htmlFor={quantityId}>{`Cantidad de la línea ${index + 1}`}</label>\n                  <input\n                    id={quantityId}\n                    name={`items.${index}.quantity`}\n                    type=\"number\"\n                    min={1}\n                    step={1}\n                    inputMode=\"numeric\"\n                    value={linea.quantity}\n                    onChange={(event) =>\n                      actualizarLinea(linea.id, 'quantity', event.target.value)\n                    }\n                    aria-invalid={Boolean(quantityError)}\n                  />\n                  {quantityError && <p>{quantityError}</p>}\n                </div>\n\n                <div>\n                  <label htmlFor={exclusionsId}>\n                    {`Exclusiones de la línea ${index + 1} (separadas por coma)`}\n                  </label>\n                  <input\n                    id={exclusionsId}\n                    name={`items.${index}.exclusions`}\n                    value={linea.exclusions}\n                    onChange={(event) =>\n                      actualizarLinea(linea.id, 'exclusions', event.target.value)\n                    }\n                    placeholder=\"sin cebolla, sin picante\"\n                    autoComplete=\"off\"\n                  />\n                </div>\n\n                <button\n                  type=\"button\"\n                  onClick={() => eliminarLinea(linea.id)}\n                  disabled={lineas.length === 1 || isSubmitting}\n                  aria-label={`Quitar línea ${index + 1}`}\n                >\n                  Quitar línea\n                </button>\n              </div>\n            );\n          })}\n\n          <datalist id={`${baseId}-productos`}>\n            {PRODUCTOS_SUGERIDOS.map((producto) => (\n              <option key={producto.productId} value={producto.productId}>\n                {producto.nombre}\n              </option>\n            ))}\n          </datalist>\n\n          <button type=\"button\" onClick={agregarLinea} disabled={isSubmitting}>\n            Agregar línea\n          </button>\n        </fieldset>\n\n        {submissionError && (\n          <div role=\"alert\">\n            <strong>{submissionError.title}</strong>\n            <p>{submissionError.message}</p>\n            {submissionError.details.length > 0 && (\n              <ul>\n                {submissionError.details.map((detail, index) => (\n                  <li key={`${index}-${detail}`}>{detail}</li>\n                ))}\n              </ul>\n            )}\n            {submissionError.retryable && (\n              <button\n                type=\"button\"\n                onClick={() => void procesarEnvio()}\n                disabled={isSubmitting}\n              >\n                Reintentar registro\n              </button>\n            )}\n          </div>\n        )}\n\n        {confirmation && (\n          <div role=\"status\">\n            <strong>Orden registrada correctamente.</strong>\n            <p>\n              Orden {confirmation.orderId} en estado {confirmation.status}. Total:{' '}\n              {formatearTotal(confirmation.total, confirmation.currency)}.\n            </p>\n          </div>\n        )}\n\n        <button type=\"submit\" disabled={isSubmitting} aria-busy={isSubmitting}>\n          {isSubmitting ? 'Registrando…' : 'Registrar orden'}\n        </button>\n      </form>\n    </section>\n  );\n}\n\nexport default OrderRegistrationForm;"}}}}