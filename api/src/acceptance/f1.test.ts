import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it, vi } from 'vitest';

import { Order } from '../orders/domain/order';
import { DuplicateOrderError, OrderStorageError } from '../orders/domain/order-errors';
import type { OrdersAwsConfig } from '../orders/infrastructure/aws/orders-aws.config';
import {
  DynamoOrderCreator,
  OrderStorageUnavailableError,
} from '../orders/adapters/outbound/dynamo-order-creator';

const config = {
  region: 'us-east-1',
  ordersTableName: 'orders-test',
  productsTableName: 'products-test',
} as unknown as OrdersAwsConfig;

function buildOrder(orderId = 'order-1'): Order {
  const factory = Order as unknown as {
    create?: (input: Record<string, unknown>) => Order;
    reconstitute?: (input: Record<string, unknown>) => Order;
    fromPersistence?: (input: Record<string, unknown>) => Order;
    from?: (input: Record<string, unknown>) => Order;
  };
  const item = {
    productId: 'product-1',
    quantity: 2,
    unitPrice: 25,
    lineTotal: 50,
  };
  const timestamps = {
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };

  if (typeof factory.create === 'function') {
    try {
      return factory.create({
        orderId,
        customerId: 'customer-1',
        items: [{ productId: item.productId, quantity: item.quantity, unitPrice: item.unitPrice }],
        products: [{ productId: item.productId, unitPrice: item.unitPrice }],
        currency: 'USD',
        ...timestamps,
      });
    } catch {
      // Se intenta reconstituir la orden si el factory exige otra forma de entrada.
    }
  }

  const snapshot = {
    orderId,
    customerId: 'customer-1',
    items: [item],
    total: 50,
    currency: 'USD',
    status: 'PENDING',
    version: 1,
    ...timestamps,
  };

  for (const method of [factory.reconstitute, factory.fromPersistence, factory.from]) {
    if (typeof method === 'function') {
      try {
        return method.call(Order, snapshot);
      } catch {
        // Se prueba el siguiente factory disponible.
      }
    }
  }

  throw new Error('No fue posible construir una orden para la prueba.');
}

function createClient(handler: (command: any) => Promise<any>) {
  const send = vi.fn(handler);
  return { client: { send }, send };
}

function conditionalFailure(): Error {
  const error = new Error('The conditional request failed.');
  error.name = 'ConditionalCheckFailedException';
  return error;
}

async function capture(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Se esperaba que la operación fallara.');
}

describe('DynamoOrderCreator', () => {
  it('create_aplica_escritura_condicional', async () => {
    const { client, send } = createClient(async () => ({}));
    const creator = new DynamoOrderCreator(client as any, config);

    await creator.create(buildOrder());

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(PutCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Item.orderId).toBe('order-1');
    expect(command.input.Item.customerId).toBe('customer-1');
    expect(command.input.ConditionExpression).toBe('attribute_not_exists(orderId)');
  });

  it('exists_devuelve_false_cuando_no_hay_item', async () => {
    const { client, send } = createClient(async () => ({}));
    const creator = new DynamoOrderCreator(client as any, config);

    const exists = await creator.exists('order-404');

    expect(exists).toBe(false);
    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(GetCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Key).toEqual({ orderId: 'order-404' });
  });

  it('exists_devuelve_true_cuando_el_item_existe', async () => {
    const { client } = createClient(async () => ({ Item: { orderId: 'order-1' } }));
    const creator = new DynamoOrderCreator(client as any, config);

    await expect(creator.exists('order-1')).resolves.toBe(true);
  });

  it('create_traduce_condicion_fallida_a_duplicado', async () => {
    const { client, send } = createClient(async () => {
      throw conditionalFailure();
    });
    const creator = new DynamoOrderCreator(client as any, config);

    const error = await capture(creator.create(buildOrder()));

    expect(error).toBeInstanceOf(DuplicateOrderError);
    expect((error as DuplicateOrderError).orderId).toBe('order-1');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('create_traduce_fallo_del_cliente_a_indisponibilidad', async () => {
    const failure = new Error('socket hang up');
    (failure as NodeJS.ErrnoException).code = 'ECONNRESET';
    const { client } = createClient(async () => {
      throw failure;
    });
    const creator = new DynamoOrderCreator(client as any, config);

    const error = await capture(creator.create(buildOrder()));

    expect(error).toBeInstanceOf(OrderStorageUnavailableError);
    expect(error).toBeInstanceOf(OrderStorageError);
    expect((error as OrderStorageError).cause).toBe(failure);
  });
});