import type {
  DeleteOrderRequest,
  OrderPageResponse,
  OrderResponse,
  OrdersQuery,
  RegisterOrderRequest,
  UpdateOrderRequest,
} from '../model/orders';

/**
 * Puerto de aplicación de la feature de órdenes.
 *
 * El formulario, el panel y el hook de estado dependen de esta abstracción y
 * no de fetch ni de una URL concreta. Un adaptador HTTP la implementa en
 * producción y las pruebas pueden sustituirla por un doble en memoria sin
 * cambiar la lógica de presentación.
 */
export interface OrdersApi {
  /**
   * Obtiene una página de órdenes. La ausencia de query solicita la primera
   * página con los valores por defecto del servidor.
   */
  listOrders(query?: OrdersQuery): Promise<OrderPageResponse>;

  /**
   * Registra una orden completa y devuelve la representación persistida,
   * incluidos precios, total, estado y versión inicial calculados por el API.
   */
  createOrder(request: RegisterOrderRequest): Promise<OrderResponse>;

  /**
   * Reemplaza los datos editables de una orden usando expectedVersion como
   * control optimista de concurrencia. Un conflicto de versión se propaga
   * como ApiError con estado HTTP 409.
   */
  updateOrder(orderId: string, request: UpdateOrderRequest): Promise<OrderResponse>;

  /**
   * Elimina una orden únicamente si la versión esperada sigue siendo la
   * vigente. La respuesta exitosa no contiene cuerpo.
   */
  deleteOrder(orderId: string, request: DeleteOrderRequest): Promise<void>;
}

/** Alias explícito para quienes prefieren nombrar el puerto por su rol. */
export type OrdersApiPort = OrdersApi;

/** Dependencias necesarias para construir el adaptador de la feature. */
export interface OrdersApiFactoryOptions {
  baseUrl: string;
  fetcher?: typeof fetch;
  timeoutMs?: number;
}

export type OrdersApiFactory = (options: OrdersApiFactoryOptions) => OrdersApi;

/**
 * Clave estable para composición o inyección manual en pruebas. No se usa un
 * contenedor global: la implementación concreta se entrega por propiedades a
 * los componentes que la consumen.
 */
export const ORDERS_API_PORT = Symbol('OrdersApi');