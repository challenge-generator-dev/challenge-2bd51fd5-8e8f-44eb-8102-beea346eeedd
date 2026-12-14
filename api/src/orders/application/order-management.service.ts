import { Logger } from '../../shared/logger';
import {
  InsufficientStockError,
  InvalidOrderError,
  OrderDomainError,
  OrderNotFoundError,
  OrderStorageError,
  OrderVersionConflictError,
  ProductNotFoundError,
  ProductUnavailableError,
} from '../domain/order-errors';
import {
  OrderItemInput,
  OrderItemView,
  OrderProduct,
  OrderSnapshot,
} from '../domain/order';
import { Order } from '../domain/order';
import { Product } from '../domain/product';
import { UpdateOrderCommand } from './commands/update-order.command';
import { OrderPage } from './models/order-page';
import { OrderMaintenancePort } from './ports/order-maintenance.port';
import { OrderQueryPort } from './ports/order-store.port';
import { OrderStorePort } from './ports/order-store.port';
import { ProductCatalogPort } from './ports/product-catalog.port';

export interface OrderListQuery {
  readonly limit?: number;
  readonly cursor?: string;
}

/**
 * Casos de uso de consulta y mantenimiento. Las lecturas se delegan en el
 * puerto de almacenamiento y las escrituras vuelven a validar catalogo, stock y
 * version esperada antes de tocar la tabla.
 */
export class OrderManagementService implements OrderMaintenancePort, OrderQueryPort {
  constructor(
    private readonly orderStore: OrderStorePort,
    private readonly productCatalog: ProductCatalogPort,
    private readonly logger?: Logger,
  ) {}

  async listOrders(query?: OrderListQuery): Promise<OrderPage>;
  async listOrders(limit?: number, cursor?: string): Promise<OrderPage>;
  async listOrders(
    queryOrLimit: OrderListQuery | number = {},
    cursor?: string,
  ): Promise<OrderPage> {
    const normalized = this.normalizeListQuery(queryOrLimit, cursor);

    return this.run('list', 'orders', async () => {
      const page = await this.orderStore.list(normalized.limit, normalized.cursor);

      this.logger?.debug('Orders page retrieved.', {
        limit: normalized.limit ?? null,
        cursor: normalized.cursor ?? null,
        itemCount: page.items.length,
        hasNextPage: page.nextCursor !== null,
      });

      return page;
    });
  }

  list(cursor?: string): Promise<OrderPage>;
  list(limit?: number, cursor?: string): Promise<OrderPage>;
  list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  async list(
    cursorOrLimit?: string | number,
    limitOrCursor?: string | number,
  ): Promise<OrderPage> {
    if (typeof cursorOrLimit === 'string') {
      return this.listOrders({
        cursor: cursorOrLimit,
        limit: typeof limitOrCursor === 'number' ? limitOrCursor : undefined,
      });
    }

    return this.listOrders({
      limit: typeof cursorOrLimit === 'number' ? cursorOrLimit : undefined,
      cursor: typeof limitOrCursor === 'string' ? limitOrCursor : undefined,
    });
  }

  async findById(orderId: string): Promise<Order | null> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    return this.run('findById', normalizedOrderId, async () => {
      return this.orderStore.findById(normalizedOrderId);
    });
  }

  async getOrder(orderId: string): Promise<Order> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    return this.run('get', normalizedOrderId, async () => {
      const order = await this.orderStore.findById(normalizedOrderId);

      if (order === null) {
        throw new OrderNotFoundError(normalizedOrderId);
      }

      return order;
    });
  }

  async getOrderById(orderId: string): Promise<Order> {
    return this.getOrder(orderId);
  }

  async updateOrder(command: UpdateOrderCommand): Promise<Order> {
    const orderId = this.normalizeOrderId(command.orderId);

    return this.run('update', orderId, async () => {
      if (command.items.length === 0) {
        throw new InvalidOrderError('The order must contain at least one item.', [
          'items must contain one or more order lines',
        ]);
      }

      const existing = await this.orderStore.findById(orderId);

      if (existing === null) {
        throw new OrderNotFoundError(orderId);
      }

      const currentSnapshot = existing.toPrimitives();

      if (currentSnapshot.version !== command.expectedVersion) {
        throw new OrderVersionConflictError(
          orderId,
          command.expectedVersion,
          currentSnapshot.version,
        );
      }

      const products = await this.resolveProducts(
        command.items,
        currentSnapshot.currency,
      );

      const updatedOrder = this.buildUpdatedOrder(
        currentSnapshot,
        command,
        products,
      );

      await this.orderStore.update(updatedOrder, command.expectedVersion);

      const updatedSnapshot = updatedOrder.toPrimitives();
      this.logger?.info('Order updated.', {
        orderId: updatedSnapshot.orderId,
        previousVersion: command.expectedVersion,
        version: updatedSnapshot.version,
        status: updatedSnapshot.status,
        total: updatedSnapshot.total,
      });

      return updatedOrder;
    });
  }

  async update(command: UpdateOrderCommand): Promise<Order> {
    return this.updateOrder(command);
  }

  async deleteOrder(orderId: string, expectedVersion: number): Promise<void> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
      throw new InvalidOrderError('expectedVersion must be a positive integer.', [
        `expectedVersion=${expectedVersion}`,
      ]);
    }

    return this.run('delete', normalizedOrderId, async () => {
      const existing = await this.orderStore.findById(normalizedOrderId);

      if (existing === null) {
        throw new OrderNotFoundError(normalizedOrderId);
      }

      const snapshot = existing.toPrimitives();

      if (snapshot.version !== expectedVersion) {
        throw new OrderVersionConflictError(
          normalizedOrderId,
          expectedVersion,
          snapshot.version,
        );
      }

      await this.orderStore.remove(normalizedOrderId, expectedVersion);

      this.logger?.info('Order deleted.', {
        orderId: normalizedOrderId,
        version: expectedVersion,
      });
    });
  }

  async remove(orderId: string, expectedVersion: number): Promise<void> {
    return this.deleteOrder(orderId, expectedVersion);
  }

  private buildUpdatedOrder(
    current: OrderSnapshot,
    command: UpdateOrderCommand,
    products: ReadonlyMap<string, Product>,
  ): Order {
    const items: OrderItemView[] = command.items.map((line) => {
      const product = products.get(line.productId);

      if (product === undefined) {
        throw new InvalidOrderError(
          `Product ${line.productId} could not be resolved for the order.`,
          [`productId=${line.productId}`],
        );
      }

      const unitPrice = product.unitPrice;

      return {
        productId: product.productId,
        quantity: line.quantity,
        unitPrice,
        lineTotal: this.roundMoney(unitPrice * line.quantity),
      };
    });

    const total = this.roundMoney(
      items.reduce((accumulator, item) => accumulator + item.lineTotal, 0),
    );

    return Order.reconstitute({
      orderId: current.orderId,
      customerId: command.customerId,
      items,
      total,
      currency: current.currency,
      status: command.status,
      version: command.expectedVersion + 1,
      createdAt: current.createdAt,
      updatedAt: new Date().toISOString(),
    });
  }

  private async resolveProducts(
    lines: readonly OrderItemInput[],
    currency: string,
  ): Promise<Map<string, Product>> {
    const resolved = new Map<string, Product>();

    for (const line of lines) {
      if (resolved.has(line.productId)) {
        const cached = resolved.get(line.productId);
        if (cached !== undefined) {
          this.assertProductCanBeOrdered(cached, line.quantity, currency);
        }
        continue;
      }

      const product = await this.productCatalog.findById(line.productId);

      if (product === null) {
        throw new ProductNotFoundError(line.productId);
      }

      this.assertProductCanBeOrdered(product, line.quantity, currency);
      resolved.set(product.productId, product);
    }

    return resolved;
  }

  private assertProductCanBeOrdered(
    product: Product,
    requestedQuantity: number,
    currency: string,
  ): void {
    if (!product.active) {
      throw new ProductUnavailableError(product.productId);
    }

    if (product.currency !== currency) {
      throw new InvalidOrderError(
        `Product ${product.productId} is priced in ${product.currency} and cannot be added to an order in ${currency}.`,
        [
          `productId=${product.productId}`,
          `productCurrency=${product.currency}`,
          `orderCurrency=${currency}`,
        ],
      );
    }

    if (!product.hasStock(requestedQuantity)) {
      throw new InsufficientStockError(
        product.productId,
        requestedQuantity,
        product.availableStock,
      );
    }
  }

  private normalizeOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidOrderError('The orderId is required.', ['orderId is required']);
    }

    return orderId.trim();
  }

  private normalizeListQuery(
    queryOrLimit: OrderListQuery | number,
    cursor?: string,
  ): Required<Pick<OrderListQuery, 'limit' | 'cursor'>> {
    if (typeof queryOrLimit === 'number') {
      return {
        limit: Number.isFinite(queryOrLimit) ? queryOrLimit : undefined,
        cursor: this.normalizeCursor(cursor),
      };
    }

    const requestedLimit = queryOrLimit.limit;

    return {
      limit:
        typeof requestedLimit === 'number' && Number.isFinite(requestedLimit)
          ? requestedLimit
          : undefined,
      cursor: this.normalizeCursor(queryOrLimit.cursor ?? cursor),
    };
  }

  private normalizeCursor(cursor: string | undefined): string | undefined {
    if (typeof cursor !== 'string') {
      return undefined;
    }

    const normalized = cursor.trim();
    return normalized.length > 0 ? normalized : undefined;
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private async run<T>(
    operation: string,
    orderId: string,
    action: () => Promise<T>,
  ): Promise<T> {
    try {
      return await action();
    } catch (error) {
      if (error instanceof OrderDomainError) {
        this.logger?.warn('Order operation rejected.', {
          operation,
          orderId,
          code: error.code,
          message: error.message,
        });
        throw error;
      }

      this.logger?.error('Unexpected failure during order management.', error, {
        operation,
        orderId,
      });
      throw new OrderStorageError('Order storage is temporarily unavailable.', error);
    }
  }
}