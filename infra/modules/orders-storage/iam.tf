# Política calculada, no aplicada: permite revisar los permisos sin crear roles,
# políticas ni asociaciones IAM que el reto no solicita. Puede exportarse desde
# outputs.tf y adjuntarse al rol de ejecución que ya exista en la cuenta.

data "aws_iam_policy_document" "orders_storage_access" {
  statement {
    sid    = "OrdersItemOperations"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:Query",
      "dynamodb:Scan",
      "dynamodb:BatchGetItem",
      "dynamodb:BatchWriteItem",
      "dynamodb:ConditionCheckItem"
    ]

    resources = [aws_dynamodb_table.orders.arn]

    condition {
      test     = "StringEquals"
      variable = "aws:RequestedRegion"
      values   = [var.aws_region]
    }
  }

  statement {
    sid    = "OrdersTableMetadata"
    effect = "Allow"

    actions = [
      "dynamodb:DescribeTable",
      "dynamodb:DescribeContinuousBackups",
      "dynamodb:DescribeTimeToLive"
    ]

    resources = [aws_dynamodb_table.orders.arn]

    condition {
      test     = "StringEquals"
      variable = "aws:RequestedRegion"
      values   = [var.aws_region]
    }
  }
}

locals {
  orders_storage_policy_json = data.aws_iam_policy_document.orders_storage_access.json
  orders_api_role_name       = "${var.table_name}-api-execution"
}

# Recursos IAM opcionales. Permanecen comentados para respetar el principio de
# mínimo privilegio operativo del reto y evitar recursos no solicitados.
# Descoméntalos únicamente cuando el despliegue también deba administrar la
# identidad de ejecución, y ajusta el principal al servicio de cómputo real.
#
# resource "aws_iam_role" "orders_api_execution" {
#   name = local.orders_api_role_name
#
#   assume_role_policy = jsonencode({
#     Version = "2012-10-17"
#     Statement = [{
#       Effect    = "Allow"
#       Principal = { Service = "ecs-tasks.amazonaws.com" }
#       Action    = "sts:AssumeRole"
#     }]
#   })
#
#   tags = var.tags
# }
#
# resource "aws_iam_policy" "orders_storage_access" {
#   name        = "${var.table_name}-dynamodb-access"
#   description = "Permite a la API operar únicamente sobre la tabla de órdenes."
#   policy      = data.aws_iam_policy_document.orders_storage_access.json
#   tags        = var.tags
# }
#
# resource "aws_iam_role_policy_attachment" "orders_storage_access" {
#   role       = aws_iam_role.orders_api_execution.name
#   policy_arn = aws_iam_policy.orders_storage_access.arn
# }