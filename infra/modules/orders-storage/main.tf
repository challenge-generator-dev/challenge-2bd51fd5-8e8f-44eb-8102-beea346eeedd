terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.0, < 6.0"
    }
  }
}

locals {
  # path.module apunta a infra/modules/orders-storage; el catálogo vive en
  # infra/seed/products.json. La variable permite sustituirlo por ambiente.
  seed_products_file = coalesce(
    var.seed_products_path,
    "${path.module}/../../seed/products.json"
  )

  seed_document = var.seed_products_enabled ? jsondecode(file(local.seed_products_file)) : []
  seed_products = try(local.seed_document.products, local.seed_document)

  # Cada producto recibe una clave orderId determinista. Se aceptan tanto
  # atributos nativos de JSON como atributos ya expresados en formato DynamoDB.
  seed_products_with_keys = {
    for index, product in local.seed_products :
    try(
      tostring(product.orderId),
      "PRODUCT#${try(tostring(product.productId), "seed-${tostring(index)}")}"
    ) => {
      for attribute_name, attribute_value in product :
      attribute_name => (
        attribute_value == null ? { NULL = true } :
        (
          can(attribute_value.S) || can(attribute_value.N) ||
          can(attribute_value.BOOL) || can(attribute_value.NULL) ||
          can(attribute_value.SS) || can(attribute_value.NS) ||
          can(attribute_value.BS) || can(attribute_value.L) ||
          can(attribute_value.M) || can(attribute_value.B)
        ) ? attribute_value :
        can(tobool(attribute_value)) ? { BOOL = tobool(attribute_value) } :
        can(tonumber(attribute_value)) ? { N = tostring(attribute_value) } :
        { S = tostring(attribute_value) }
      )
    }
  }

  seed_product_items = {
    for item_key, item in local.seed_products_with_keys :
    item_key => (
      contains(keys(item), "orderId") ?
      item :
      merge(item, { orderId = { S = item_key } })
    )
  }
}

resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "orderId"

  # Contrato estable consumido por la API: clave de partición orderId de tipo
  # cadena. Las órdenes y los productos semilla comparten este espacio de claves.
  attribute {
    name = "orderId"
    type = "S"
  }

  server_side_encryption {
    enabled = true
  }

  point_in_time_recovery {
    enabled = var.enable_point_in_time_recovery
  }

  deletion_protection_enabled = var.deletion_protection_enabled

  tags = merge(
    var.tags,
    {
      Name        = var.table_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Component   = "orders-storage"
    }
  )

  timeouts {
    create = "10m"
    update = "10m"
    delete = "10m"
  }
}

resource "aws_dynamodb_table_item" "seed_product" {
  for_each = var.seed_products_enabled ? local.seed_product_items : {}

  table_name = aws_dynamodb_table.orders.name
  hash_key   = aws_dynamodb_table.orders.hash_key
  item       = jsonencode(each.value)

  # Los cambios posteriores de inventario pertenecen a la aplicación. Terraform
  # crea el catálogo inicial, pero no revierte esas modificaciones en cada apply.
  lifecycle {
    ignore_changes = [item]
  }
}