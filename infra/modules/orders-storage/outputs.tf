# Salidas del contrato de almacenamiento. La raíz las reexporta para que la API
# reciba el nombre físico de la tabla y la identidad de acceso sin reconstruirlos.

output "orders_table_name" {
  description = "Nombre físico de la tabla DynamoDB donde se almacenan órdenes y productos."
  value       = aws_dynamodb_table.orders.name
}

output "orders_table_arn" {
  description = "ARN de la tabla de órdenes, útil para políticas IAM y despliegues posteriores."
  value       = aws_dynamodb_table.orders.arn
}

output "orders_table_id" {
  description = "Identificador que Terraform asigna a la tabla de órdenes."
  value       = aws_dynamodb_table.orders.id
}

output "orders_table_hash_key" {
  description = "Clave de partición efectiva de la tabla; debe coincidir con el contrato de la API."
  value       = aws_dynamodb_table.orders.hash_key
}

# Alias cortos para composiciones que consumen directamente el módulo.
output "table_name" {
  description = "Alias del nombre de la tabla para módulos consumidores."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "Alias del ARN de la tabla para políticas de otros componentes."
  value       = aws_dynamodb_table.orders.arn
}

output "orders_access_role_name" {
  description = "Nombre del rol IAM que la API asume para acceder a la tabla."
  value       = aws_iam_role.orders_access.name
}

output "orders_access_role_arn" {
  description = "ARN del rol IAM de acceso a órdenes e inventario."
  value       = aws_iam_role.orders_access.arn
}

output "orders_access_role_id" {
  description = "Identificador estable del rol IAM de acceso."
  value       = aws_iam_role.orders_access.id
}

output "orders_api_role_name" {
  description = "Alias del rol destinado a la identidad de ejecución de la API."
  value       = aws_iam_role.orders_access.name
}

output "orders_api_role_arn" {
  description = "Alias del ARN del rol destinado a la identidad de ejecución de la API."
  value       = aws_iam_role.orders_access.arn
}

output "orders_access_policy_json" {
  description = "Documento de mínimo privilegio generado para el acceso de la API; permite adjuntarlo desde una raíz que gestione IAM."
  value       = local.orders_storage_policy_json
}