# Composición raíz de la infraestructura de órdenes.
#
# Este archivo no crea recursos directamente: delega el almacenamiento en el
# módulo reusable modules/orders-storage para que la tabla, sus elementos
# semilla y el rol de acceso conserven un único contrato en todos los ambientes.
# Las credenciales y la cuenta destino las resuelve el provider AWS del scaffold.

locals {
  name_prefix = "${var.project_name}-${var.environment}"

  common_tags = merge(
    var.tags,
    {
      Project     = var.project_name
      Environment = var.environment
      Component   = "orders-storage"
      ManagedBy   = "terraform"
      NamePrefix  = local.name_prefix
    }
  )
}

module "orders_storage" {
  source = "./modules/orders-storage"

  # Solo se pasan las entradas que el módulo declara en su variables.tf.
  # project_name no es aceptada por el módulo: el prefijo ya viaja en las etiquetas
  # comunes (tags), que incluyen Project y NamePrefix.
  environment  = var.environment
  aws_region   = var.aws_region
  table_name   = var.table_name
  tags         = local.common_tags

  enable_point_in_time_recovery = var.enable_point_in_time_recovery
  deletion_protection_enabled   = var.deletion_protection_enabled
  seed_products_enabled         = var.seed_products_enabled
  seed_products_path            = var.seed_products_path
}

# Verificación continua del contrato que consume la API. Si el nombre físico
# expuesto por el módulo difiere de la variable de entrada, el plan lo reporta
# antes de habilitar tráfico contra una tabla equivocada.
check "orders_table_name_contract" {
  assert {
    condition     = module.orders_storage.orders_table_name == var.table_name
    error_message = "La tabla creada por el módulo no coincide con table_name; revise DYNAMODB_TABLE_NAME en la API antes de aplicar."
  }
}