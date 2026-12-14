import { z } from 'zod';

import type { OrderSnapshot } from '../../domain/order';
import { OrderManagementHttpAdapter } from './order-management.http-adapter';
import { RegisterOrderHttpAdapter } from './register-order.http-adapter';

/**
 * Contratos de la frontera HTTP de órdenes.
 * Estos tipos describen lo que el navegador puede enviar y recibir; no
 * exponen items de DynamoDB, claves de infraestructura ni errores del SDK.
 */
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

export interface RegisterOrderRequest {
  orderId: string;
  customerId: string;
  items: OrderItemInput[];
  currency?: string;
}

export interface UpdateOrderRequest {
  customerId: string;
  items: OrderItemInput[];
  status: string;
  expectedVersion: number;
}

export interface DeleteOrderRequest {
  expectedVersion: number;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  items: OrderItemView[];
  total: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor: string | null;
}

export interface ErrorBody {
  code: string;
  message: string;
  details?: string[];
}

export interface ListOrdersQuery {
  limit?: number;
  cursor?: string;
}

export interface OrderIdParams {
  orderId: string;
}

export { OrderManagementHttpAdapter, RegisterOrderHttpAdapter };

const identifierSchema = z.string().trim().min(1).max(128);

export const orderItemInputSchema = z.object({
  productId: identifierSchema,
  quantity: z.number().int().positive().max(1_000_000),
});

export const orderItemViewSchema = z.object({
  productId: identifierSchema,
  quantity: z.number().int().positive(),
  unitPrice: z.number().finite().nonnegative(),
  lineTotal: z.number().finite().nonnegative(),
});

export const registerOrderRequestSchema = z.object({
  orderId: identifierSchema,
  customerId: identifierSchema,
  items: z.array(orderItemInputSchema).min(1).max(500),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/)
    .optional(),
});

export const updateOrderRequestSchema = z.object({
  customerId: identifierSchema,
  items: z.array(orderItemInputSchema).min(1).max(500),
  status: z.string().trim().min(1).max(32),
  expectedVersion: z.number().int().positive(),
});

export const deleteOrderRequestSchema = z.object({
  expectedVersion: z.number().int().positive(),
});

export const listOrdersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().trim().min(1).optional(),
});

export const orderIdParamsSchema = z.object({
  orderId: identifierSchema,
});

export const orderResponseSchema = z.object({
  orderId: z.string(),
  customerId: z.string(),
  items: z.array(orderItemViewSchema),
  total: z.number().finite().nonnegative(),
  currency: z.string(),
  status: z.string(),
  version: z.number().int().positive(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const orderPageResponseSchema = z.object({
  items: z.array(orderResponseSchema),
  nextCursor: z.string().nullable(),
});

export const errorBodySchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.array(z.string()).optional(),
});

export type RegisterOrderRequestInput = z.input<typeof registerOrderRequestSchema>;
export type UpdateOrderRequestInput = z.input<typeof updateOrderRequestSchema>;
export type DeleteOrderRequestInput = z.input<typeof deleteOrderRequestSchema>;
export type ListOrdersQueryInput = z.input<typeof listOrdersQuerySchema>;

function toOrderItemView(item: OrderItemView): OrderItemView {
  return {
    productId: item.productId,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.lineTotal,
  };
}

/** Convierte una orden del dominio en la representación pública estable. */
export function toOrderResponse(order: OrderSnapshot): OrderResponse {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    items: order.items.map((item) => toOrderItemView(item)),
    total: order.total,
    currency: order.currency,
    status: order.status,
    version: order.version,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export interface OrderPageSource {
  readonly items?: readonly OrderSnapshot[];
  readonly orders?: readonly OrderSnapshot[];
  readonly nextCursor?: string | null;
}

/** Normaliza una página de aplicación sin exponer LastEvaluatedKey. */
export function toOrderPageResponse(page: OrderPageSource): OrderPageResponse {
  const source = page.items ?? page.orders ?? [];

  return {
    items: source.map((order) => toOrderResponse(order)),
    nextCursor: page.nextCursor ?? null,
  };
}

export const registerOrderSchema = registerOrderRequestSchema;
export const updateOrderSchema = updateOrderRequestSchema;
export const deleteOrderSchema = deleteOrderRequestSchema;
export const listOrdersSchema = listOrdersQuerySchema;