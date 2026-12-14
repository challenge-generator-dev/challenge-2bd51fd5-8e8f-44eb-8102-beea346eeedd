import { Router } from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { OrderManagementHttpAdapter } from '../../adapters/inbound/http-contracts';
import { RegisterOrderHttpAdapter } from '../../adapters/inbound/http-contracts';
import { asyncHandler } from '../../../shared/async-handler';
import { Logger } from '../../../shared/logger';

/**
 * Dependencias que la composición entrega al router. Los adaptadores HTTP son los
 * únicos que conocen Express; este archivo se limita a registrar las rutas.
 */
export interface OrdersRouterDependencies {
  readonly registerOrderHttpAdapter: RegisterOrderHttpAdapter;
  readonly orderManagementHttpAdapter: OrderManagementHttpAdapter;
  readonly logger?: Logger;
}

interface ResolvedOrdersRouterDependencies {
  readonly registerOrderHttpAdapter: unknown;
  readonly orderManagementHttpAdapter: unknown;
  readonly logger: Logger;
}

interface DelegatedHandlerOptions {
  readonly adapter: unknown;
  readonly methodNames: readonly string[];
  readonly operation: string;
  readonly successStatus: number;
  readonly emptyStatus: number;
  readonly logger: Logger;
}

type AdapterMethod = (request: Request, response: Response, next: NextFunction) => unknown;

const REGISTER_ADAPTER_KEYS = [
  'registerOrderHttpAdapter',
  'registerOrderAdapter',
  'registerAdapter',
  'registrationAdapter',
  'registerOrder',
] as const;

const MANAGEMENT_ADAPTER_KEYS = [
  'orderManagementHttpAdapter',
  'orderManagementAdapter',
  'managementAdapter',
  'orderMaintenanceHttpAdapter',
  'orderMaintenanceAdapter',
  'maintenanceAdapter',
  'orderManagement',
] as const;

const ADAPTER_CONTAINER_KEYS = ['adapters', 'httpAdapters', 'http', 'inbound'] as const;

const REGISTER_METHODS = [
  'registerOrder',
  'register',
  'createOrder',
  'create',
  'handleRegisterOrder',
  'handleCreateOrder',
  'registerOrderHandler',
  'createOrderHandler',
  'handle',
  'handler',
] as const;

const LIST_METHODS = [
  'listOrders',
  'list',
  'getOrders',
  'handleListOrders',
  'handleList',
  'listOrdersHandler',
  'listHandler',
  'handle',
  'handler',
] as const;

const UPDATE_METHODS = [
  'updateOrder',
  'update',
  'handleUpdateOrder',
  'handleUpdate',
  'updateOrderHandler',
  'updateHandler',
  'put',
  'handle',
  'handler',
] as const;

const DELETE_METHODS = [
  'deleteOrder',
  'removeOrder',
  'delete',
  'remove',
  'handleDeleteOrder',
  'handleRemoveOrder',
  'handleRemove',
  'deleteOrderHandler',
  'removeOrderHandler',
  'deleteHandler',
  'removeHandler',
  'del',
  'handle',
  'handler',
] as const;

const defaultLogger = new Logger({ component: 'orders-http-router' });

function isObjectLike(value: unknown): value is Record<string, unknown> {
  return (typeof value === 'object' && value !== null) || typeof value === 'function';
}

function isLoggerLike(value: unknown): value is Logger {
  if (!isObjectLike(value)) {
    return false;
  }
  return (
    typeof value.debug === 'function' &&
    typeof value.info === 'function' &&
    typeof value.warn === 'function' &&
    typeof value.error === 'function'
  );
}

function findLogger(value: unknown): Logger | undefined {
  if (value instanceof Logger || isLoggerLike(value)) {
    return value;
  }
  if (!isObjectLike(value)) {
    return undefined;
  }
  const nested = value.logger;
  if (nested instanceof Logger || isLoggerLike(nested)) {
    return nested;
  }
  return undefined;
}

function resolveLogger(args: readonly unknown[]): Logger {
  for (const argument of args) {
    const logger = findLogger(argument);
    if (logger !== undefined) {
      return logger;
    }
  }
  return defaultLogger;
}

function isDependencyBag(value: unknown): value is Record<string, unknown> {
  if (!isObjectLike(value)) {
    return false;
  }
  return [...REGISTER_ADAPTER_KEYS, ...MANAGEMENT_ADAPTER_KEYS].some((key) => key in value);
}

function pickAdapter(
  bag: Record<string, unknown>,
  keys: readonly string[],
  depth: number,
): unknown {
  for (const key of keys) {
    const candidate = bag[key];
    if (candidate !== undefined && candidate !== null) {
      return candidate;
    }
  }
  if (depth >= 2) {
    return undefined;
  }
  for (const containerKey of ADAPTER_CONTAINER_KEYS) {
    const container = bag[containerKey];
    if (isObjectLike(container)) {
      const nested = pickAdapter(container, keys, depth + 1);
      if (nested !== undefined) {
        return nested;
      }
    }
  }
  return undefined;
}

/**
 * La composición puede invocar la factoría con un objeto de dependencias o con
 * argumentos posicionales. Se normaliza aquí para que el cableado no condicione
 * el orden en que se registran las rutas.
 */
function resolveDependencies(args: readonly unknown[]): ResolvedOrdersRouterDependencies {
  const logger = resolveLogger(args);
  const [first, second] = args;

  if (isDependencyBag(first)) {
    return {
      registerOrderHttpAdapter: pickAdapter(first, REGISTER_ADAPTER_KEYS, 0),
      orderManagementHttpAdapter: pickAdapter(first, MANAGEMENT_ADAPTER_KEYS, 0),
      logger,
    };
  }

  return {
    registerOrderHttpAdapter: first,
    orderManagementHttpAdapter: second,
    logger,
  };
}

function findAdapterMethod(
  adapter: unknown,
  methodNames: readonly string[],
): AdapterMethod | undefined {
  if (!isObjectLike(adapter)) {
    return undefined;
  }
  for (const methodName of methodNames) {
    const candidate = adapter[methodName];
    if (typeof candidate === 'function') {
      return (candidate as AdapterMethod).bind(adapter);
    }
  }
  return undefined;
}

/**
 * Adapta un método del adaptador entrante a un RequestHandler de Express.
 * asyncHandler se encarga de propagar cualquier promesa rechazada al middleware
 * de errores sin dejar rechazos sin manejar.
 */
function createDelegatedHandler(options: DelegatedHandlerOptions): RequestHandler {
  let resolvedMethod: AdapterMethod | undefined;
  let resolutionAttempted = false;

  return asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
    if (!resolutionAttempted) {
      resolvedMethod = findAdapterMethod(options.adapter, options.methodNames);
      resolutionAttempted = true;
    }

    if (resolvedMethod === undefined) {
      options.logger.error('No HTTP handler is available for the orders route.', undefined, {
        operation: options.operation,
        expectedMethods: options.methodNames,
      });
      if (!response.headersSent) {
        response.status(500).json({
          code: 'HTTP_ADAPTER_NOT_CONFIGURED',
          message: 'The orders HTTP adapter is not configured.',
        });
      }
      return;
    }

    let nextCalled = false;
    const trackedNext = ((...nextArguments: unknown[]) => {
      nextCalled = true;
      (next as unknown as (...args: unknown[]) => void)(...nextArguments);
    }) as NextFunction;

    const result = await resolvedMethod(request, response, trackedNext);

    if (typeof result === 'function') {
      await (result as RequestHandler)(request, response, trackedNext);
      return;
    }

    if (nextCalled || response.headersSent || result === response || result === request) {
      return;
    }

    if (result !== undefined) {
      response.status(options.successStatus).json(result);
      return;
    }

    response.status(options.emptyStatus).end();
  });
}

function mountOrderRoutes(router: Router, dependencies: ResolvedOrdersRouterDependencies): void {
  const { registerOrderHttpAdapter, orderManagementHttpAdapter, logger } = dependencies;

  router.get(
    '/orders',
    createDelegatedHandler({
      adapter: orderManagementHttpAdapter,
      methodNames: LIST_METHODS,
      operation: 'listOrders',
      successStatus: 200,
      emptyStatus: 200,
      logger,
    }),
  );

  router.post(
    '/orders',
    createDelegatedHandler({
      adapter: registerOrderHttpAdapter,
      methodNames: REGISTER_METHODS,
      operation: 'createOrder',
      successStatus: 201,
      emptyStatus: 201,
      logger,
    }),
  );

  router.put(
    '/orders/:orderId',
    createDelegatedHandler({
      adapter: orderManagementHttpAdapter,
      methodNames: UPDATE_METHODS,
      operation: 'updateOrder',
      successStatus: 200,
      emptyStatus: 200,
      logger,
    }),
  );

  router.delete(
    '/orders/:orderId',
    createDelegatedHandler({
      adapter: orderManagementHttpAdapter,
      methodNames: DELETE_METHODS,
      operation: 'deleteOrder',
      successStatus: 204,
      emptyStatus: 204,
      logger,
    }),
  );
}

/**
 * Crea el router del módulo. Acepta un objeto OrdersRouterDependencies o los
 * adaptadores posicionales (registro, gestión, logger opcional).
 */
export function createOrdersRouter(...args: unknown[]): Router {
  const router = Router();
  mountOrderRoutes(router, resolveDependencies(args));
  return router;
}

/**
 * Variante para montar las rutas sobre un router ya existente, por ejemplo el
 * router raíz de la aplicación.
 */
export function registerOrderRoutes(router: Router, ...args: unknown[]): Router {
  mountOrderRoutes(router, resolveDependencies(args));
  return router;
}

export const buildOrdersRouter = createOrdersRouter;
export const createOrdersHttpRouter = createOrdersRouter;
export const registerOrdersRoutes = registerOrderRoutes;

/**
 * Alias de exportación pedido por los consumidores del componente. Es el mismo
 * tipo de router que construye createOrdersRouter.
 */
export type OrdersRouter = Router;
export { createOrdersRouter as OrdersRouter_factory };

export default createOrdersRouter;