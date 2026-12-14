// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { GetCommand } from '@aws-sdk/lib-dynamodb';

import { Product } from '../../domain/product';
import type { ProductInput } from '../../domain/product';
import {
  InvalidProductError,
  OrderDomainError,
  OrderStorageError,
  ProductNotFoundError,
} from '../../domain/order-errors';
import type { ProductCatalogPort } from '../../application/ports/product-catalog.port';
import type { DynamoDocumentClient } from '../../infrastructure/aws/dynamo-document-client';
import type { OrdersAwsConfig } from '../../infrastructure/aws/orders-aws.config';
import { Logger } from '../../../shared/logger';

const DEFAULT_PRODUCTS_TABLE_NAME = 'products';

export interface ProductCatalogClient {
  send(command: any): Promise<any>;
}

export interface ProductCatalogLogger {
  debug?(message: string, context?: Record<string, unknown>): void;
  info?(message: string, context?: Record<string, unknown>): void;
  warn?(message: string, context?: Record<string, unknown>): void;
  error?(message: string, error?: unknown, context?: Record<string, unknown>): void;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  throw new Error('TODO(reto): asRecord');
}

function readFirstString(
  containers: Array<Record<string, unknown> | undefined>,
  keys: readonly string[],
): string | undefined {
  throw new Error('TODO(reto): readFirstString');
}

function resolveProductsTableName(config: OrdersAwsConfig): string {
  throw new Error('TODO(reto): resolveProductsTableName');
}

/**
 * Adaptador de salida que consulta el catálogo de productos en DynamoDB.
 * El dominio recibe instancias de Product y nunca conoce la forma del item
 * ni el SDK de AWS; cualquier fallo de infraestructura se traduce a
 * OrderStorageError para que la capa HTTP pueda responder 503 sin filtrar
 * detalles internos.
 */
export class DynamoProductCatalog {
  private readonly client: ProductCatalogClient;
  private readonly tableName: string;
  private readonly logger?: ProductCatalogLogger;

  constructor(
    client: DynamoDocumentClient | ProductCatalogClient,
    config: OrdersAwsConfig,
    logger?: Logger | ProductCatalogLogger,
  ) {
    this.client = client;
    this.tableName = resolveProductsTableName(config);
    this.logger = logger;
  }

  async findById(productId: string): Promise<Product | null> {
    throw new Error('TODO(reto): findById');
  }

  async getById(productId: string): Promise<Product | null> {
    throw new Error('TODO(reto): getById');
  }

  async findProduct(productId: string): Promise<Product | null> {
    throw new Error('TODO(reto): findProduct');
  }

  async exists(productId: string): Promise<boolean> {
    throw new Error('TODO(reto): exists');
  }

  async requireById(productId: string): Promise<Product> {
    throw new Error('TODO(reto): requireById');
  }

  async findMany(productIds: readonly string[]): Promise<Product[]> {
    throw new Error('TODO(reto): findMany');
  }

  async findProducts(productIds: readonly string[]): Promise<Product[]> {
    throw new Error('TODO(reto): findProducts');
  }

  async getProducts(productIds: readonly string[]): Promise<Product[]> {
    throw new Error('TODO(reto): getProducts');
  }

  async assertAvailable(productId: string, quantity: number): Promise<Product> {
    throw new Error('TODO(reto): assertAvailable');
  }

  async ensureAvailable(productId: string, quantity: number): Promise<Product> {
    throw new Error('TODO(reto): ensureAvailable');
  }

  async checkAvailability(productId: string, quantity: number): Promise<Product> {
    throw new Error('TODO(reto): checkAvailability');
  }

  async getStock(productId: string): Promise<number> {
    throw new Error('TODO(reto): getStock');
  }

  private normalizeProductId(productId: string): string {
    throw new Error('TODO(reto): normalizeProductId');
  }

  private logError(message: string, error: unknown, context: Record<string, unknown>): void {
    throw new Error('TODO(reto): logError');
  }
}

export type DynamoProductCatalogPort = ProductCatalogPort;