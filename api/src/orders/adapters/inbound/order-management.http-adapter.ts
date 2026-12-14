import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '../../../shared/logger';
import type { OrderMaintenancePort } from '../../application/ports/order-maintenance.port';
import type { OrderQueryPort } from '../../application/ports/order-store.port';

/**
 * Adaptador HTTP de entrada para la consulta, actualización y eliminación de órdenes.
 * Traduce las peticiones HTTP a casos de uso del puerto de aplicación.
 */
export class OrderManagementHttpAdapter {
  constructor(
    private readonly service: OrderMaintenancePort & OrderQueryPort,
    private readonly logger?: Logger,
  ) {}

  // TODO(reto): listar órdenes con limit y cursor opaco, validando la entrada con Zod y mapeando OrderPage a OrderPageResponse.
  async list(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): list');
  }

  // TODO(reto): validar UpdateOrderRequest con Zod, construir UpdateOrderCommand y responder 200 con OrderResponse.
  async update(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  // TODO(reto): validar DeleteOrderRequest con Zod, invocar deleteOrder con expectedVersion y responder 204 sin cuerpo.
  async remove(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): remove');
  }
}