import { OrderItemInput } from '../../domain/order';
import { InvalidOrderError } from '../../domain/order-errors';

const MAX_IDENTIFIER_LENGTH = 128;
const MAX_ORDER_LINES = 100;
const MAX_LINE_QUANTITY = 1_000_000;
const DEFAULT_CURRENCY = 'USD';

/**
 * Forma de entrada aceptada por la capa de aplicación para una línea del
 * pedido. Deliberadamente solo transporta la intención del cliente: los
 * precios y el total se resuelven más adelante con el catálogo de productos.
 */
export interface RegisterOrderLineInput extends OrderItemInput {
  productId: string;
  quantity: number;
}

export interface RegisterOrderCommandInput {
  orderId: string;
  customerId: string;
  items: readonly RegisterOrderLineInput[];
  currency?: string;
}

export interface RegisterOrderCommandSnapshot {
  orderId: string;
  customerId: string;
  items: RegisterOrderLineInput[];
  currency: string;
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

function normalizeQuantity(quantity: number, index: number): number {
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_LINE_QUANTITY) {
    throw new InvalidOrderError('The order line quantity is invalid.', [
      `items[${index}].quantity: must be an integer between 1 and ${MAX_LINE_QUANTITY}`,
    ]);
  }

  return quantity;
}

function normalizeCurrency(currency: string | undefined): string {
  if (currency === undefined || currency.trim().length === 0) {
    return DEFAULT_CURRENCY;
  }

  const normalized = currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError('The order currency is invalid.', [
      'currency: must be a three-letter ISO 4217 code',
    ]);
  }

  return normalized;
}

/**
 * Línea inmutable de un registro de pedido. Conserva únicamente la intención
 * del cliente para que el servicio de aplicación la enriquezca con precios
 * confiables antes de construir el agregado Order.
 */
export class RegisterOrderLine implements RegisterOrderLineInput {
  public readonly productId: string;
  public readonly quantity: number;

  constructor(productId: string, quantity: number, index = 0) {
    this.productId = normalizeRequiredIdentifier(productId, `items[${index}].productId`);
    this.quantity = normalizeQuantity(quantity, index);
  }

  static create(input: RegisterOrderLineInput, index = 0): RegisterOrderLine {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('The order line is invalid.', [
        `items[${index}]: must be an object with productId and quantity`,
      ]);
    }

    return new RegisterOrderLine(input.productId, input.quantity, index);
  }

  toPrimitives(): RegisterOrderLineInput {
    return { productId: this.productId, quantity: this.quantity };
  }
}

/**
 * Comando de aplicación para registrar un pedido. No conoce HTTP, Zod ni AWS:
 * valida la forma mínima de la intención y entrega datos normalizados al
 * servicio, que coordinará catálogo, duplicidad y persistencia.
 */
export class RegisterOrderCommand {
  public readonly orderId: string;
  public readonly customerId: string;
  public readonly items: readonly RegisterOrderLine[];
  public readonly currency: string;

  constructor(input: RegisterOrderCommandInput) {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('The register order command is invalid.', [
        'body: must be a JSON object',
      ]);
    }

    this.orderId = normalizeRequiredIdentifier(input.orderId, 'orderId');
    this.customerId = normalizeRequiredIdentifier(input.customerId, 'customerId');
    this.currency = normalizeCurrency(input.currency);
    this.items = RegisterOrderCommand.normalizeLines(input.items);
  }

  static create(input: RegisterOrderCommandInput): RegisterOrderCommand {
    return new RegisterOrderCommand(input);
  }

  static fromRequest(input: RegisterOrderCommandInput): RegisterOrderCommand {
    return new RegisterOrderCommand(input);
  }

  private static normalizeLines(
    items: readonly RegisterOrderLineInput[],
  ): readonly RegisterOrderLine[] {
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

    return items.map((line, index) => RegisterOrderLine.create(line, index));
  }

  get lineCount(): number {
    return this.items.length;
  }

  toPrimitives(): RegisterOrderCommandSnapshot {
    return {
      orderId: this.orderId,
      customerId: this.customerId,
      items: this.items.map((line) => line.toPrimitives()),
      currency: this.currency,
    };
  }

  toJSON(): RegisterOrderCommandSnapshot {
    return this.toPrimitives();
  }
}