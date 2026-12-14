import type { Product } from '../../domain/product';

/**
 * Puerto de salida para consultar el catálogo de productos e inventario.
 *
 * La aplicación solicita productos por su identificador y recibe una entidad
 * de dominio ya reconstituida. Un resultado `null` representa ausencia en el
 * catálogo y permite que el caso de uso produzca el error de negocio
 * correspondiente; los fallos de infraestructura deben traducirse a errores
 * de almacenamiento por el adaptador.
 */
export interface ProductCatalogPort {
  /**
   * Busca un producto disponible para ser incluido en una orden.
   *
   * El producto devuelto conserva precio, moneda, estado y existencias para
   * que el servidor calcule importes y valide cantidades sin confiar en datos
   * monetarios enviados por el cliente.
   */
  findById(productId: string): Promise<Product | null>;
}

/** Alias breve para la composición de la capacidad de órdenes. */
export type ProductCatalog = ProductCatalogPort;

/** Alias orientado al rol de consulta requerido por la aplicación. */
export type ProductLookupPort = ProductCatalogPort;