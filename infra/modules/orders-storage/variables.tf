variable "table_name" {
  description = "Nombre físico de la tabla. Debe coincidir con DYNAMODB_TABLE_NAME o con la configuración equivalente de la API."
  type        = string

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe cumplir las reglas de nomenclatura de DynamoDB."
  }
}

variable "environment" {
  description = "Ambiente al que pertenece la tabla; se incorpora a las etiquetas del recurso."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "El ambiente debe ser dev, qa, staging o prod."
  }
}

variable "aws_region" {
  description = "Región en la que se despliega la tabla; restringe el alcance de la política IAM generada."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z]+)+-[0-9]+$", var.aws_region))
    error_message = "La región debe tener un formato AWS válido."
  }
}

variable "enable_point_in_time_recovery" {
  description = "Activa copias continuas para recuperar la tabla a un instante anterior."
  type        = bool
  default     = true
}

variable "deletion_protection_enabled" {
  description = "Protege la tabla contra eliminaciones accidentales. Se recomienda activarlo en producción."
  type        = bool
  default     = false
}

variable "seed_products_enabled" {
  description = "Controla la creación de los elementos semilla que representan productos del inventario."
  type        = bool
  default     = true
}

variable "seed_products_path" {
  description = "Ruta alternativa al JSON de productos. Si es null, se resuelve infra/seed/products.json desde el módulo."
  type        = string
  default     = null

  validation {
    condition     = var.seed_products_path == null ? true : length(trimspace(var.seed_products_path)) > 0
    error_message = "La ruta del archivo semilla no puede ser una cadena vacía."
  }
}

variable "tags" {
  description = "Etiquetas base proporcionadas por la raíz; el módulo añade las etiquetas propias del componente."
  type        = map(string)
  default     = {}

  validation {
    condition = alltrue([
      for key, value in var.tags :
      length(trimspace(key)) > 0 && length(trimspace(value)) > 0
    ])
    error_message = "Todas las etiquetas deben tener clave y valor no vacíos."
  }
}