import { DeleteCommand, GetCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it, vi } from 'vitest';

import { Order } from '../orders/domain/order';
import { OrderStorageError, OrderVersionConflictError } from '../orders/domain/order-errors';
import type { OrdersAwsConfig } from '../orders/infrastructure/aws/orders-aws.config';
import { toOrderRecord } from '../orders/adapters/outbound/order-record';
import {
  DynamoOrderStore,
  OrderStorageUnavailableError,
} from '../orders/adapters/outbound/dynamo-order-store';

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

function snapshotOf(order: Order): Record<string, any> {
  const candidate = order as unknown as {
    toSnapshot?: () => Record<string, any>;
    toPrimitives?: () => Record<string, any>;
    toJSON?: () => Record<string, any>;
  };

  if (typeof candidate.toSnapshot === 'function') {
    return candidate.toSnapshot();
  }
  if (typeof candidate.toPrimitives === 'function') {
    return candidate.toPrimitives();
  }
  if (typeof candidate.toJSON === 'function') {
    return candidate.toJSON();
  }

  return order as unknown as Record<string, any>;
}

function createClient(handler: (command: any) => Promise<any>) {
  const send = vi.fn(handler);
  return { client: { send }, send };
}

function encodeCursor(key: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function decodeCursor(cursor: string): Record<string, unknown> {
  const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
  return JSON.parse(decoded) as Record<string, unknown>;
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

describe('DynamoOrderStore', () => {
  it('list_consulta_paginas_y_mapea_items', async () => {
    const record = toOrderRecord(buildOrder());
    const lastEvaluatedKey = { orderId: 'order-1' };
    const { client, send } = createClient(async () => ({
      Items: [record],
      LastEvaluatedKey: lastEvaluatedKey,
    }));
    const store = new DynamoOrderStore(client as any, config);

    const page = await store.list(encodeCursor({ orderId: 'order-0' }));

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(ScanCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Limit).toBeGreaterThan(0);
    expect(command.input.ExclusiveStartKey).toEqual({ orderId: 'order-0' });

    const pageItems = (page as unknown as { items: Order[] }).items;
    expect(pageItems).toHaveLength(1);
    expect(snapshotOf(pageItems[0]).orderId).toBe('order-1');

    const nextCursor = (page as unknown as { nextCursor: string | null }).nextCursor;
    expect(typeof nextCursor).toBe('string');
    expect(decodeCursor(nextCursor as string)).toEqual(lastEvaluatedKey);
  });

  it('findById_devuelve_null_cuando_no_existe', async () => {
    const { client, send } = createClient(async () => ({}));
    const store = new DynamoOrderStore(client as any, config);

    const order = await store.findById('order-404');

    expect(order).toBeNull();
    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(GetCommand);
    expect(command.input.Key).toEqual({ orderId: 'order-404' });
  });

  it('findById_mapea_el_item_encontrado', async () => {
    const record = toOrderRecord(buildOrder());
    const { client } = createClient(async () => ({ Item: record }));
    const store = new DynamoOrderStore(client as any, config);

    const order = await store.findById('order-1');

    expect(order).not.toBeNull();
    expect(snapshotOf(order as Order).orderId).toBe('order-1');
  });

  it('update_aplica_condicion_de_version', async () => {
    const { client, send } = createClient(async () => ({}));
    const store = new DynamoOrderStore(client as any, config);

    await store.update(buildOrder(), 3);

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(UpdateCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Key).toEqual({ orderId: 'order-1' });
    expect(command.input.ConditionExpression).toContain('attribute_exists(orderId)');
    expect(command.input.ConditionExpression).toContain('version');
    expect(command.input.ExpressionAttributeValues[':expectedVersion']).toBe(3);
    expect(command.input.ExpressionAttributeValues[':version']).toBe(4);
    expect(command.input.ExpressionAttributeValues[':customerId']).toBe('customer-1');
    expect(command.input.ExpressionAttributeValues[':status']).toBeDefined();
  });

  it('delete_aplica_existencia_y_version', async () => {
    const { client, send } = createClient(async () => ({}));
    const store = new DynamoOrderStore(client as any, config);

    await store.remove('order-1', 3);

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(DeleteCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Key).toEqual({ orderId: 'order-1' });
    expect(command.input.ConditionExpression).toContain('attribute_exists(orderId)');
    expect(command.input.ConditionExpression).toContain('version');
    expect(command.input.ExpressionAttributeValues[':expectedVersion']).toBe(3);
  });

  it('condicion_fallida_se_traduce_a_conflicto', async () => {
    const { client } = createClient(async () => {
      throw conditionalFailure();
    });
    const store = new DynamoOrderStore(client as any, config);

    const updateError = await capture(store.update(buildOrder(), 3));
    const removeError = await capture(store.remove('order-1', 3));

    for (const error of [updateError, removeError]) {
      expect(error).toBeInstanceOf(OrderVersionConflictError);
      expect((error as OrderVersionConflictError).orderId).toBe('order-1');
      expect((error as OrderVersionConflictError).expectedVersion).toBe(3);
    }
  });

  it('fallo_del_cliente_se_traduce_a_indisponibilidad', async () => {
    const failure = new Error('connection reset');
    (failure as NodeJS.ErrnoException).code = 'ECONNRESET';
    const { client } = createClient(async () => {
      throw failure;
    });
    const store = new DynamoOrderStore(client as any, config);
    const order = buildOrder();

    const errors = [
      await capture(store.list()),
      await capture(store.findById('order-1')),
      await capture(store.update(order, 1)),
      await capture(store.remove('order-1', 1)),
    ];

    for (const error of errors) {
      expect(error).toBeInstanceOf(OrderStorageUnavailableError);
      expect(error).toBeInstanceOf(OrderStorageError);
      expect((error as OrderStorageError).cause).toBe(failure);
    }
  });
});