import {
  InsufficientStockError,
  InvalidProductError,
  ProductUnavailableError,
} from './order-errors';

export interface ProductSnapshot {
  productId: string;
  name: string;
  unitPrice: number;
  availableStock: number;
  active: boolean;
  currency: string;
}

export interface ProductInput {
  productId?: string;
  id?: string;
  sku?: string;
  name?: string;
  unitPrice?: number;
  price?: number;
  availableStock?: number;
  stock?: number;
  stockQuantity?: number;
  active?: boolean;
  isActive?: boolean;
  currency?: string;
}

function normalizeIdentifier(value: string | undefined, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidProductError(`${field} is required.`);
  }

  const normalized = value.trim();
  if (normalized.length > 128) {
    throw new InvalidProductError(`${field} cannot exceed 128 characters.`);
  }
  return normalized;
}

function normalizeName(value: string | undefined, fallback: string): string {
  const normalized = (value ?? fallback).trim();
  if (normalized.length === 0 || normalized.length > 200) {
    throw new InvalidProductError('Product name must contain between 1 and 200 characters.');
  }
  return normalized;
}

function normalizePrice(value: number): number {
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000_000) {
    throw new InvalidProductError('Product unit price must be a finite non-negative amount.');
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeStock(value: number): number {
  if (!Number.isInteger(value) || value < 0 || value > 1_000_000_000) {
    throw new InvalidProductError('Product stock must be a non-negative integer.');
  }
  return value;
}

function normalizeQuantity(value: number): number {
  if (!Number.isInteger(value) || value <= 0 || value > 1_000_000) {
    throw new InvalidProductError('Quantity must be a positive integer no greater than 1000000.');
  }
  return value;
}

function normalizeCurrency(value: string): string {
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidProductError('Product currency must be a three-letter ISO code.');
  }
  return normalized;
}

/**
 * Producto del catálogo e inventario. El agregado de pedidos solo necesita
 * su identificador, precio y disponibilidad; las mutaciones de stock devuelven
 * una nueva instancia para mantener el modelo predecible.
 */
export class Product {
  private readonly _productId: string;
  private readonly _name: string;
  private readonly _unitPrice: number;
  private readonly _availableStock: number;
  private readonly _active: boolean;
  private readonly _currency: string;

  private constructor(snapshot: ProductSnapshot) {
    this._productId = snapshot.productId;
    this._name = snapshot.name;
    this._unitPrice = snapshot.unitPrice;
    this._availableStock = snapshot.availableStock;
    this._active = snapshot.active;
    this._currency = snapshot.currency;
  }

  static create(input: ProductInput): Product {
    const productId = normalizeIdentifier(
      input.productId ?? input.id ?? input.sku,
      'productId',
    );
    const snapshot: ProductSnapshot = {
      productId,
      name: normalizeName(input.name, productId),
      unitPrice: normalizePrice(input.unitPrice ?? input.price ?? 0),
      availableStock: normalizeStock(
        input.availableStock ?? input.stock ?? input.stockQuantity ?? 0,
      ),
      active: input.active ?? input.isActive ?? true,
      currency: normalizeCurrency(input.currency ?? 'USD'),
    };

    return new Product(snapshot);
  }

  static reconstitute(input: ProductInput): Product {
    return Product.create(input);
  }

  static fromPersistence(input: ProductInput): Product {
    return Product.create(input);
  }

  static from(input: ProductInput): Product {
    return Product.create(input);
  }

  get productId(): string {
    return this._productId;
  }

  get id(): string {
    return this._productId;
  }

  get sku(): string {
    return this._productId;
  }

  get name(): string {
    return this._name;
  }

  get unitPrice(): number {
    return this._unitPrice;
  }

  get price(): number {
    return this._unitPrice;
  }

  get availableStock(): number {
    return this._availableStock;
  }

  get stock(): number {
    return this._availableStock;
  }

  get stockQuantity(): number {
    return this._availableStock;
  }

  get quantityAvailable(): number {
    return this._availableStock;
  }

  get active(): boolean {
    return this._active;
  }

  get isActive(): boolean {
    return this._active;
  }

  get currency(): string {
    return this._currency;
  }

  hasStock(quantity: number): boolean {
    return (
      Number.isInteger(quantity) &&
      quantity > 0 &&
      this._active &&
      this._availableStock >= quantity
    );
  }

  canFulfill(quantity: number): boolean {
    return this.hasStock(quantity);
  }

  assertAvailable(quantity: number): void {
    const requested = normalizeQuantity(quantity);
    if (!this._active) {
      throw new ProductUnavailableError(this._productId);
    }
    if (this._availableStock < requested) {
      throw new InsufficientStockError(
        this._productId,
        requested,
        this._availableStock,
      );
    }
  }

  reserve(quantity: number): Product {
    this.assertAvailable(quantity);
    return new Product({
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: this._availableStock - quantity,
      active: this._active,
      currency: this._currency,
    });
  }

  release(quantity: number): Product {
    const released = normalizeQuantity(quantity);
    return new Product({
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: normalizeStock(this._availableStock + released),
      active: this._active,
      currency: this._currency,
    });
  }

  withAvailableStock(availableStock: number): Product {
    return new Product({
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: normalizeStock(availableStock),
      active: this._active,
      currency: this._currency,
    });
  }

  toPrimitives(): ProductSnapshot {
    return {
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: this._availableStock,
      active: this._active,
      currency: this._currency,
    };
  }

  toSnapshot(): ProductSnapshot {
    return this.toPrimitives();
  }

  toJSON(): ProductSnapshot {
    return this.toPrimitives();
  }
}

export default Product;