/**
 * Contrato de infraestructura requerido por el modulo de pedidos.
 *
 * Este archivo pertenece al dominio: no importa Express, Zod ni el AWS SDK.
 * Describe en terminos del modulo que tablas necesita, con que claves y que
 * atributos deben tener los items, y define los tipos con los que se
 * representa el estado observado de esa infraestructura y el resultado de
 * validarla. Asi, la validacion del despliegue (fase 3) se puede probar con
 * un inspector en memoria, sin credenciales ni red.
 */

export const ORDERS_TABLE_LOGICAL_NAME = 'orders' as const;
export const PRODUCTS_TABLE_LOGICAL_NAME = 'products' as const;

export const ORDER_ID_ATTRIBUTE = 'orderId' as const;
export const PRODUCT_ID_ATTRIBUTE = 'productId' as const;
export const ORDER_VERSION_ATTRIBUTE = 'version' as const;

/** Atributos que el modulo espera en cada item de la tabla de ordenes. */
export const ORDER_ITEM_REQUIRED_ATTRIBUTES = [
  'orderId',
  'customerId',
  'items',
  'total',
  'currency',
  'status',
  'version',
  'createdAt',
  'updatedAt',
] as const;

/** Atributos que el catalogo necesita para cotizar y reservar inventario. */
export const PRODUCT_ITEM_REQUIRED_ATTRIBUTES = [
  'productId',
  'name',
  'unitPrice',
  'availableStock',
  'active',
  'currency',
] as const;

export type DynamoKeyType = 'HASH' | 'RANGE';
export type DynamoAttributeType = 'S' | 'N' | 'B';
export type OrdersTableLogicalName =
  | typeof ORDERS_TABLE_LOGICAL_NAME
  | typeof PRODUCTS_TABLE_LOGICAL_NAME;

export interface TableKeyContract {
  readonly attributeName: string;
  readonly keyType: DynamoKeyType;
  readonly attributeType: DynamoAttributeType;
}

export interface TableInfrastructureContract {
  readonly logicalName: OrdersTableLogicalName;
  readonly tableName: string;
  readonly keySchema: readonly TableKeyContract[];
  readonly requiredItemAttributes: readonly string[];
  readonly description: string;
}

export interface OrdersInfrastructureNames {
  readonly region: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly endpoint?: string;
}

export interface OrdersInfrastructureContract {
  readonly region: string;
  readonly endpoint?: string;
  readonly ordersTable: TableInfrastructureContract;
  readonly productsTable: TableInfrastructureContract;
}

export interface ObservedKeySchemaElement {
  readonly attributeName: string;
  readonly keyType: string;
}

export interface ObservedAttributeDefinition {
  readonly attributeName: string;
  readonly attributeType: string;
}

/**
 * Estado observado de una tabla. Cuando la tabla no existe, exists es false
 * y los arreglos llegan vacios: nunca se lanza una excepcion por ausencia.
 */
export interface ObservedTableState {
  readonly tableName: string;
  readonly exists: boolean;
  readonly keySchema: readonly ObservedKeySchemaElement[];
  readonly attributeDefinitions: readonly ObservedAttributeDefinition[];
}

export interface ObservedOrdersInfrastructure {
  readonly region: string;
  readonly observedAt: string;
  readonly ordersTable: ObservedTableState;
  readonly productsTable: ObservedTableState;
}

/**
 * Puerto de salida para inspeccionar la infraestructura ya desplegada.
 * La implementacion concreta (por ejemplo con DescribeTable) vive en la capa
 * de infraestructura; el validador solo depende de esta abstraccion.
 */
export interface OrdersInfrastructureInspector {
  describeTable(tableName: string): Promise<ObservedTableState>;
}

export type InfrastructureViolationCode =
  | 'REGION_MISMATCH'
  | 'TABLE_NOT_FOUND'
  | 'MISSING_KEY_ATTRIBUTE'
  | 'UNEXPECTED_KEY_TYPE'
  | 'UNEXPECTED_ATTRIBUTE_TYPE'
  | 'UNEXPECTED_ATTRIBUTE_DEFINITION';

export interface InfrastructureViolation {
  readonly code: InfrastructureViolationCode;
  readonly tableName: string;
  readonly message: string;
  readonly expected?: string;
  readonly actual?: string;
}

export interface InfrastructureValidationResult {
  readonly compliant: boolean;
  readonly region: string;
  readonly checkedAt: string;
  readonly checkedTables: readonly string[];
  readonly violations: readonly InfrastructureViolation[];
}

export interface InfrastructureValidationResultInput {
  readonly region: string;
  readonly checkedAt: string;
  readonly checkedTables: readonly string[];
  readonly violations: readonly InfrastructureViolation[];
}

function normalizeTableName(tableName: string, logicalName: string): string {
  if (typeof tableName !== 'string' || tableName.trim().length === 0) {
    throw new TypeError(`The ${logicalName} table name must be a non-empty string.`);
  }
  return tableName.trim();
}

function normalizeRegion(region: string): string {
  if (typeof region !== 'string' || region.trim().length === 0) {
    throw new TypeError('The infrastructure region must be a non-empty string.');
  }
  return region.trim();
}

export function createOrdersTableContract(tableName: string): TableInfrastructureContract {
  return {
    logicalName: ORDERS_TABLE_LOGICAL_NAME,
    tableName: normalizeTableName(tableName, 'orders'),
    keySchema: [
      {
        attributeName: ORDER_ID_ATTRIBUTE,
        keyType: 'HASH',
        attributeType: 'S',
      },
    ],
    requiredItemAttributes: ORDER_ITEM_REQUIRED_ATTRIBUTES,
    description:
      'Tabla de ordenes con clave de particion orderId (S). El atributo version sostiene la concurrencia optimista y status el ciclo de vida.',
  };
}

export function createProductsTableContract(tableName: string): TableInfrastructureContract {
  return {
    logicalName: PRODUCTS_TABLE_LOGICAL_NAME,
    tableName: normalizeTableName(tableName, 'products'),
    keySchema: [
      {
        attributeName: PRODUCT_ID_ATTRIBUTE,
        keyType: 'HASH',
        attributeType: 'S',
      },
    ],
    requiredItemAttributes: PRODUCT_ITEM_REQUIRED_ATTRIBUTES,
    description:
      'Tabla de catalogo con clave de particion productId (S); aporta precio, moneda, estado activo y stock disponible para cotizar la orden.',
  };
}

export function createOrdersInfrastructureContract(
  names: OrdersInfrastructureNames,
): OrdersInfrastructureContract {
  if (names === null || typeof names !== 'object') {
    throw new TypeError('Infrastructure names are required to build the orders contract.');
  }

  const contract: OrdersInfrastructureContract = {
    region: normalizeRegion(names.region),
    ordersTable: createOrdersTableContract(names.ordersTableName),
    productsTable: createProductsTableContract(names.productsTableName),
  };

  if (typeof names.endpoint === 'string' && names.endpoint.trim().length > 0) {
    return { ...contract, endpoint: names.endpoint.trim() };
  }

  return contract;
}

/**
 * Construye el resultado de validacion de forma consistente: compliant solo
 * es true cuando no hay violaciones. El validador usa esta fabrica despues
 * de comparar el contrato con el estado observado.
 */
export function createInfrastructureValidationResult(
  input: InfrastructureValidationResultInput,
): InfrastructureValidationResult {
  const violations = [...input.violations];
  return {
    compliant: violations.length === 0,
    region: input.region,
    checkedAt: input.checkedAt,
    checkedTables: [...input.checkedTables],
    violations,
  };
}

export function isInfrastructureCompliant(
  result: InfrastructureValidationResult,
): boolean {
  return result.compliant && result.violations.length === 0;
}