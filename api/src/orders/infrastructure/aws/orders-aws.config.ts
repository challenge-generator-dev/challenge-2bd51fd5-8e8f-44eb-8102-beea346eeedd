import { environment, type Environment } from '../../../config/environment';

const DEFAULT_AWS_REGION = 'us-east-1';
const DEFAULT_ORDERS_TABLE_NAME = 'orders';
const DEFAULT_PRODUCTS_TABLE_NAME = 'products';
const DEFAULT_LOCAL_DYNAMODB_ENDPOINT = 'http://localhost:8000';
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_CONNECTION_TIMEOUT_MS = 1_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 3_000;

export interface OrdersAwsTableNames {
  readonly orders: string;
  readonly products: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly ordersTable: string;
  readonly productsTable: string;
}

export interface OrdersAwsResourceSection {
  readonly region: string;
  readonly endpoint?: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly ordersTable: string;
  readonly productsTable: string;
  readonly tableName: string;
  readonly tables: OrdersAwsTableNames;
  readonly tableNames: OrdersAwsTableNames;
}

/**
 * Configuracion de AWS del modulo orders.
 *
 * Las credenciales NO forman parte de este contrato: el SDK las resuelve con
 * su cadena estandar en el servidor. Solo se exponen region, endpoint local
 * opcional y nombres de recursos, con alias para mantener compatibilidad con
 * los adaptadores de entrada y salida.
 */
export interface OrdersAwsConfig {
  readonly region: string;
  readonly endpoint?: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly ordersTable: string;
  readonly productsTable: string;
  readonly tableName: string;
  readonly tables: OrdersAwsTableNames;
  readonly tableNames: OrdersAwsTableNames;
  readonly aws: OrdersAwsResourceSection;
  readonly dynamodb: OrdersAwsResourceSection;
  readonly dynamo: OrdersAwsResourceSection;
  readonly storage: OrdersAwsResourceSection;
  readonly orders: { readonly tableName: string; readonly name: string };
  readonly maxAttempts: number;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
}

function normalizeText(value: string | undefined, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : fallback;
}

function normalizeEndpoint(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function buildTableNames(ordersTableName: string, productsTableName: string): OrdersAwsTableNames {
  return Object.freeze({
    orders: ordersTableName,
    products: productsTableName,
    ordersTableName,
    productsTableName,
    ordersTable: ordersTableName,
    productsTable: productsTableName,
  });
}

function buildResourceSection(
  region: string,
  endpoint: string | undefined,
  ordersTableName: string,
  productsTableName: string,
): OrdersAwsResourceSection {
  return Object.freeze({
    region,
    endpoint,
    dynamoDbEndpoint: endpoint,
    dynamodbEndpoint: endpoint,
    ordersTableName,
    productsTableName,
    ordersTable: ordersTableName,
    productsTable: productsTableName,
    tableName: ordersTableName,
    tables: buildTableNames(ordersTableName, productsTableName),
    tableNames: buildTableNames(ordersTableName, productsTableName),
  });
}

/**
 * Construye la configuracion a partir del entorno ya validado por la aplicacion.
 * En desarrollo, si no hay endpoint explicito, se apunta a DynamoDB local;
 * en produccion el endpoint queda indefinido para usar el endpoint regional
 * seguro que resuelve el SDK.
 */
export function resolveOrdersAwsConfig(source: Environment = environment): OrdersAwsConfig {
  const region = normalizeText(
    source.aws?.region ?? source.awsRegion,
    DEFAULT_AWS_REGION,
  );
  const ordersTableName = normalizeText(
    source.ordersTableName ?? source.aws?.ordersTableName,
    DEFAULT_ORDERS_TABLE_NAME,
  );
  const productsTableName = normalizeText(
    source.productsTableName ?? source.aws?.productsTableName,
    DEFAULT_PRODUCTS_TABLE_NAME,
  );

  const configuredEndpoint =
    normalizeEndpoint(source.dynamoDbEndpoint) ??
    normalizeEndpoint(source.dynamodbEndpoint) ??
    normalizeEndpoint(source.aws?.dynamoDbEndpoint) ??
    normalizeEndpoint(source.aws?.dynamodbEndpoint);

  const isDevelopment = source.isDevelopment === true || source.nodeEnv === 'development';
  const endpoint =
    configuredEndpoint ?? (isDevelopment ? DEFAULT_LOCAL_DYNAMODB_ENDPOINT : undefined);

  const tables = buildTableNames(ordersTableName, productsTableName);
  const section = buildResourceSection(region, endpoint, ordersTableName, productsTableName);

  return Object.freeze({
    region,
    endpoint,
    dynamoDbEndpoint: endpoint,
    dynamodbEndpoint: endpoint,
    ordersTableName,
    productsTableName,
    ordersTable: ordersTableName,
    productsTable: productsTableName,
    tableName: ordersTableName,
    tables,
    tableNames: tables,
    aws: section,
    dynamodb: section,
    dynamo: section,
    storage: section,
    orders: Object.freeze({ tableName: ordersTableName, name: ordersTableName }),
    maxAttempts: DEFAULT_MAX_ATTEMPTS,
    connectionTimeoutMs: DEFAULT_CONNECTION_TIMEOUT_MS,
    requestTimeoutMs: DEFAULT_REQUEST_TIMEOUT_MS,
  });
}

export function buildOrdersAwsConfig(source: Environment = environment): OrdersAwsConfig {
  return resolveOrdersAwsConfig(source);
}

export function loadOrdersAwsConfig(): OrdersAwsConfig {
  return resolveOrdersAwsConfig(environment);
}

export function createOrdersAwsConfig(source: Environment = environment): OrdersAwsConfig {
  return resolveOrdersAwsConfig(source);
}

export function resolveOrdersTableName(config: OrdersAwsConfig): string {
  return config.ordersTableName;
}

export function resolveProductsTableName(config: OrdersAwsConfig): string {
  return config.productsTableName;
}

export function resolveDynamoDbEndpoint(config: OrdersAwsConfig): string | undefined {
  return config.endpoint ?? config.dynamoDbEndpoint ?? config.dynamodbEndpoint;
}

/**
 * Instancia compartida para la raiz de composicion. No abre conexiones ni
 * valida servicios externos: el arranque sigue siendo tolerante a fallos.
 */
export const ordersAwsConfig: OrdersAwsConfig = resolveOrdersAwsConfig(environment);
export const awsConfig: OrdersAwsConfig = ordersAwsConfig;
export const ordersConfig: OrdersAwsConfig = ordersAwsConfig;

export { DEFAULT_AWS_REGION, DEFAULT_ORDERS_TABLE_NAME, DEFAULT_PRODUCTS_TABLE_NAME };