// Variables de entrada de la raíz. Los valores concretos se cargan con
// -var-file para mantener separados los ambientes y fuera de Git los secretos.

variable "project_name" {
  description = "Nombre lógico del proyecto; se usa para etiquetar los recursos desplegados."
  type        = string
  default     = "orders-platform"

  validation {
    condition     = length(trimspace(var.project_name)) >= 3 && length(var.project_name) <= 64
    error_message = "project_name debe tener entre 3 y 64 caracteres."
  }
}

variable "environment" {
  description = "Ambiente de despliegue. Forma parte de las etiquetas y del nombre lógico de los recursos."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "environment debe ser dev, qa, staging o prod."
  }
}

variable "aws_region" {
  description = "Región AWS usada por la política de acceso y por las convenciones de despliegue."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z]+)+-[0-9]+$", var.aws_region))
    error_message = "aws_region debe tener un formato válido, por ejemplo us-east-1."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes. La API debe recibir exactamente este valor en su configuración."
  type        = string
  default     = "orders"

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 255 caracteres y solo puede contener letras, números, puntos, guiones y guiones bajos."
  }
}

variable "enable_point_in_time_recovery" {
  description = "Habilita la recuperación a un punto en el tiempo de la tabla de órdenes."
  type        = bool
  default     = true
}

variable "deletion_protection_enabled" {
  description = "Impide eliminar la tabla mediante Terraform o la API de DynamoDB hasta desactivar explícitamente la protección."
  type        = bool
  default     = false
}

variable "seed_products_enabled" {
  description = "Indica si Terraform debe insertar los productos semilla en la tabla durante el despliegue."
  type        = bool
  default     = true
}

variable "seed_products_path" {
  description = "Ruta opcional del archivo JSON de productos. Si es null, el módulo usa infra/seed/products.json."
  type        = string
  default     = null

  validation {
    condition     = var.seed_products_path == null ? true : length(trimspace(var.seed_products_path)) > 0
    error_message = "seed_products_path debe ser null o una ruta no vacía."
  }
}

variable "tags" {
  description = "Etiquetas comunes aplicadas a los recursos que admiten tagging. No debe contener credenciales ni datos personales."
  type        = map(string)
  default     = {}

  validation {
    condition = alltrue([
      for key, value in var.tags :
      length(trimspace(key)) > 0 && length(trimspace(value)) > 0
    ])
    error_message = "Las claves y los valores de tags deben ser cadenas no vacías."
  }
}