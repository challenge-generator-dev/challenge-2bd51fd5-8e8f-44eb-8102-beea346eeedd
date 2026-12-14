import type { Order } from '../../domain/order';

/**
 * Puerto de salida requerido para persistir una nueva orden.
 *
 * La capa de aplicación no conoce DynamoDB ni sus expresiones condicionales.
 * `exists` permite anticipar el error de negocio por duplicidad, pero no
 * sustituye la condición atómica que la implementación debe aplicar en
 * `create`: dos solicitudes concurrentes pueden superar la comprobación previa
 * y solo una debe conseguir escribir la orden.
 */
export interface OrderCreatorPort {
  /**
   * Indica si ya existe una orden con el identificador suministrado.
   * No debe exponer errores ni estructuras propias del SDK de persistencia.
   */
  exists(orderId: string): Promise<boolean>;

  /**
   * Persiste una orden que todavía no existe.
   *
   * La implementación debe traducir una escritura condicional fallida a
   * `DuplicateOrderError` y cualquier fallo recuperable del almacenamiento a
   * `OrderStorageError`, preservando los detalles sensibles fuera de la
   * respuesta HTTP.
   */
  create(order: Order): Promise<void>;
}

/** Alias breve para composición manual de dependencias. */
export type OrderCreator = OrderCreatorPort;

/** Alias que expresa el rol de escritura dentro de los adaptadores. */
export type OrderWriterPort = OrderCreatorPort;