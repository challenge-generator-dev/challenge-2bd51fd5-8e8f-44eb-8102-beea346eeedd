// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  type TranslateConfig,
} from '@aws-sdk/lib-dynamodb';

import type { Logger } from '../../../shared/logger';
import type { OrdersAwsConfig } from './orders-aws.config';

export interface DynamoDocumentClient {
  send(command: any): Promise<any>;
}

export type OrdersDynamoDocumentClient = DynamoDocumentClient;
export type DynamoDocumentClientSettings = OrdersAwsConfig;

export const DEFAULT_DYNAMODB_REGION = 'us-east-1';

type UnknownRecord = Record<string, unknown>;

const REGION_KEYS = ['region', 'awsRegion'] as const;
const ENDPOINT_KEYS = [
  'endpoint',
  'endpointUrl',
  'dynamoDbEndpoint',
  'dynamodbEndpoint',
  'dynamoEndpoint',
  'url',
] as const;
const CONFIG_CONTAINER_KEYS = [
  'aws',
  'dynamodb',
  'dynamo',
  'client',
  'config',
  'database',
  'storage',
] as const;

const documentTranslateConfig: TranslateConfig = {
  marshallOptions: {
    convertClassInstanceToMap: true,
    removeUndefinedValues: true,
    convertEmptyValues: false,
  },
  unmarshallOptions: {
    wrapNumbers: false,
  },
};

function asRecord(value: unknown): UnknownRecord | undefined {
  throw new Error('TODO(reto): asRecord');
}

function collectConfigContainers(config: unknown): UnknownRecord[] {
  throw new Error('TODO(reto): collectConfigContainers');
}

function readConfigString(
  config: unknown,
  keys: readonly string[],
): string | undefined {
  throw new Error('TODO(reto): readConfigString');
}

function readEnvironmentValue(keys: readonly string[]): string | undefined {
  throw new Error('TODO(reto): readEnvironmentValue');
}

export function resolveDynamoDbRegion(config?: unknown): string {
  throw new Error('TODO(reto): resolveDynamoDbRegion');
}

export function resolveDynamoDbEndpoint(config?: unknown): string | undefined {
  throw new Error('TODO(reto): resolveDynamoDbEndpoint');
}

export function buildDynamoClientConfiguration(
  config?: unknown,
): DynamoDBClientConfig {
  throw new Error('TODO(reto): buildDynamoClientConfiguration');
}

export function createDynamoDocumentClient(
  config?: OrdersAwsConfig,
  logger?: Logger,
): DynamoDBDocumentClient;
export function createDynamoDocumentClient(
  config?: unknown,
  logger?: Logger,
): DynamoDBDocumentClient;
export function createDynamoDocumentClient(
  config?: unknown,
  logger?: Logger,
): DynamoDBDocumentClient {
  throw new Error('TODO(reto): createDynamoDocumentClient');
}

export class DynamoDocumentClientFactory implements DynamoDocumentClient {
  private readonly config?: OrdersAwsConfig;
  private readonly logger?: Logger;
  private documentClient?: DynamoDBDocumentClient;

  constructor(config?: OrdersAwsConfig, logger?: Logger) {
    this.config = config;
    this.logger = logger;
  }

  create(
    config?: OrdersAwsConfig,
    logger?: Logger,
  ): DynamoDBDocumentClient {
    throw new Error('TODO(reto): create');
  }

  createClient(): DynamoDBDocumentClient {
    throw new Error('TODO(reto): createClient');
  }

  getClient(): DynamoDBDocumentClient {
    throw new Error('TODO(reto): getClient');
  }

  send(command: any): Promise<any> {
    throw new Error('TODO(reto): send');
  }

  destroy(): void {
    throw new Error('TODO(reto): destroy');
  }

  static create(
    config?: OrdersAwsConfig,
    logger?: Logger,
  ): DynamoDBDocumentClient {
    throw new Error('TODO(reto): create');
  }

  static from(
    config?: OrdersAwsConfig,
    logger?: Logger,
  ): DynamoDocumentClientFactory {
    throw new Error('TODO(reto): from');
  }
}

export const DynamoDocumentClient = DynamoDocumentClientFactory;

export const createDocumentClient = createDynamoDocumentClient;
export const createOrdersDynamoDocumentClient = createDynamoDocumentClient;
export const createDynamoDbDocumentClient = createDynamoDocumentClient;
export {
  DynamoDocumentClientFactory as OrdersDynamoDocumentClientFactory,
  DynamoDocumentClientFactory as DynamoDocumentClientBuilder,
};

export default createDynamoDocumentClient;