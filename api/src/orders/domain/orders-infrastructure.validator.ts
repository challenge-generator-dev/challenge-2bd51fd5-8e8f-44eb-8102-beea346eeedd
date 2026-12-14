import {
  createInfrastructureValidationResult,
  createOrdersInfrastructureContract,
  InfrastructureValidationResult,
  InfrastructureViolation,
  ObservedTableState,
  OrdersInfrastructureContract,
  OrdersInfrastructureInspector,
  OrdersInfrastructureNames,
  TableInfrastructureContract,
} from './infrastructure-contract.models';

/**
 * Valida que la infraestructura desplegada cumpla el contrato del modulo de
 * pedidos. La comparacion se hace contra un puerto de inspeccion, de modo que
 * la logica de la fase 3 se puede ejercitar con un inspector en memoria.
 *
 * La clase es segura de construir: no abre conexiones, no consulta tablas y no
 * falla si DynamoDB no esta disponible. La inspeccion ocurre unicamente cuando
 * alguien invoca validate().
 */
export class OrdersInfrastructureValidator {
  private readonly contract: OrdersInfrastructureContract;
  private readonly inspector: OrdersInfrastructureInspector;
  private readonly clock: () => Date;

  constructor(
    contract: OrdersInfrastructureContract,
    inspector: OrdersInfrastructureInspector,
    clock: () => Date = () => new Date(),
  ) {
    if (contract === null || typeof contract !== 'object') {
      throw new TypeError('An orders infrastructure contract is required.');
    }
    if (inspector === null || typeof inspector.describeTable !== 'function') {
      throw new TypeError('An infrastructure inspector with describeTable is required.');
    }

    this.contract = contract;
    this.inspector = inspector;
    this.clock = clock;
  }

  /**
   * Construye el validador a partir de los nombres configurados (region y
   * tablas). Es la via recomendada desde la composicion del modulo.
   */
  static fromConfiguration(
    names: OrdersInfrastructureNames,
    inspector: OrdersInfrastructureInspector,
    clock?: () => Date,
  ): OrdersInfrastructureValidator {
    return new OrdersInfrastructureValidator(
      createOrdersInfrastructureContract(names),
      inspector,
      clock,
    );
  }

  /**
   * Inspecciona las tablas de ordenes y productos, compara su estado contra el
   * contrato y devuelve un resultado agregado con las violaciones encontradas.
   */
  async validate(): Promise<InfrastructureValidationResult> {
    // TODO(reto): implementa la validacion de la infraestructura.
    // 1. Inspecciona con this.inspector.describeTable las tablas
    //    this.contract.ordersTable.tableName y this.contract.productsTable.tableName.
    // 2. Valida cada tabla con this.validateTable(contrato, estadoObservado).
    // 3. Agrega las violaciones y construye el resultado con
    //    createInfrastructureValidationResult usando this.clock().toISOString()
    //    como checkedAt y ambas tablas en checkedTables.
    // 4. Un error del inspector por tabla inexistente se representa como
    //    estado observado con exists=false; no debe filtrar detalles del SDK.
    void createInfrastructureValidationResult;
    throw new Error(
      'TODO(reto): OrdersInfrastructureValidator.validate aun no esta implementado.',
    );
  }

  private validateTable(
    contract: TableInfrastructureContract,
    observed: ObservedTableState,
  ): InfrastructureViolation[] {
    // TODO(reto): compara el contrato con el estado observado de una tabla.
    // - Si observed.exists es false, reporta TABLE_NOT_FOUND.
    // - Verifica que cada clave de contract.keySchema exista en
    //   observed.keySchema con el mismo keyType y que su attributeType en
    //   observed.attributeDefinitions coincida con el esperado.
    // - Reporta MISSING_KEY_ATTRIBUTE, UNEXPECTED_KEY_TYPE o
    //   UNEXPECTED_ATTRIBUTE_TYPE segun corresponda, sin lanzar excepciones.
    void contract;
    void observed;
    throw new Error(
      'TODO(reto): OrdersInfrastructureValidator.validateTable aun no esta implementado.',
    );
  }
}