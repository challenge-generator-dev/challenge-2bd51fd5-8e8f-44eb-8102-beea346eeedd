export interface SerializedDomainError {
  code: string;
  message: string;
  details?: string[];
}

/**
 * Error base con metadatos suficientes para que el adaptador HTTP construya
 * una respuesta estable sin exponer excepciones del SDK ni detalles internos.
 */
export class OrderDomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly httpStatus: number;
  public readonly status: number;
  public readonly details: string[];

  protected constructor(
    code: string,
    message: string,
    statusCode: number,
    details: readonly string[] = [],
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.httpStatus = statusCode;
    this.status = statusCode;
    this.details = [...details];

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  toJSON(): SerializedDomainError {
    const body: SerializedDomainError = {
      code: this.code,
      message: this.message,
    };

    if (this.details.length > 0) {
      body.details = [...this.details];
    }

    return body;
  }

  toErrorBody(): SerializedDomainError {
    return this.toJSON();
  }
}

export class InvalidOrderError extends OrderDomainError {
  constructor(message: string, details: readonly string[] = []) {
    super('INVALID_ORDER', message, 400, details);
  }
}

export class DuplicateOrderError extends OrderDomainError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super('ORDER_ALREADY_EXISTS', `Order ${orderId} already exists.`, 409);
    this.orderId = orderId;
  }
}

export class OrderNotFoundError extends OrderDomainError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super('ORDER_NOT_FOUND', `Order ${orderId} was not found.`, 404);
    this.orderId = orderId;
  }
}

export class InvalidProductError extends OrderDomainError {
  constructor(message: string, details: readonly string[] = []) {
    super('INVALID_PRODUCT', message, 400, details);
  }
}

export class ProductNotFoundError extends OrderDomainError {
  public readonly productId: string;

  constructor(productId: string) {
    super('PRODUCT_NOT_FOUND', `Product ${productId} does not exist in the catalog.`, 422);
    this.productId = productId;
  }
}

export class ProductUnavailableError extends OrderDomainError {
  public readonly productId: string;

  constructor(productId: string) {
    super('PRODUCT_UNAVAILABLE', `Product ${productId} is not available for ordering.`, 422);
    this.productId = productId;
  }
}

export class InsufficientStockError extends OrderDomainError {
  public readonly productId: string;
  public readonly requestedQuantity: number;
  public readonly availableStock: number;

  constructor(productId: string, requestedQuantity: number, availableStock: number) {
    super(
      'INSUFFICIENT_STOCK',
      `Product ${productId} does not have enough stock for the requested quantity.`,
      422,
      [
        `Requested quantity: ${requestedQuantity}.`,
        `Available stock: ${availableStock}.`,
      ],
    );
    this.productId = productId;
    this.requestedQuantity = requestedQuantity;
    this.availableStock = availableStock;
  }
}

export class OrderVersionConflictError extends OrderDomainError {
  public readonly orderId: string;
  public readonly expectedVersion: number;
  public readonly currentVersion?: number;

  constructor(orderId: string, expectedVersion: number, currentVersion?: number) {
    const versionDetail =
      currentVersion === undefined ? '' : ` Current version is ${currentVersion}.`;
    super(
      'ORDER_VERSION_CONFLICT',
      `Order ${orderId} was modified by another operation.${versionDetail}`,
      409,
    );
    this.orderId = orderId;
    this.expectedVersion = expectedVersion;
    this.currentVersion = currentVersion;
  }
}

export class OrderStorageError extends OrderDomainError {
  public readonly cause?: unknown;

  constructor(message = 'Order storage is temporarily unavailable.', cause?: unknown) {
    super('ORDER_STORAGE_UNAVAILABLE', message, 503);
    this.cause = cause;
  }
}

export {
  DuplicateOrderError as OrderAlreadyExistsError,
  OrderVersionConflictError as VersionConflictError,
  OrderVersionConflictError as OptimisticLockError,
  ProductUnavailableError as InventoryUnavailableError,
  OrderStorageError as PersistenceUnavailableError,
};