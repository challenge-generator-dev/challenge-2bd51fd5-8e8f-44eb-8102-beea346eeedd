import type { RegisterOrderCommand } from '../commands/register-order.command';
import type { Order } from '../../domain/order';

/**
 * Resultado de la operación de registro.
 *
 * Se devuelve la entidad de dominio para que el adaptador de entrada pueda
 * proyectarla al contrato HTTP sin acoplar la aplicación a Express ni a DTOs
 * de infraestructura.
 */
export type RegisterOrderResult = Order;

/**
 * Puerto de entrada para el caso de uso de registro de órdenes.
 *
 * El adaptador HTTP es responsable de validar la forma de la petición y de
 * construir el comando. La implementación de este puerto concentra las reglas
 * de aplicación: prevención de duplicados, consulta del catálogo, validación
 * de inventario, cálculo del total y persistencia condicional.
 */
export interface RegisterOrderPort {
  execute(command: RegisterOrderCommand): Promise<RegisterOrderResult>;
}

/**
 * Nombre alternativo orientado a la semántica de casos de uso. Mantener este
 * alias permite que los adaptadores dependan de una abstracción de entrada sin
 * conocer la clase concreta que la implementa.
 */
export type RegisterOrderUseCase = RegisterOrderPort;

/** Alias explícito para consumidores que distinguen puertos de entrada. */
export type RegisterOrderInputPort = RegisterOrderPort;

/** Contrato funcional equivalente para composición o pruebas. */
export type RegisterOrderExecutor = (
  command: RegisterOrderCommand,
) => Promise<RegisterOrderResult>;