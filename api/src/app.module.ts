import { Router, type Express } from 'express';
import {
  environment,
  type AppEnvironment,
} from './config/environment';
import { OrdersComposition } from './orders/orders.composition';
import { OrdersRouter } from './orders/infrastructure/http/orders.router';
import { Logger } from './shared/logger';
import { createHttpApplication } from './app';

type UnknownRecord = Record<string, unknown>;
type RuntimeConstructor = new (...args: unknown[]) => unknown;
type RuntimeFactory = (...args: unknown[]) => unknown;

const ROUTER_VALUE_KEYS = [
  'ordersRouter',
  'httpRouter',
  'expressRouter',
  'router',
] as const;

const ROUTER_FACTORY_KEYS = [
  'createOrdersRouter',
  'buildOrdersRouter',
  'getOrdersRouter',
  'createRouter',
  'buildRouter',
  'getRouter',
  'router',
] as const;

const REGISTER_ADAPTER_KEYS = [
  'registerOrderHttpAdapter',
  'registerOrdersHttpAdapter',
  'registerOrderAdapter',
  'registerOrdersAdapter',
  'registerOrderHttpHandler',
  'registerOrdersHttpHandler',
  'registerOrderController',
] as const;

const REGISTER_FACTORY_KEYS = [
  'createRegisterOrderHttpAdapter',
  'getRegisterOrderHttpAdapter',
  'buildRegisterOrderHttpAdapter',
  'createRegisterOrderAdapter',
  'getRegisterOrderAdapter',
] as const;

const MANAGEMENT_ADAPTER_KEYS = [
  'orderManagementHttpAdapter',
  'ordersManagementHttpAdapter',
  'orderManagementAdapter',
  'ordersManagementAdapter',
  'orderMaintenanceHttpAdapter',
  'orderMaintenanceAdapter',
  'orderManagementHttpHandler',
  'ordersHttpAdapter',
  'orderController',
] as const;

const MANAGEMENT_FACTORY_KEYS = [
  'createOrderManagementHttpAdapter',
  'getOrderManagementHttpAdapter',
  'buildOrderManagementHttpAdapter',
  'createOrderManagementAdapter',
  'createOrderMaintenanceHttpAdapter',
  'getOrderMaintenanceHttpAdapter',
] as const;

export interface AppModuleOptions {
  readonly environment?: AppEnvironment;
  readonly config?: AppEnvironment;
  readonly logger?: Logger;
}

function isObjectLike(value: unknown): value is UnknownRecord {
  return (
    (typeof value === 'object' && value !== null) ||
    typeof value === 'function'
  );
}

function isAppEnvironment(value: unknown): value is AppEnvironment {
  return (
    isObjectLike(value) &&
    typeof value.port === 'number' &&
    typeof value.serviceName === 'string' &&
    isObjectLike(value.aws)
  );
}

function readMember(
  source: unknown,
  keys: readonly string[],
): unknown {
  if (!isObjectLike(source)) {
    return undefined;
  }

  for (const key of keys) {
    try {
      if (key in source) {
        const candidate = source[key];

        if (candidate !== undefined && candidate !== null) {
          return candidate;
        }
      }
    } catch {
      continue;
    }
  }

  return undefined;
}

function resolveComponent(
  source: unknown,
  keys: readonly string[],
  factoryKeys: readonly string[],
): unknown {
  const direct = readMember(source, keys);

  if (direct !== undefined) {
    return direct;
  }

  for (const key of factoryKeys) {
    const factory = readMember(source, [key]);

    if (typeof factory !== 'function') {
      continue;
    }

    try {
      const product = (factory as RuntimeFactory).call(source);

      if (product !== undefined && product !== null) {
        return product;
      }
    } catch {
      continue;
    }
  }

  return undefined;
}

function hasCompositionSurface(value: unknown): boolean {
  if (!isObjectLike(value)) {
    return false;
  }

  return (
    readMember(value, [
      ...ROUTER_VALUE_KEYS,
      ...ROUTER_FACTORY_KEYS,
      ...REGISTER_ADAPTER_KEYS,
      ...REGISTER_FACTORY_KEYS,
      ...MANAGEMENT_ADAPTER_KEYS,
      ...MANAGEMENT_FACTORY_KEYS,
    ]) !== undefined
  );
}

export function createApplicationLogger(
  runtimeEnvironment: AppEnvironment,
  component: string,
): Logger {
  try {
    const LoggerRuntime = Logger as unknown as RuntimeConstructor;

    return new LoggerRuntime(
      {
        service: runtimeEnvironment.serviceName,
        environment: runtimeEnvironment.nodeEnv,
        component,
      },
      runtimeEnvironment.logLevel,
    ) as Logger;
  } catch {
    return new Logger({ service: 'orders-api', component });
  }
}

function createOrdersComposition(
  runtimeEnvironment: AppEnvironment,
  logger: Logger,
): unknown {
  const symbol: unknown = OrdersComposition;
  let seed: UnknownRecord;

  try {
    seed = {
      ...runtimeEnvironment,
      environment: runtimeEnvironment,
      config: runtimeEnvironment,
      configuration: runtimeEnvironment,
      awsConfig: runtimeEnvironment.aws,
      ordersAwsConfig: runtimeEnvironment.aws,
      logger,
    };
  } catch {
    seed = {
      environment: runtimeEnvironment,
      config: runtimeEnvironment,
      logger,
    };
  }

  const attempts: readonly (readonly unknown[])[] = [
    [seed, logger],
    [runtimeEnvironment, logger],
    [logger, runtimeEnvironment],
    [seed],
    [runtimeEnvironment],
    [logger],
    [],
  ];

  let fallback: unknown;
  let lastError: unknown;

  if (typeof symbol === 'function') {
    for (const args of attempts) {
      try {
        const instance = new (symbol as RuntimeConstructor)(...args);

        if (!isObjectLike(instance)) {
          continue;
        }

        fallback ??= instance;

        if (hasCompositionSurface(instance)) {
          return instance;
        }
      } catch (error) {
        lastError = error;
      }
    }

    for (const args of attempts) {
      try {
        const instance = (symbol as RuntimeFactory)(...args);

        if (!isObjectLike(instance)) {
          continue;
        }

        fallback ??= instance;

        if (hasCompositionSurface(instance)) {
          return instance;
        }
      } catch (error) {
        lastError = error;
      }
    }
  }

  if (isObjectLike(symbol)) {
    if (hasCompositionSurface(symbol)) {
      return symbol;
    }

    fallback ??= symbol;
  }

  if (fallback !== undefined) {
    return fallback;
  }

  const reason =
    lastError instanceof Error
      ? lastError
      : new Error('Unknown orders composition failure.');

  logger.error(
    'Orders composition could not be initialized; order routes will be degraded.',
    reason,
  );

  return {};
}

function buildDependencyBag(
  composition: unknown,
  runtimeEnvironment: AppEnvironment,
  logger: Logger,
): UnknownRecord {
  const bag: UnknownRecord = {
    environment: runtimeEnvironment,
    config: runtimeEnvironment,
    configuration: runtimeEnvironment,
    logger,
    composition,
    ordersComposition: composition,
    container: composition,
  };
  const containers: unknown[] = [composition];
  const nestedContainer = readMember(composition, [
    'adapters',
    'httpAdapters',
    'http',
    'dependencies',
    'providers',
  ]);

  if (
    nestedContainer !== undefined &&
    !containers.includes(nestedContainer)
  ) {
    containers.push(nestedContainer);
  }

  for (const container of containers) {
    const registerAdapter = resolveComponent(
      container,
      REGISTER_ADAPTER_KEYS,
      REGISTER_FACTORY_KEYS,
    );

    if (registerAdapter !== undefined) {
      for (const key of REGISTER_ADAPTER_KEYS) {
        if (bag[key] === undefined) {
          bag[key] = registerAdapter;
        }
      }
    }

    const managementAdapter = resolveComponent(
      container,
      MANAGEMENT_ADAPTER_KEYS,
      MANAGEMENT_FACTORY_KEYS,
    );

    if (managementAdapter !== undefined) {
      for (const key of MANAGEMENT_ADAPTER_KEYS) {
        if (bag[key] === undefined) {
          bag[key] = managementAdapter;
        }
      }
    }
  }

  return bag;
}

function isRouter(value: unknown): value is Router {
  if (!isObjectLike(value)) {
    return false;
  }

  return (
    typeof value.use === 'function' &&
    typeof value.get === 'function' &&
    typeof value.post === 'function' &&
    typeof value.put === 'function' &&
    typeof value.delete === 'function'
  );
}

function extractRouter(
  value: unknown,
  depth = 0,
  seen = new Set<unknown>(),
): Router | undefined {
  if (isRouter(value)) {
    return value;
  }

  if (!isObjectLike(value) || depth > 2 || seen.has(value)) {
    return undefined;
  }

  seen.add(value);

  for (const key of ROUTER_VALUE_KEYS) {
    const candidate = readMember(value, [key]);

    if (isRouter(candidate)) {
      return candidate;
    }
  }

  for (const key of ROUTER_FACTORY_KEYS) {
    const factory = readMember(value, [key]);

    if (typeof factory !== 'function') {
      continue;
    }

    try {
      const candidate = (factory as RuntimeFactory).call(value);
      const router = extractRouter(candidate, depth + 1, seen);

      if (router !== undefined) {
        return router;
      }
    } catch {
      continue;
    }
  }

  for (const key of ROUTER_VALUE_KEYS) {
    const candidate = readMember(value, [key]);

    if (candidate === value) {
      continue;
    }

    const router = extractRouter(candidate, depth + 1, seen);

    if (router !== undefined) {
      return router;
    }
  }

  return undefined;
}

function invokeOrdersRouter(
  args: readonly unknown[],
): Router | undefined {
  const symbol: unknown = OrdersRouter;
  const direct = extractRouter(symbol);

  if (direct !== undefined) {
    return direct;
  }

  if (typeof symbol !== 'function') {
    return undefined;
  }

  try {
    const produced = (symbol as RuntimeFactory)(...args);
    const router = extractRouter(produced);

    if (router !== undefined) {
      return router;
    }
  } catch {
    // La siguiente estrategia admite routers exportados como clases.
  }

  try {
    const instance = new (symbol as RuntimeConstructor)(...args);
    const router = extractRouter(instance);

    if (router !== undefined) {
      return router;
    }
  } catch {
    // Algunas composiciones exponen una fábrica estática.
  }

  const staticFactory = readMember(symbol, ['create', 'from', 'build']);

  if (typeof staticFactory === 'function') {
    try {
      const produced = (staticFactory as RuntimeFactory).call(
        symbol,
        ...args,
      );

      return extractRouter(produced);
    } catch {
      return undefined;
    }
  }

  return undefined;
}

function createDegradedOrdersRouter(): Router {
  const router = Router();

  router.use('/orders', (_request, response) => {
    response.status(503).json({
      code: 'ORDERS_UNAVAILABLE',
      message: 'The orders service is temporarily unavailable.',
    });
  });

  return router;
}

function resolveOrdersRouter(
  composition: unknown,
  runtimeEnvironment: AppEnvironment,
  logger: Logger,
): Router {
  const embeddedRouter = extractRouter(composition);

  if (embeddedRouter !== undefined) {
    logger.debug('Using the router exposed by the orders composition.');
    return embeddedRouter;
  }

  const dependencyBag = buildDependencyBag(
    composition,
    runtimeEnvironment,
    logger,
  );
  const attempts: readonly (readonly unknown[])[] = [
    [dependencyBag, composition, logger],
    [composition, dependencyBag, logger],
    [logger, dependencyBag, composition],
    [dependencyBag],
    [composition],
    [],
  ];

  for (const args of attempts) {
    const router = invokeOrdersRouter(args);

    if (router !== undefined) {
      return router;
    }
  }

  logger.error(
    'Orders HTTP router could not be resolved; order endpoints will respond with 503.',
    new Error('ORDERS_ROUTER_UNAVAILABLE'),
  );

  return createDegradedOrdersRouter();
}

export class AppModule {
  public readonly environment: AppEnvironment;
  public readonly logger: Logger;
  public readonly composition: unknown;
  public readonly ordersRouter: Router;
  public readonly application: Express;

  constructor(
    options: AppModuleOptions | AppEnvironment = {},
    logger?: Logger,
  ) {
    let moduleOptions: AppModuleOptions;
    let runtimeEnvironment: AppEnvironment;

    if (isAppEnvironment(options)) {
      moduleOptions = {};
      runtimeEnvironment = options;
    } else {
      moduleOptions = options ?? {};
      runtimeEnvironment =
        moduleOptions.environment ?? moduleOptions.config ?? environment;
    }

    this.environment = runtimeEnvironment;
    this.logger =
      logger ??
      moduleOptions.logger ??
      createApplicationLogger(runtimeEnvironment, 'http');
    this.composition = createOrdersComposition(
      this.environment,
      this.logger,
    );
    this.ordersRouter = resolveOrdersRouter(
      this.composition,
      this.environment,
      this.logger,
    );
    this.application = createHttpApplication({
      environment: this.environment,
      logger: this.logger,
      ordersRouter: this.ordersRouter,
    });
  }

  get app(): Express {
    return this.application;
  }

  get ordersComposition(): unknown {
    return this.composition;
  }

  createApplication(): Express {
    return this.application;
  }

  createApp(): Express {
    return this.application;
  }
}

export function createApplication(
  options: AppModuleOptions | AppEnvironment = {},
  logger?: Logger,
): Express {
  return new AppModule(options, logger).application;
}

export function createApp(
  options: AppModuleOptions | AppEnvironment = {},
  logger?: Logger,
): Express {
  return createApplication(options, logger);
}

export default AppModule;