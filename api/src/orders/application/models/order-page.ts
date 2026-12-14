import { Order } from '../../domain/order';

/**
 * Proyección de una página de pedidos. El cursor es opaco para las capas
 * externas: la aplicación nunca expone la clave interna de DynamoDB.
 */
export interface OrderPageSnapshot {
  items: readonly Order[];
  nextCursor: string | null;
}

export class OrderPage {
  public readonly items: readonly Order[];
  public readonly nextCursor: string | null;

  constructor(
    itemsOrSnapshot: readonly Order[] | OrderPageSnapshot = [],
    nextCursor: string | null = null,
  ) {
    if (Array.isArray(itemsOrSnapshot)) {
      this.items = [...itemsOrSnapshot];
      this.nextCursor = OrderPage.normalizeCursor(nextCursor);
      return;
    }

    const snapshot = itemsOrSnapshot as OrderPageSnapshot;
    this.items = Array.isArray(snapshot.items) ? [...snapshot.items] : [];
    this.nextCursor = OrderPage.normalizeCursor(snapshot.nextCursor);
  }

  static empty(): OrderPage {
    return new OrderPage([], null);
  }

  static from(
    items: readonly Order[],
    nextCursor: string | null = null,
  ): OrderPage {
    return new OrderPage(items, nextCursor);
  }

  static fromSnapshot(snapshot: OrderPageSnapshot): OrderPage {
    return new OrderPage(snapshot);
  }

  private static normalizeCursor(cursor: string | null | undefined): string | null {
    if (typeof cursor !== 'string' || cursor.trim().length === 0) {
      return null;
    }

    return cursor;
  }

  get orders(): readonly Order[] {
    return this.items;
  }

  get size(): number {
    return this.items.length;
  }

  get hasNextPage(): boolean {
    return this.nextCursor !== null;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  toPrimitives(): { items: readonly Order[]; nextCursor: string | null } {
    return { items: this.items, nextCursor: this.nextCursor };
  }
}

export type OrderPageResult = OrderPage;