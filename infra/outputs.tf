# Salidas de la raíz: entregan a la API y a los pipelines los identificadores
# reales del almacenamiento desplegado. No contienen credenciales; el rol se
# expone por ARN para que la capa de ejecución lo asuma o lo asocie a su tarea.

output "orders_table_name" {
  description = "Nombre físico de la tabla de órdenes; corresponde a DYNAMODB_TABLE_NAME en la configuración de la API."
  value       = module.orders_storage.orders_table_name
}

output "orders_table_arn" {
  description = "ARN de la tabla de órdenes para políticas IAM, alarmas y trazabilidad del despliegue."
  value       = module.orders_storage.orders_table_arn
}

output "orders_access_role_arn" {
  description = "ARN del rol de acceso creado por el módulo para ejecutar operaciones sobre la tabla."
  value       = module.orders_storage.orders_access_role_arn
}

output "orders_access_role_name" {
  description = "Nombre del rol de acceso, útil para adjuntar políticas complementarias fuera de este módulo."
  value       = module.orders_storage.orders_access_role_name
}

output "orders_storage_contract" {
  description = "Contrato consolidado que debe contrastarse con la configuración de la API antes de promover el ambiente."
  value = {
    table_name  = module.orders_storage.orders_table_name
    table_arn   = module.orders_storage.orders_table_arn
    hash_key    = module.orders_storage.orders_table_hash_key
    role_arn    = module.orders_storage.orders_access_role_arn
    environment = var.environment
    region      = var.aws_region
  }
}