import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

import type { Order } from '../../domain/order';
import { DuplicateOrderError, OrderStorageError } from '../../domain/order-errors';
import type { DynamoDocumentClient } from '../../infrastructure/aws/dynamo-document-client';
import type { OrdersAwsConfig } from '../../infrastructure/aws/orders-aws.config';
import type { Logger } from '../../../shared/logger';
import type { OrderRecord } from './order-record';
import { toOrderRecord } from './order-record';

export { OrderStorageError as OrderStorageUnavailableError };

export interface DynamoOrderCreatorClient {
  send(command: any): Promise<any>;
}

export interface OrdersLogger {
  debug?(message: string, context?: Record<string, unknown>): void;
  info?(message: string, context?: Record<string, unknown>): void;
  warn?(message: string, context?: Record<string, unknown>): void;
  error?(message: string, error?: unknown, context?: Record<string, unknown>): void;
}

const DEFAULT_ORDERS_TABLE_NAME = 'orders';
const ORDER_RECORD_FIELDS = [
  'orderId',
  'customerId',
  'items',
  'total',
  'currency',
  'status',
  'version',
  'createdAt',
  'updatedAt',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function readNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function readRecordValue(record: OrderRecord, key: string): unknown {
  if (!isRecord(record)) {
    return undefined;
  }

  return (record as unknown as Record<string, unknown>)[key];
}

function resolveOrdersTableName(config: OrdersAwsConfig): string {
  const root = asRecord(config);
  const containers: Record<string, unknown>[] = [
    root,
    asRecord(root.aws),
    asRecord(root.dynamodb),
    asRecord(root.dynamo),
    asRecord(root.tables),
    asRecord(root.tableNames),
    asRecord(root.storage),
    asRecord(root.orders),
  ];
  const keys = ['ordersTableName', 'ordersTable', 'tableName', 'table', 'orders'];

  for (const container of containers) {
    for (const key of keys) {
      const value = readNonEmptyString(container[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return DEFAULT_ORDERS_TABLE_NAME;
}

function isConditionalCheckFailed(error: unknown): boolean {
  const record = asRecord(error);
  const markers = [record.name, record.code, record.__type, record.Code];

  return markers.some(
    (marker) => typeof marker === 'string' && marker.includes('ConditionalCheckFailed'),
  );
}

function buildOrderItem(record: OrderRecord): Record<string, unknown> {
  const item: Record<string, unknown> = { ...asRecord(record) };

  for (const key of ORDER_RECORD_FIELDS) {
    const value = readRecordValue(record, key);
    if (value !== undefined) {
      item[key] = value;
    }
  }

  return item;
}

function createStorageUnavailableError(cause: unknown): OrderStorageError {
  return new OrderStorageError('Order storage is temporarily unavailable.', cause);
}

export class DynamoOrderCreator {
  private readonly client: DynamoOrderCreatorClient;
  private readonly tableName: string;
  private readonly logger?: OrdersLogger;

  constructor(
    client: DynamoDocumentClient | DynamoOrderCreatorClient,
    config: OrdersAwsConfig,
    logger?: Logger | OrdersLogger,
  ) {
    this.client = client as DynamoOrderCreatorClient;
    this.tableName = resolveOrdersTableName(config);
    this.logger = logger as OrdersLogger | undefined;
  }

  async exists(orderId: string): Promise<boolean> {
    const key = orderId.trim();

    try {
      const response = (await this.client.send(
        new GetCommand({
          TableName: this.tableName,
          Key: { orderId: key },
          ConsistentRead: true,
          ProjectionExpression: 'orderId',
        }),
      )) as { Item?: unknown } | undefined;

      return response?.Item !== undefined && response?.Item !== null;
    } catch (error) {
      this.logError('Failed to check order existence in DynamoDB.', error, { orderId: key });
      throw createStorageUnavailableError(error);
    }
  }

  async create(order: Order): Promise<void> {
    const record = toOrderRecord(order);
    const orderId = String(readRecordValue(record, 'orderId') ?? '');
    const item = buildOrderItem(record);

    try {
      await this.client.send(
        new PutCommand({
          TableName: this.tableName,
          Item: item,
          ConditionExpression: 'attribute_not_exists(orderId)',
        }),
      );
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        this.logError('DynamoDB rejected a duplicate order.', error, { orderId });
        throw new DuplicateOrderError(orderId);
      }

      this.logError('Failed to persist order in DynamoDB.', error, { orderId });
      throw createStorageUnavailableError(error);
    }
  }

  private logError(message: string, error: unknown, context: Record<string, unknown>): void {
    try {
      this.logger?.error?.(message, error, context);
    } catch {
      // El registro de fallos nunca debe reemplazar el error de almacenamiento.
    }
  }
}

export default DynamoOrderCreator;