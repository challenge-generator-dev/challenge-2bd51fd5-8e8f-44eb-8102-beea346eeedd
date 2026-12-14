import { environment, Environment } from '../config/environment';
import { Logger, LogContext } from '../shared/logger';
import { OrderManagementHttpAdapter } from './adapters/inbound/order-management.http-adapter';
import { RegisterOrderHttpAdapter } from './adapters/inbound/register-order.http-adapter';
import { DynamoOrderCreator } from './adapters/outbound/dynamo-order-creator';
import { DynamoOrderStore } from './adapters/outbound/dynamo-order-store';
import { DynamoProductCatalog } from './adapters/outbound/dynamo-product-catalog';
import { OrderManagementService } from './application/order-management.service';
import { RegisterOrderService } from './application/register-order.service';
import { OrderMaintenancePort } from './application/ports/order-maintenance.port';
import { OrderCreatorPort } from './application/ports/order-creator.port';
import { OrderStorePort } from './application/ports/order-store.port';
import { ProductCatalogPort } from './application/ports/product-catalog.port';
import { RegisterOrderPort } from './application/ports/register-order.port';
import {
  createDynamoDocumentClient,
  DynamoDocumentClient,
} from './infrastructure/aws/dynamo-document-client';
import {
  loadOrdersAwsConfig,
  OrdersAwsConfig,
} from './infrastructure/aws/orders-aws.config';
import { errorMiddleware } from './infrastructure/http/error-middleware';
import {
  createOrdersRouter,
  OrdersRouter,
  OrdersRouterDependencies,
} from './infrastructure/http/orders.router';

export interface OrdersCompositionOptions {
  readonly environment?: Environment;
  readonly config?: OrdersAwsConfig;
  readonly logger?: Logger;
  readonly documentClient?: DynamoDocumentClient;
  readonly orderCreator?: OrderCreatorPort;
  readonly orderStore?: OrderStorePort;
  readonly productCatalog?: ProductCatalogPort;
  readonly registerOrderService?: RegisterOrderService;
  readonly orderManagementService?: OrderManagementService;
  readonly registerOrderHttpAdapter?: RegisterOrderHttpAdapter;
  readonly orderManagementHttpAdapter?: OrderManagementHttpAdapter;
  readonly router?: OrdersRouter;
}

export interface OrdersComposition {
  readonly config: OrdersAwsConfig;
  readonly logger: Logger;
  readonly documentClient: DynamoDocumentClient;
  readonly orderCreator: OrderCreatorPort;
  readonly orderStore: OrderStorePort;
  readonly productCatalog: ProductCatalogPort;
  readonly registerOrderPort: RegisterOrderPort;
  readonly orderMaintenancePort: OrderMaintenancePort;
  readonly registerOrderService: RegisterOrderService;
  readonly orderManagementService: OrderManagementService;
  readonly registerOrderHttpAdapter: RegisterOrderHttpAdapter;
  readonly orderManagementHttpAdapter: OrderManagementHttpAdapter;
  readonly router: OrdersRouter;
}

type OrdersAwsConfigLoader = (source?: unknown) => OrdersAwsConfig;
type DocumentClientFactory = (
  config: OrdersAwsConfig,
  logger?: Logger,
) => DynamoDocumentClient;
type AdapterConstructor<T> = new (...args: unknown[]) => T;

/**
 * Punto unico de cableado del modulo. Los adaptadores concretos se instancian
 * aqui; los servicios solo conocen puertos, de modo que las pruebas pueden
 * reemplazar cualquiera de las dependencias sin tocar el dominio.
 */
export function createOrdersModule(
  options: OrdersCompositionOptions = {},
): OrdersComposition {
  const logger = options.logger ?? new Logger({ module: 'orders' });
  const config = options.config ?? loadConfiguration(options.environment ?? environment);
  const documentClient =
    options.documentClient ?? createDocumentClient(config, logger);

  const orderCreator =
    options.orderCreator ??
    new DynamoOrderCreator(documentClient, config, logger);

  const orderStore =
    options.orderStore ??
    new DynamoOrderStore(documentClient, config, logger);

  const productCatalog =
    options.productCatalog ??
    new DynamoProductCatalog(documentClient, config, logger);

  const registerOrderService =
    options.registerOrderService ??
    new RegisterOrderService(orderCreator, productCatalog, logger);

  const orderManagementService =
    options.orderManagementService ??
    new OrderManagementService(orderStore, productCatalog, logger);

  const registerOrderHttpAdapter =
    options.registerOrderHttpAdapter ??
    instantiateAdapter<RegisterOrderHttpAdapter>(
      RegisterOrderHttpAdapter,
      registerOrderService,
      logger,
    );

  const orderManagementHttpAdapter =
    options.orderManagementHttpAdapter ??
    instantiateAdapter<OrderManagementHttpAdapter>(
      OrderManagementHttpAdapter,
      orderManagementService,
      logger,
    );

  const routerDependencies: OrdersRouterDependencies = {
    registerOrderHttpAdapter,
    orderManagementHttpAdapter,
    logger,
  };

  const router = options.router ?? createOrdersRouter(routerDependencies);

  return {
    config,
    logger,
    documentClient,
    orderCreator,
    orderStore,
    productCatalog,
    registerOrderPort: registerOrderService,
    orderMaintenancePort: orderManagementService,
    registerOrderService,
    orderManagementService,
    registerOrderHttpAdapter,
    orderManagementHttpAdapter,
    router,
  };
}

export const composeOrdersModule = createOrdersModule;
export const ordersErrorMiddleware = errorMiddleware;

function loadConfiguration(source: Environment): OrdersAwsConfig {
  const loader = loadOrdersAwsConfig as unknown as OrdersAwsConfigLoader;
  return loader(source);
}

function createDocumentClient(
  config: OrdersAwsConfig,
  logger: Logger,
): DynamoDocumentClient {
  const factory =
    createDynamoDocumentClient as unknown as DocumentClientFactory;
  return factory(config, logger);
}

function instantiateAdapter<T>(
  adapterType: unknown,
  service: unknown,
  logger: Logger,
): T {
  const Adapter = adapterType as unknown as AdapterConstructor<T>;
  return new Adapter(service, logger);
}

export type OrdersModuleLoggerContext = LogContext;
export default createOrdersModule;