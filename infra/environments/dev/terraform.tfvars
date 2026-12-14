# Valores del ambiente de desarrollo. Aplicar desde la carpeta infra con:
# terraform apply -var-file="environments/dev/terraform.tfvars"
#
# Este archivo no contiene credenciales. Las credenciales deben provenir del
# perfil local de AWS, de un rol asumido o del proveedor de identidad del CI.

project_name = "orders-platform"
environment  = "dev"
aws_region   = "us-east-1"

# La API debe configurarse con este mismo nombre de tabla.
table_name = "orders-dev"

# En desarrollo se conserva la recuperación ante borrados accidentales, pero
# se permite destruir y recrear la tabla para facilitar los experimentos.
enable_point_in_time_recovery = true
deletion_protection_enabled   = false

# Carga el catálogo inicial ubicado en infra/seed/products.json.
seed_products_enabled = true
seed_products_path    = null

tags = {
  Project            = "orders-platform"
  Environment        = "dev"
  ManagedBy          = "Terraform"
  Owner              = "orders-team"
  CostCenter         = "engineering"
  DataClassification = "internal"
}