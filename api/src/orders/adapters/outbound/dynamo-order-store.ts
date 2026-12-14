import { DeleteCommand, GetCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

import type { OrderPage } from '../../application/models/order-page';
import type { Order } from '../../domain/order';
import { OrderStorageError, OrderVersionConflictError } from '../../domain/order-errors';
import type { DynamoDocumentClient } from '../../infrastructure/aws/dynamo-document-client';
import type { OrdersAwsConfig } from '../../infrastructure/aws/orders-aws.config';
import type { Logger } from '../../../shared/logger';
import type { OrderRecord } from './order-record';
import { toOrderDomain, toOrderRecord } from './order-record';

export { OrderStorageError as OrderStorageUnavailableError };

export interface DynamoOrderStoreClient {
  send(command: any): Promise<any>;
}

export interface OrdersLogger {
  debug?(message: string, context?: Record<string, unknown>): void;
  info?(message: string, context?: Record<string, unknown>): void;
  warn?(message: string, context?: Record<string, unknown>): void;
  error?(message: string, error?: unknown, context?: Record<string, unknown>): void;
}

const DEFAULT_ORDERS_TABLE_NAME = 'orders';
const DEFAULT_PAGE_LIMIT = 25;
const MAX_PAGE_LIMIT = 100;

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

function createStorageUnavailableError(cause: unknown): OrderStorageError {
  return new OrderStorageError('Order storage is temporarily unavailable.', cause);
}

function normalizeLimit(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_PAGE_LIMIT;
  }

  return Math.min(Math.max(Math.trunc(value), 1), MAX_PAGE_LIMIT);
}

function tryParseCursorObject(value: string): Record<string, any> | undefined {
  try {
    const parsed: unknown = JSON.parse(value);
    if (isRecord(parsed) && Object.keys(parsed).length > 0) {
      return parsed as Record<string, any>;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

function decodeCursor(cursor?: string): Record<string, any> | undefined {
  if (typeof cursor !== 'string' || cursor.trim().length === 0) {
    return undefined;
  }

  const value = cursor.trim();
  const direct = tryParseCursorObject(value);
  if (direct !== undefined) {
    return direct;
  }

  try {
    const decoded = Buffer.from(value, 'base64url').toString('utf8');
    const parsed = tryParseCursorObject(decoded);
    if (parsed !== undefined) {
      return parsed;
    }
  } catch {
    // El cursor no es base64 válido: se conserva como clave de compatibilidad local.
  }

  return { orderId: value };
}

function encodeCursor(key: Record<string, any>): string {
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function buildOrderPage(items: Order[], nextCursor: string | null): OrderPage {
  const page = {
    items,
    orders: items,
    nextCursor,
    cursor: nextCursor,
    hasMore: nextCursor !== null,
    hasNextPage: nextCursor !== null,
  };

  return page as unknown as OrderPage;
}

export class DynamoOrderStore {
  private readonly client: DynamoOrderStoreClient;
  private readonly tableName: string;
  private readonly logger?: OrdersLogger;

  constructor(
    client: DynamoDocumentClient | DynamoOrderStoreClient,
    config: OrdersAwsConfig,
    logger?: Logger | OrdersLogger,
  ) {
    this.client = client as DynamoOrderStoreClient;
    this.tableName = resolveOrdersTableName(config);
    this.logger = logger as OrdersLogger | undefined;
  }

  async list(cursor?: string): Promise<OrderPage>;
  async list(limit?: number, cursor?: string): Promise<OrderPage>;
  async list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  async list(
    cursorOrLimit?: string | number,
    limitOrCursor?: string | number,
  ): Promise<OrderPage> {
    let limit = DEFAULT_PAGE_LIMIT;
    let cursor: string | undefined;

    if (typeof cursorOrLimit === 'number') {
      limit = normalizeLimit(cursorOrLimit);
      if (typeof limitOrCursor === 'string') {
        cursor = limitOrCursor;
      }
    } else {
      if (typeof cursorOrLimit === 'string') {
        cursor = cursorOrLimit;
      }
      if (typeof limitOrCursor === 'number') {
        limit = normalizeLimit(limitOrCursor);
      }
    }

    const exclusiveStartKey = decodeCursor(cursor);
    const input: Record<string, any> = {
      TableName: this.tableName,
      Limit: limit,
    };

    if (exclusiveStartKey !== undefined) {
      input.ExclusiveStartKey = exclusiveStartKey;
    }

    let response: { Items?: unknown; LastEvaluatedKey?: unknown } | undefined;

    try {
      response = (await this.client.send(new ScanCommand(input))) as
        | { Items?: unknown; LastEvaluatedKey?: unknown }
        | undefined;
    } catch (error) {
      this.logError('Failed to list orders from DynamoDB.', error, { limit, cursor });
      throw createStorageUnavailableError(error);
    }

    const rawItems = Array.isArray(response?.Items) ? (response?.Items as unknown[]) : [];
    const orders = rawItems.map((item) => toOrderDomain(item as OrderRecord));
    const rawLastKey = response?.LastEvaluatedKey;
    const hasLastKey = isRecord(rawLastKey) && Object.keys(rawLastKey).length > 0;
    const nextCursor = hasLastKey ? encodeCursor(rawLastKey as Record<string, any>) : null;

    return buildOrderPage(orders, nextCursor);
  }

  async findById(orderId: string): Promise<Order | null> {
    const key = orderId.trim();

    let response: { Item?: unknown } | undefined;

    try {
      response = (await this.client.send(
        new GetCommand({
          TableName: this.tableName,
          Key: { orderId: key },
          ConsistentRead: true,
        }),
      )) as { Item?: unknown } | undefined;
    } catch (error) {
      this.logError('Failed to read order from DynamoDB.', error, { orderId: key });
      throw createStorageUnavailableError(error);
    }

    if (response?.Item === undefined || response?.Item === null) {
      return null;
    }

    return toOrderDomain(response.Item as OrderRecord);
  }

  async update(order: Order, expectedVersion: number): Promise<void> {
    const record = toOrderRecord(order);
    const orderId = String(readRecordValue(record, 'orderId') ?? '');
    const updatedAt = readRecordValue(record, 'updatedAt') ?? new Date().toISOString();

    const input = {
      TableName: this.tableName,
      Key: { orderId },
      UpdateExpression:
        'SET #customerId = :customerId, #items = :items, #total = :total, ' +
        '#currency = :currency, #status = :status, #version = :version, ' +
        '#updatedAt = :updatedAt',
      ConditionExpression: 'attribute_exists(orderId) AND #version = :expectedVersion',
      ExpressionAttributeNames: {
        '#customerId': 'customerId',
        '#items': 'items',
        '#total': 'total',
        '#currency': 'currency',
        '#status': 'status',
        '#version': 'version',
        '#updatedAt': 'updatedAt',
      },
      ExpressionAttributeValues: {
        ':customerId': readRecordValue(record, 'customerId'),
        ':items': readRecordValue(record, 'items'),
        ':total': readRecordValue(record, 'total'),
        ':currency': readRecordValue(record, 'currency'),
        ':status': readRecordValue(record, 'status'),
        ':version': expectedVersion + 1,
        ':updatedAt': updatedAt,
        ':expectedVersion': expectedVersion,
      },
      ReturnValues: 'NONE',
    };

    try {
      await this.client.send(new UpdateCommand(input));
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        this.logError('Order update rejected by optimistic locking.', error, {
          orderId,
          expectedVersion,
        });
        throw new OrderVersionConflictError(orderId, expectedVersion);
      }

      this.logError('Failed to update order in DynamoDB.', error, { orderId, expectedVersion });
      throw createStorageUnavailableError(error);
    }
  }

  async remove(orderId: string, expectedVersion: number): Promise<void> {
    const key = orderId.trim();

    const input = {
      TableName: this.tableName,
      Key: { orderId: key },
      ConditionExpression: 'attribute_exists(orderId) AND #version = :expectedVersion',
      ExpressionAttributeNames: {
        '#version': 'version',
      },
      ExpressionAttributeValues: {
        ':expectedVersion': expectedVersion,
      },
      ReturnValues: 'NONE',
    };

    try {
      await this.client.send(new DeleteCommand(input));
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        this.logError('Order deletion rejected by optimistic locking.', error, {
          orderId: key,
          expectedVersion,
        });
        throw new OrderVersionConflictError(key, expectedVersion);
      }

      this.logError('Failed to delete order from DynamoDB.', error, {
        orderId: key,
        expectedVersion,
      });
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

export default DynamoOrderStore;