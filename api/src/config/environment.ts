import type { LogLevel } from '../shared/logger';

export type NodeEnvironment = 'development' | 'test' | 'production';

export interface AwsEnvironment {
  readonly region: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
}

export interface CorsEnvironment {
  readonly origins: readonly string[];
  readonly credentials: boolean;
}

export interface AppEnvironment {
  readonly nodeEnv: NodeEnvironment;
  readonly isDevelopment: boolean;
  readonly isTest: boolean;
  readonly isProduction: boolean;
  readonly port: number;
  readonly logLevel: LogLevel;
  readonly serviceName: string;
  readonly awsRegion: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly corsOrigin: string;
  readonly corsOrigins: readonly string[];
  readonly aws: AwsEnvironment;
  readonly dynamodb: AwsEnvironment;
  readonly cors: CorsEnvironment;
}

export type Environment = AppEnvironment;
export type EnvironmentConfig = AppEnvironment;

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_ORDERS_TABLE = 'orders';
const DEFAULT_PRODUCTS_TABLE = 'products';
const DEFAULT_LOCAL_DYNAMODB_ENDPOINT = 'http://localhost:8000';

function firstValue(source: NodeJS.ProcessEnv, keys: readonly string[]): string | undefined {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function parseNodeEnvironment(value: string | undefined): NodeEnvironment {
  if (value === 'production' || value === 'test' || value === 'development') {
    return value;
  }
  return 'development';
}

function parsePort(value: string | undefined): number {
  if (value === undefined) {
    return DEFAULT_PORT;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65_535 ? parsed : DEFAULT_PORT;
}

function parseLogLevel(value: string | undefined): LogLevel {
  const normalized = value?.toLowerCase();
  if (
    normalized === 'debug' ||
    normalized === 'info' ||
    normalized === 'warn' ||
    normalized === 'error' ||
    normalized === 'silent'
  ) {
    return normalized;
  }
  return 'info';
}

function parseEndpoint(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString().replace(/\/$/, '') : undefined;
  } catch {
    return undefined;
  }
}

function parseCorsOrigins(value: string | undefined): string[] {
  if (value === undefined || value.trim() === '*') {
    return ['*'];
  }

  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? origins : ['*'];
}

function parseTableName(value: string | undefined, fallback: string): string {
  if (value === undefined) {
    return fallback;
  }

  const normalized = value.trim();
  return /^[A-Za-z0-9_.-]{3,255}$/.test(normalized) ? normalized : fallback;
}

/**
 * Construye una configuración tolerante a entornos incompletos.
 *
 * Las credenciales no se leen aquí: las resuelve la cadena estándar del SDK de AWS.
 * Los valores locales permiten arrancar el proceso aunque DynamoDB todavía no esté disponible.
 */
export function loadEnvironment(source: NodeJS.ProcessEnv = process.env): AppEnvironment {
  const nodeEnv = parseNodeEnvironment(firstValue(source, ['NODE_ENV']));
  const isProduction = nodeEnv === 'production';
  const region =
    firstValue(source, ['AWS_REGION', 'AWS_DEFAULT_REGION']) ?? DEFAULT_REGION;
  const ordersTableName = parseTableName(
    firstValue(source, [
      'ORDERS_TABLE_NAME',
      'ORDERS_TABLE',
      'DYNAMODB_ORDERS_TABLE',
      'DYNAMODB_TABLE_NAME',
    ]),
    DEFAULT_ORDERS_TABLE,
  );
  const productsTableName = parseTableName(
    firstValue(source, ['PRODUCTS_TABLE_NAME', 'PRODUCTS_TABLE', 'DYNAMODB_PRODUCTS_TABLE']),
    DEFAULT_PRODUCTS_TABLE,
  );
  const configuredEndpoint = firstValue(source, [
    'DYNAMODB_ENDPOINT',
    'DYNAMODB_LOCAL_ENDPOINT',
    'AWS_ENDPOINT_URL_DYNAMODB',
  ]);
  const dynamoDbEndpoint =
    parseEndpoint(configuredEndpoint) ??
    (isProduction ? undefined : DEFAULT_LOCAL_DYNAMODB_ENDPOINT);
  const corsOrigins = parseCorsOrigins(
    firstValue(source, ['CORS_ORIGINS', 'CORS_ORIGIN']),
  );
  const corsOrigin = corsOrigins.includes('*') ? '*' : corsOrigins.join(',');
  const aws: AwsEnvironment = {
    region,
    dynamoDbEndpoint,
    dynamodbEndpoint: dynamoDbEndpoint,
    ordersTableName,
    productsTableName,
  };

  return {
    nodeEnv,
    isDevelopment: nodeEnv === 'development',
    isTest: nodeEnv === 'test',
    isProduction,
    port: parsePort(firstValue(source, ['PORT'])),
    logLevel: parseLogLevel(firstValue(source, ['LOG_LEVEL'])),
    serviceName: firstValue(source, ['SERVICE_NAME']) ?? 'orders-api',
    awsRegion: region,
    dynamoDbEndpoint,
    dynamodbEndpoint: dynamoDbEndpoint,
    ordersTableName,
    productsTableName,
    corsOrigin,
    corsOrigins,
    aws,
    dynamodb: aws,
    cors: {
      origins: corsOrigins,
      credentials: !corsOrigins.includes('*'),
    },
  };
}

export const environment = loadEnvironment();

export function getEnvironment(): AppEnvironment {
  return environment;
}

export const validateEnvironment = loadEnvironment;

export default environment;