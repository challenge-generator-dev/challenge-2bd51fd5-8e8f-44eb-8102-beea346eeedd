import { OrderItemInput } from '../../domain/order';
import { InvalidOrderError } from '../../domain/order-errors';

const MAX_IDENTIFIER_LENGTH = 128;
const MAX_STATUS_LENGTH = 32;
const MAX_ORDER_LINES = 100;
const MAX_LINE_QUANTITY = 1_000_000;

/**
 * Línea de reemplazo para una actualización. La operación es de reemplazo
 * completo: el estado anterior del pedido no se fusiona con esta entrada.
 */
export interface UpdateOrderLineInput extends OrderItemInput {
  productId: string;
  quantity: number;
}

export interface UpdateOrderCommandInput {
  orderId: string;
  customerId: string;
  items: readonly UpdateOrderLineInput[];
  status: string;
  expectedVersion: number;
}

export interface UpdateOrderCommandSnapshot {
  orderId: string;
  customerId: string;
  items: UpdateOrderLineInput[];
  status: string;
  expectedVersion: number;
}

function normalizeRequiredIdentifier(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`The field ${field} is required.`, [
      `${field}: must be a non-empty string`,
    ]);
  }

  const normalized = value.trim();
  if (normalized.length > MAX_IDENTIFIER_LENGTH) {
    throw new InvalidOrderError(`The field ${field} is too long.`, [
      `${field}: must contain at most ${MAX_IDENTIFIER_LENGTH} characters`,
    ]);
  }

  return normalized;
}

function normalizeExpectedVersion(expectedVersion: number): number {
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    throw new InvalidOrderError('The expected order version is invalid.', [
      'expectedVersion: must be a positive integer',
    ]);
  }

  return expectedVersion;
}

function normalizeStatus(status: string): string {
  if (typeof status !== 'string' || status.trim().length === 0) {
    throw new InvalidOrderError('The order status is required.', [
      'status: must be a non-empty string',
    ]);
  }

  const normalized = status.trim();
  if (normalized.length > MAX_STATUS_LENGTH) {
    throw new InvalidOrderError('The order status is invalid.', [
      `status: must contain at most ${MAX_STATUS_LENGTH} characters`,
    ]);
  }

  return normalized;
}

/**
 * Comando de aplicación para actualizar un pedido existente bajo control de
 * concurrencia optimista. Transporta la versión que el cliente observó; si no
 * coincide con la almacenada, la capa de persistencia debe rechazar la
 * escritura en lugar de sobrescribir cambios ajenos.
 */
export class UpdateOrderCommand {
  public readonly orderId: string;
  public readonly customerId: string;
  public readonly items: readonly OrderItemInput[];
  public readonly status: string;
  public readonly expectedVersion: number;

  constructor(input: UpdateOrderCommandInput) {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('The update order command is invalid.', [
        'body: must be a JSON object',
      ]);
    }

    this.orderId = normalizeRequiredIdentifier(input.orderId, 'orderId');
    this.customerId = normalizeRequiredIdentifier(input.customerId, 'customerId');
    this.status = normalizeStatus(input.status);
    this.expectedVersion = normalizeExpectedVersion(input.expectedVersion);
    this.items = UpdateOrderCommand.normalizeLines(input.items);
  }

  static create(input: UpdateOrderCommandInput): UpdateOrderCommand {
    return new UpdateOrderCommand(input);
  }

  static fromRequest(input: UpdateOrderCommandInput): UpdateOrderCommand {
    return new UpdateOrderCommand(input);
  }

  private static normalizeLines(
    items: readonly UpdateOrderLineInput[],
  ): readonly OrderItemInput[] {
    if (!Array.isArray(items) || items.length === 0) {
      throw new InvalidOrderError('An order must contain at least one product.', [
        'items: must contain at least one line',
      ]);
    }

    if (items.length > MAX_ORDER_LINES) {
      throw new InvalidOrderError('The order contains too many lines.', [
        `items: must contain at most ${MAX_ORDER_LINES} lines`,
      ]);
    }

    return items.map((line, index) => {
      if (line === null || typeof line !== 'object') {
        throw new InvalidOrderError('The order line is invalid.', [
          `items[${index}]: must be an object with productId and quantity`,
        ]);
      }

      const productId = normalizeRequiredIdentifier(
        line.productId,
        `items[${index}].productId`,
      );
      const quantity = line.quantity;
      if (
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > MAX_LINE_QUANTITY
      ) {
        throw new InvalidOrderError('The order line quantity is invalid.', [
          `items[${index}].quantity: must be an integer between 1 and ${MAX_LINE_QUANTITY}`,
        ]);
      }

      return { productId, quantity };
    });
  }

  get lineCount(): number {
    return this.items.length;
  }

  toPrimitives(): UpdateOrderCommandSnapshot {
    return {
      orderId: this.orderId,
      customerId: this.customerId,
      items: this.items.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
      })),
      status: this.status,
      expectedVersion: this.expectedVersion,
    };
  }

  toJSON(): UpdateOrderCommandSnapshot {
    return this.toPrimitives();
  }
}