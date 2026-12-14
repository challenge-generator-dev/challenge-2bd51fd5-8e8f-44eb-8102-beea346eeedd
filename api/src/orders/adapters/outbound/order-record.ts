import {
  Order,
  type OrderItem,
  type OrderItemView,
  type OrderSnapshot,
  type OrderStatus,
} from '../../domain/order';
import { OrderStorageError } from '../../domain/order-errors';

export interface OrderItemRecord extends OrderItemView {
  [key: string]: unknown;
}

export interface OrderRecord {
  [key: string]: unknown;
  orderId: string;
  customerId: string;
  items: OrderItemRecord[];
  total: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type DynamoOrderRecord = OrderRecord;
export type OrderRecordItem = OrderItemRecord;

export const ORDER_RECORD_FIELDS = [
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

type UnknownRecord = Record<string, unknown>;

type OrderFactoryMethod = (snapshot: OrderSnapshot) => Order;

function asRecord(value: unknown): UnknownRecord | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  return value as UnknownRecord;
}

function invalidRecord(field: string, cause?: unknown): OrderStorageError {
  return new OrderStorageError('Stored order data is invalid.', {
    field,
    cause,
  });
}

function readValue(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): unknown {
  for (const key of keys) {
    const value = source[key];

    if (value !== undefined && value !== null) {
      return value;
    }
  }

  throw invalidRecord(field);
}

function readRequiredString(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): string {
  const value = readValue(source, keys, field);

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw invalidRecord(field);
  }

  return value.trim();
}

function readRequiredNumber(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): number {
  const value = readValue(source, keys, field);

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw invalidRecord(field);
  }

  return value;
}

function readOptionalNumber(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): number | undefined {
  let found = false;
  let value: unknown;

  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) {
      found = true;
      value = source[key];
      break;
    }
  }

  if (!found) {
    return undefined;
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw invalidRecord(field);
  }

  return value;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeMoney(value: number, field: string): number {
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000_000) {
    throw invalidRecord(field);
  }

  return roundMoney(value);
}

function normalizeQuantity(value: number, field: string): number {
  if (!Number.isInteger(value) || value <= 0 || value > 1_000_000) {
    throw invalidRecord(field);
  }

  return value;
}

function normalizeVersion(value: number): number {
  if (!Number.isInteger(value) || value < 1) {
    throw invalidRecord('version');
  }

  return value;
}

function normalizeCurrency(value: string): string {
  const currency = value.trim().toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw invalidRecord('currency');
  }

  return currency;
}

function normalizeDate(value: unknown, field: string): string {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw invalidRecord(field);
    }

    return value.toISOString();
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw invalidRecord(field);
    }

    return date.toISOString();
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const normalized = value.trim();

    if (Number.isNaN(Date.parse(normalized))) {
      throw invalidRecord(field);
    }

    return normalized;
  }

  throw invalidRecord(field);
}

function normalizeOrderItem(item: unknown, index: number): OrderItemRecord {
  const record = asRecord(item);
  const fieldPrefix = `items[${index}]`;

  if (record === undefined) {
    throw invalidRecord(fieldPrefix);
  }

  const productId = readRequiredString(
    record,
    ['productId', 'id', 'sku'],
    `${fieldPrefix}.productId`,
  );
  const quantity = normalizeQuantity(
    readRequiredNumber(record, ['quantity'], `${fieldPrefix}.quantity`),
    `${fieldPrefix}.quantity`,
  );
  const unitPrice = normalizeMoney(
    readRequiredNumber(
      record,
      ['unitPrice', 'price'],
      `${fieldPrefix}.unitPrice`,
    ),
    `${fieldPrefix}.unitPrice`,
  );
  const storedLineTotal = readOptionalNumber(
    record,
    ['lineTotal'],
    `${fieldPrefix}.lineTotal`,
  );
  const lineTotal = normalizeMoney(
    storedLineTotal ?? quantity * unitPrice,
    `${fieldPrefix}.lineTotal`,
  );

  return {
    productId,
    quantity,
    unitPrice,
    lineTotal,
  };
}

function readOrderItems(value: unknown): OrderItemRecord[] {
  if (!Array.isArray(value)) {
    throw invalidRecord('items');
  }

  return value.map((item, index) => normalizeOrderItem(item, index));
}

function extractSnapshotSource(order: Order): UnknownRecord {
  const candidate = order as unknown as UnknownRecord;

  for (const methodName of ['toPrimitives', 'toSnapshot', 'toJSON']) {
    const method = candidate[methodName];

    if (typeof method === 'function') {
      const snapshot = (method as () => unknown).call(order);
      const record = asRecord(snapshot);

      if (record !== undefined) {
        return record;
      }
    }
  }

  const directRecord = asRecord(order);

  if (directRecord === undefined) {
    throw invalidRecord('order');
  }

  return directRecord;
}

export function toOrderItemRecord(
  item: OrderItemView | OrderItem,
): OrderItemRecord {
  return normalizeOrderItem(item, 0);
}

export function toOrderSnapshot(
  record: OrderRecord | Record<string, unknown>,
): OrderSnapshot {
  const source = asRecord(record);

  if (source === undefined) {
    throw invalidRecord('order');
  }

  const orderId = readRequiredString(source, ['orderId', 'id'], 'orderId');
  const customerId = readRequiredString(
    source,
    ['customerId', 'clientId'],
    'customerId',
  );
  const items = readOrderItems(readValue(source, ['items'], 'items'));
  const total = normalizeMoney(
    readRequiredNumber(source, ['total'], 'total'),
    'total',
  );
  const currency = normalizeCurrency(
    readRequiredString(source, ['currency'], 'currency'),
  );
  const status = readRequiredString(source, ['status'], 'status') as OrderStatus;
  const version = normalizeVersion(
    readRequiredNumber(source, ['version'], 'version'),
  );
  const createdAt = normalizeDate(
    readValue(source, ['createdAt'], 'createdAt'),
    'createdAt',
  );
  const updatedAt = normalizeDate(
    readValue(source, ['updatedAt'], 'updatedAt'),
    'updatedAt',
  );

  return {
    orderId,
    customerId,
    items,
    total,
    currency,
    status,
    version,
    createdAt,
    updatedAt,
  };
}

export function toOrderRecord(order: Order): OrderRecord {
  const snapshot = toOrderSnapshot(extractSnapshotSource(order));

  return {
    orderId: snapshot.orderId,
    customerId: snapshot.customerId,
    items: snapshot.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    total: snapshot.total,
    currency: snapshot.currency,
    status: snapshot.status,
    version: snapshot.version,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  };
}

function resolveOrderFactory(): OrderFactoryMethod {
  const orderClass = Order as unknown as UnknownRecord;
  const methodNames = [
    'reconstitute',
    'fromPersistence',
    'fromSnapshot',
    'rehydrate',
    'from',
    'create',
  ] as const;

  for (const methodName of methodNames) {
    const method = orderClass[methodName];

    if (typeof method === 'function') {
      return (snapshot: OrderSnapshot): Order =>
        (method as (input: OrderSnapshot) => Order).call(Order, snapshot);
    }
  }

  throw new OrderStorageError(
    'The order domain does not expose a persistence rehydration factory.',
  );
}

export function fromOrderRecord(
  record: OrderRecord | Record<string, unknown>,
): Order {
  const snapshot = toOrderSnapshot(record);

  try {
    return resolveOrderFactory()(snapshot);
  } catch (error) {
    if (error instanceof OrderStorageError) {
      throw error;
    }

    throw new OrderStorageError(
      'Stored order data could not be restored.',
      error,
    );
  }
}

/**
 * Traduce el registro persistido a dominio. Es el nombre que consume el store de
 * DynamoDB; delega en fromOrderRecord para no duplicar la validación.
 */
export function toOrderDomain(
  record: OrderRecord | Record<string, unknown>,
): Order {
  return fromOrderRecord(record);
}

export const orderToRecord = toOrderRecord;
export const toDynamoOrderRecord = toOrderRecord;
export const mapOrderToRecord = toOrderRecord;
export const orderFromRecord = fromOrderRecord;
export const fromDynamoOrderRecord = fromOrderRecord;
export const mapRecordToOrder = fromOrderRecord;
export const recordToOrder = fromOrderRecord;
export const toOrder = fromOrderRecord;
export const toOrderRecordItem = toOrderItemRecord;

export const OrderRecordMapper = {
  toRecord: toOrderRecord,
  fromRecord: fromOrderRecord,
  toSnapshot: toOrderSnapshot,
  toItemRecord: toOrderItemRecord,
};

export const DynamoOrderRecordMapper = OrderRecordMapper;

export const OrderRecord = {
  fromOrder: toOrderRecord,
  toOrder: fromOrderRecord,
  fromDomain: toOrderRecord,
  toDomain: fromOrderRecord,
  toSnapshot: toOrderSnapshot,
  toItemRecord: toOrderItemRecord,
};

export class OrderRecordCodec {
  static toRecord(order: Order): OrderRecord {
    return toOrderRecord(order);
  }

  static fromRecord(
    record: OrderRecord | Record<string, unknown>,
  ): Order {
    return fromOrderRecord(record);
  }

  static toSnapshot(
    record: OrderRecord | Record<string, unknown>,
  ): OrderSnapshot {
    return toOrderSnapshot(record);
  }

  static toItemRecord(item: OrderItemView | OrderItem): OrderItemRecord {
    return toOrderItemRecord(item);
  }
}

export { OrderRecordCodec as DynamoOrderRecordCodec };