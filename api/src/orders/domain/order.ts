import {
  InvalidOrderError,
  OrderVersionConflictError,
  ProductNotFoundError,
} from './order-errors';

export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export const ORDER_STATUSES = Object.values(ORDER_STATUS);

export type OrderStatus =
  | (typeof ORDER_STATUSES)[number]
  | (string & Record<never, never>);

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderItemView {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderItemDraft extends OrderItemInput {
  unitPrice?: number;
  price?: number;
  lineTotal?: number;
}

export interface OrderProduct {
  readonly productId: string;
  readonly unitPrice: number;
  assertAvailable?(quantity: number): void;
}

export interface OrderSnapshot {
  orderId: string;
  customerId: string;
  items: OrderItemView[];
  total: number;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSnapshotInput {
  orderId: string;
  customerId: string;
  items: Array<OrderItemView | OrderItem>;
  total?: number;
  currency?: string;
  status?: string;
  version?: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface CreateOrderInput {
  orderId: string;
  customerId: string;
  items: readonly OrderItemDraft[];
  products?: readonly OrderProduct[];
  currency?: string;
  status?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface UpdateOrderInput {
  customerId: string;
  items: readonly OrderItemDraft[];
  status: string;
  expectedVersion: number;
  updatedAt?: string | Date;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeIdentifier(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`${field} is required.`);
  }

  const normalized = value.trim();
  if (normalized.length > 128) {
    throw new InvalidOrderError(`${field} cannot exceed 128 characters.`);
  }
  return normalized;
}

function normalizeQuantity(value: unknown, field = 'quantity'): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value <= 0 ||
    value > 1_000_000
  ) {
    throw new InvalidOrderError(`${field} must be a positive integer no greater than 1000000.`);
  }
  return value;
}

function normalizeUnitPrice(value: unknown, field = 'unitPrice'): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 1_000_000_000
  ) {
    throw new InvalidOrderError(`${field} must be a finite non-negative amount.`);
  }
  return roundMoney(value);
}

function normalizeCurrency(value: string | undefined): string {
  const normalized = (value ?? 'USD').trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError('currency must be a three-letter ISO code.');
  }
  return normalized;
}

function normalizeStatus(value: string | undefined): OrderStatus {
  const normalized = (value ?? ORDER_STATUS.PENDING).trim().toUpperCase().replace(/\s+/g, '_');
  if (!/^[A-Z0-9_-]{1,40}$/.test(normalized)) {
    throw new InvalidOrderError('status must contain between 1 and 40 valid characters.');
  }
  return normalized;
}

function normalizeVersion(value: number | undefined): number {
  const version = value ?? 1;
  if (!Number.isInteger(version) || version < 1) {
    throw new InvalidOrderError('version must be a positive integer.');
  }
  return version;
}

function normalizeTimestamp(
  value: string | Date | undefined,
  field: string,
  fallback?: Date,
): string {
  if (value === undefined) {
    return (fallback ?? new Date()).toISOString();
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new InvalidOrderError(`${field} must be a valid ISO date.`);
  }
  return date.toISOString();
}

export function calculateLineTotal(quantity: number, unitPrice: number): number {
  return roundMoney(normalizeQuantity(quantity) * normalizeUnitPrice(unitPrice));
}

export function calculateOrderTotal(
  items: readonly Pick<OrderItemView, 'quantity' | 'unitPrice'>[],
): number {
  const total = items.reduce(
    (sum, item) => sum + calculateLineTotal(item.quantity, item.unitPrice),
    0,
  );
  return roundMoney(total);
}

/**
 * Línea de pedido inmutable. El subtotal siempre se deriva de cantidad y precio;
 * un subtotal recibido desde el cliente nunca se utiliza como fuente de verdad.
 */
export class OrderItem implements OrderItemView {
  public readonly productId: string;
  public readonly quantity: number;
  public readonly unitPrice: number;
  public readonly lineTotal: number;

  constructor(input: OrderItemDraft);
  constructor(productId: string, quantity: number, unitPrice: number);
  constructor(
    inputOrProductId: OrderItemDraft | string,
    quantity?: number,
    unitPrice?: number,
  ) {
    const input: OrderItemDraft =
      typeof inputOrProductId === 'string'
        ? {
            productId: inputOrProductId,
            quantity: quantity ?? 0,
            unitPrice: unitPrice ?? 0,
          }
        : inputOrProductId;

    this.productId = normalizeIdentifier(input.productId, 'productId');
    this.quantity = normalizeQuantity(input.quantity);
    this.unitPrice = normalizeUnitPrice(input.unitPrice ?? input.price);
    this.lineTotal = roundMoney(this.quantity * this.unitPrice);
  }

  static create(input: OrderItemDraft): OrderItem {
    return new OrderItem(input);
  }

  static from(input: OrderItemDraft): OrderItem;
  static from(productId: string, quantity: number, unitPrice: number): OrderItem;
  static from(
    inputOrProductId: OrderItemDraft | string,
    quantity?: number,
    unitPrice?: number,
  ): OrderItem {
    return typeof inputOrProductId === 'string'
      ? new OrderItem(inputOrProductId, quantity ?? 0, unitPrice ?? 0)
      : new OrderItem(inputOrProductId);
  }

  get total(): number {
    return this.lineTotal;
  }

  toPrimitives(): OrderItemView {
    return {
      productId: this.productId,
      quantity: this.quantity,
      unitPrice: this.unitPrice,
      lineTotal: this.lineTotal,
    };
  }

  toJSON(): OrderItemView {
    return this.toPrimitives();
  }
}

export { OrderItem as OrderLine };

function resolveOrderItems(
  inputs: readonly OrderItemDraft[],
  products?: readonly OrderProduct[],
): OrderItem[] {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new InvalidOrderError('An order must contain at least one item.');
  }
  if (inputs.length > 100) {
    throw new InvalidOrderError('An order cannot contain more than 100 items.');
  }

  const productIds = new Set<string>();

  return inputs.map((input, index) => {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError(`items[${index}] must be an object.`);
    }

    const productId = normalizeIdentifier(
      input.productId,
      `items[${index}].productId`,
    );
    if (productIds.has(productId)) {
      throw new InvalidOrderError(`Product ${productId} appears more than once in the order.`);
    }
    productIds.add(productId);

    const quantity = normalizeQuantity(input.quantity, `items[${index}].quantity`);
    const product = products?.find((candidate) => candidate.productId === productId);

    if (products !== undefined && product === undefined) {
      throw new ProductNotFoundError(productId);
    }

    product?.assertAvailable?.(quantity);

    const unitPrice = input.unitPrice ?? input.price ?? product?.unitPrice;
    if (unitPrice === undefined) {
      if (product === undefined) {
        throw new ProductNotFoundError(productId);
      }
      throw new InvalidOrderError(`A server-side price is required for product ${productId}.`);
    }

    return new OrderItem(productId, quantity, unitPrice);
  });
}

/**
 * Agregado Order. Mantiene invariantes de líneas, importes, moneda y versión.
 * Las operaciones de actualización devuelven una nueva instancia con version + 1;
 * la condición física de concurrencia se aplica después en el adaptador DynamoDB.
 */
export class Order {
  private readonly _orderId: string;
  private readonly _customerId: string;
  private readonly _items: OrderItem[];
  private readonly _total: number;
  private readonly _currency: string;
  private readonly _status: OrderStatus;
  private readonly _version: number;
  private readonly _createdAt: string;
  private readonly _updatedAt: string;

  private constructor(snapshot: OrderSnapshot) {
    this._orderId = normalizeIdentifier(snapshot.orderId, 'orderId');
    this._customerId = normalizeIdentifier(snapshot.customerId, 'customerId');
    this._items = resolveOrderItems(snapshot.items);
    this._currency = normalizeCurrency(snapshot.currency);
    this._status = normalizeStatus(snapshot.status);
    this._version = normalizeVersion(snapshot.version);
    this._createdAt = normalizeTimestamp(snapshot.createdAt, 'createdAt');
    this._updatedAt = normalizeTimestamp(snapshot.updatedAt, 'updatedAt');
    this._total = calculateOrderTotal(this._items);

    const suppliedTotal = normalizeUnitPrice(snapshot.total, 'total');
    if (Math.abs(suppliedTotal - this._total) > 0.009) {
      throw new InvalidOrderError('The supplied total does not match the order items.');
    }
  }

  static create(input: CreateOrderInput): Order {
    const items = resolveOrderItems(input.items, input.products);
    const total = calculateOrderTotal(items);
    const createdAt = normalizeTimestamp(input.createdAt, 'createdAt');
    const updatedAt = normalizeTimestamp(
      input.updatedAt,
      'updatedAt',
      new Date(createdAt),
    );

    return new Order({
      orderId: input.orderId,
      customerId: input.customerId,
      items: items.map((item) => item.toPrimitives()),
      total,
      currency: normalizeCurrency(input.currency),
      status: normalizeStatus(input.status),
      version: 1,
      createdAt,
      updatedAt,
    });
  }

  static register(input: CreateOrderInput): Order {
    return Order.create(input);
  }

  static reconstitute(snapshot: OrderSnapshotInput): Order {
    const items = resolveOrderItems(snapshot.items);
    const total = calculateOrderTotal(items);
    const createdAt = normalizeTimestamp(snapshot.createdAt, 'createdAt');

    return new Order({
      orderId: snapshot.orderId,
      customerId: snapshot.customerId,
      items: items.map((item) => item.toPrimitives()),
      total: snapshot.total ?? total,
      currency: normalizeCurrency(snapshot.currency),
      status: normalizeStatus(snapshot.status),
      version: normalizeVersion(snapshot.version),
      createdAt,
      updatedAt: normalizeTimestamp(
        snapshot.updatedAt,
        'updatedAt',
        new Date(createdAt),
      ),
    });
  }

  static fromPersistence(snapshot: OrderSnapshotInput): Order {
    return Order.reconstitute(snapshot);
  }

  static fromSnapshot(snapshot: OrderSnapshotInput): Order {
    return Order.reconstitute(snapshot);
  }

  static rehydrate(snapshot: OrderSnapshotInput): Order {
    return Order.reconstitute(snapshot);
  }

  static calculateTotal(items: readonly Pick<OrderItemView, 'quantity' | 'unitPrice'>[]): number {
    return calculateOrderTotal(items);
  }

  get orderId(): string {
    return this._orderId;
  }

  get id(): string {
    return this._orderId;
  }

  get customerId(): string {
    return this._customerId;
  }

  get items(): OrderItem[] {
    return this._items.map((item) => OrderItem.from(item.toPrimitives()));
  }

  get lines(): OrderItem[] {
    return this.items;
  }

  get total(): number {
    return this._total;
  }

  get currency(): string {
    return this._currency;
  }

  get status(): OrderStatus {
    return this._status;
  }

  get version(): number {
    return this._version;
  }

  get createdAt(): string {
    return this._createdAt;
  }

  get updatedAt(): string {
    return this._updatedAt;
  }

  assertVersion(expectedVersion: number): void {
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
      throw new InvalidOrderError('expectedVersion must be a positive integer.');
    }
    if (expectedVersion !== this._version) {
      throw new OrderVersionConflictError(
        this._orderId,
        expectedVersion,
        this._version,
      );
    }
  }

  update(input: UpdateOrderInput): Order;
  update(
    customerId: string,
    items: readonly OrderItemDraft[],
    status: string,
    expectedVersion: number,
    updatedAt?: string | Date,
  ): Order;
  update(
    inputOrCustomerId: UpdateOrderInput | string,
    items?: readonly OrderItemDraft[],
    status?: string,
    expectedVersion?: number,
    updatedAt?: string | Date,
  ): Order {
    const input: UpdateOrderInput =
      typeof inputOrCustomerId === 'string'
        ? {
            customerId: inputOrCustomerId,
            items: items ?? [],
            status: status ?? '',
            expectedVersion: expectedVersion ?? 0,
            updatedAt,
          }
        : inputOrCustomerId;

    this.assertVersion(input.expectedVersion);
    const nextItems = resolveOrderItems(input.items);

    return new Order({
      orderId: this._orderId,
      customerId: input.customerId,
      items: nextItems.map((item) => item.toPrimitives()),
      total: calculateOrderTotal(nextItems),
      currency: this._currency,
      status: normalizeStatus(input.status),
      version: this._version + 1,
      createdAt: this._createdAt,
      updatedAt: normalizeTimestamp(input.updatedAt, 'updatedAt'),
    });
  }

  applyUpdate(input: UpdateOrderInput): Order {
    return this.update(input);
  }

  changeStatus(
    status: string,
    expectedVersion: number,
    updatedAt?: string | Date,
  ): Order {
    this.assertVersion(expectedVersion);
    return new Order({
      orderId: this._orderId,
      customerId: this._customerId,
      items: this._items.map((item) => item.toPrimitives()),
      total: this._total,
      currency: this._currency,
      status: normalizeStatus(status),
      version: this._version + 1,
      createdAt: this._createdAt,
      updatedAt: normalizeTimestamp(updatedAt, 'updatedAt'),
    });
  }

  toPrimitives(): OrderSnapshot {
    return {
      orderId: this._orderId,
      customerId: this._customerId,
      items: this._items.map((item) => item.toPrimitives()),
      total: this._total,
      currency: this._currency,
      status: this._status,
      version: this._version,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }

  toSnapshot(): OrderSnapshot {
    return this.toPrimitives();
  }

  toResponse(): OrderSnapshot {
    return this.toPrimitives();
  }

  toJSON(): OrderSnapshot {
    return this.toPrimitives();
  }
}

export default Order;