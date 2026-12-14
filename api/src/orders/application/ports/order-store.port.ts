import { Order } from '../../domain/order';
import { OrderPage } from '../models/order-page';

/**
 * Puerto de salida para la consulta y el almacenamiento de ordenes.
 *
 * La capa de aplicacion depende de esta abstraccion y nunca del SDK de AWS.
 * El adaptador concreto de DynamoDB se inyecta desde la composicion del modulo.
 */
export interface OrderStore {
  list(cursor?: string): Promise<OrderPage>;
  list(limit?: number, cursor?: string): Promise<OrderPage>;
  list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  findById(orderId: string): Promise<Order | null>;
  update(order: Order, expectedVersion: number): Promise<void>;
  remove(orderId: string, expectedVersion: number): Promise<void>;
}

/**
 * Vista de solo lectura del almacen, util para casos de uso que no modifican ordenes.
 */
export interface OrderQueryPort {
  list(cursor?: string): Promise<OrderPage>;
  list(limit?: number, cursor?: string): Promise<OrderPage>;
  list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  findById(orderId: string): Promise<Order | null>;
}

/**
 * Vista de escritura del almacen. Las implementaciones deben aplicar
 * concurrencia optimista con la version esperada antes de persistir.
 */
export interface OrderCommandPort {
  update(order: Order, expectedVersion: number): Promise<void>;
  remove(orderId: string, expectedVersion: number): Promise<void>;
}

/**
 * Alias conservados para que la composicion pueda nombrar el puerto como
 * repositorio sin acoplar la aplicacion a una tecnologia de persistencia.
 */
export type OrderStorePort = OrderStore;
export type OrderRepository = OrderStore;
export type OrderRepositoryPort = OrderStore;
export type OrderReader = OrderQueryPort;
export type OrderWriter = OrderCommandPort;