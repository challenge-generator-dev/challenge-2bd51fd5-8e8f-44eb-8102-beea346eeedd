import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '../../../shared/logger';
import type { RegisterOrderPort } from '../../application/ports/register-order.port';

/**
 * Adaptador HTTP de entrada para el registro de nuevas órdenes.
 * Valida el cuerpo de la petición y delega en el caso de uso de registro.
 */
export class RegisterOrderHttpAdapter {
  constructor(
    private readonly service: RegisterOrderPort,
    private readonly logger?: Logger,
  ) {}

  // TODO(reto): validar RegisterOrderRequest con Zod, construir RegisterOrderCommand y responder 201 con OrderResponse.
  async register(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): register');
  }

  // TODO(reto): alias del manejador de creación para el router; reutilizar la lógica de register.
  async handle(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): handle');
  }
}