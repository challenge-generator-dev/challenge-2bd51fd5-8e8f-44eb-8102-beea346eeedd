import { Order } from '../../domain/order';
import { UpdateOrderCommand } from '../commands/update-order.command';

/**
 * Puerto de entrada para los casos de uso de mantenimiento de ordenes.
 *
 * Los adaptadores HTTP dependen de esta abstraccion para actualizar o eliminar
 * ordenes. La implementacion concreta vive en la capa de aplicacion y recibe
 * exclusivamente los puertos de persistencia que necesita por constructor.
 */
export interface OrderMaintenancePort {
  updateOrder(command: UpdateOrderCommand): Promise<Order>;
  deleteOrder(orderId: string, expectedVersion: number): Promise<void>;
}

/**
 * Puerto de salida acotado a las operaciones de mantenimiento que requieren
 * una condicion de version. Se mantiene separado del puerto de consulta para
 * no obligar a los consumidores de solo lectura a conocer escrituras.
 */
export interface OrderMaintenanceStorePort {
  update(order: Order, expectedVersion: number): Promise<void>;
  remove(orderId: string, expectedVersion: number): Promise<void>;
}

export type OrderMaintenanceUseCase = OrderMaintenancePort;
export type OrderManagementPort = OrderMaintenancePort;
export type OrderMaintenanceRepository = OrderMaintenanceStorePort;
export type OrderMaintenanceWriter = OrderMaintenanceStorePort;