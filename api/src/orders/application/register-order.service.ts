import { Logger } from '../../shared/logger';
import {
  DuplicateOrderError,
  InsufficientStockError,
  InvalidOrderError,
  OrderDomainError,
  OrderStorageError,
  ProductNotFoundError,
  ProductUnavailableError,
} from '../domain/order-errors';
import { Order, OrderProduct } from '../domain/order';
import { Product } from '../domain/product';
import { RegisterOrderCommand, RegisterOrderLine } from './commands/register-order.command';
import { OrderCreatorPort } from './ports/order-creator.port';
import { ProductCatalogPort } from './ports/product-catalog.port';
import { RegisterOrderPort, RegisterOrderResult } from './ports/register-order.port';

/**
 * Caso de uso de registro de ordenes. La regla de negocio vive aqui: primero se
 * comprueba la duplicidad, despues se resuelven los productos contra el catalogo
 * y finalmente se delega la persistencia en el puerto de salida.
 */
export class RegisterOrderService implements RegisterOrderPort {
  constructor(
    private readonly orderCreator: OrderCreatorPort,
    private readonly productCatalog: ProductCatalogPort,
    private readonly logger?: Logger,
  ) {}

  async execute(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.run('register', command.orderId, async () => {
      const lines = command.items ?? [];

      if (lines.length === 0) {
        throw new InvalidOrderError('The order must contain at least one item.', [
          'items must contain one or more order lines',
        ]);
      }

      const alreadyExists = await this.orderCreator.exists(command.orderId);
      if (alreadyExists) {
        throw new DuplicateOrderError(command.orderId);
      }

      const products = await this.resolveProducts(lines, command.currency);

      const order = Order.create({
        orderId: command.orderId,
        customerId: command.customerId,
        items: lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
        })),
        products,
        currency: command.currency,
      });

      await this.orderCreator.create(order);

      const snapshot = order.toPrimitives();
      this.logger?.info('Order registered.', {
        orderId: snapshot.orderId,
        customerId: snapshot.customerId,
        itemCount: snapshot.items.length,
        total: snapshot.total,
        currency: snapshot.currency,
      });

      return order;
    });
  }

  async register(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.execute(command);
  }

  async registerOrder(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.execute(command);
  }

  async handle(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.execute(command);
  }

  /**
   * Resuelve cada linea contra el catalogo. Se cachean los productos repetidos
   * para no castigar la tabla de inventario con lecturas redundantes, pero cada
   * linea se valida con su propia cantidad solicitada.
   */
  private async resolveProducts(
    lines: readonly RegisterOrderLine[],
    currency: string,
  ): Promise<OrderProduct[]> {
    const resolved: OrderProduct[] = [];
    const cache = new Map<string, Product>();

    for (const line of lines) {
      let product = cache.get(line.productId);

      if (product === undefined) {
        const found = await this.productCatalog.findById(line.productId);

        if (found === null) {
          throw new ProductNotFoundError(line.productId);
        }

        product = found;
        cache.set(line.productId, product);
      }

      this.assertProductCanBeOrdered(product, line.quantity, currency);

      resolved.push({
        productId: product.productId,
        unitPrice: product.unitPrice,
      });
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

  private async run<T>(
    operation: string,
    orderId: string,
    action: () => Promise<T>,
  ): Promise<T> {
    try {
      return await action();
    } catch (error) {
      if (error instanceof OrderDomainError) {
        this.logger?.warn('Order registration rejected.', {
          operation,
          orderId,
          code: error.code,
          message: error.message,
        });
        throw error;
      }

      this.logger?.error('Unexpected failure while registering an order.', error, {
        operation,
        orderId,
      });
      throw new OrderStorageError('Order storage is temporarily unavailable.', error);
    }
  }
}