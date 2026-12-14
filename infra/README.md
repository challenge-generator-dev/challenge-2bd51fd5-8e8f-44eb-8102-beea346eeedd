# Infraestructura de órdenes en DynamoDB

Este directorio contiene la infraestructura como código del reto. El módulo reutilizable `modules/orders-storage` crea una tabla DynamoDB para órdenes, carga un catálogo inicial de productos y construye el documento IAM de mínimo privilegio que necesita la API. La raíz compone el módulo y publica las salidas que consumen la aplicación y los pipelines.

## Contrato de almacenamiento

La tabla utiliza `orderId` como clave de partición (`hash_key`) de tipo `S`. Ese nombre y ese tipo son parte del contrato con `OrdersInfrastructureContract`: cambiarlos sin actualizar la API produce errores de validación o deriva de infraestructura.

La capacidad se factura bajo demanda (`PAY_PER_REQUEST`), por lo que no es necesario aprovisionar lectura y escritura. También se configuran cifrado del lado del servidor y recuperación a un punto en el tiempo. Los productos semilla usan claves con prefijo `PRODUCT#` para compartir la tabla sin colisionar con los identificadores de las órdenes.

Cada producto del archivo `seed/products.json` incluye `productId`, nombre, descripción, categoría, precio, moneda, inventario y estado. La API debe comprobar tanto que el producto exista como que esté activo y tenga existencias suficientes antes de registrar una orden. El catálogo contiene deliberadamente un producto sin inventario y otro inactivo para poder ejercitar esas validaciones.

## Requisitos

- Terraform 1.9.x.
- AWS Provider 5.100.0, fijado por el scaffold.
- Credenciales AWS resueltas por el mecanismo del entorno: perfil local, variables de entorno o rol de ejecución. No se declaran cuentas, claves ni secretos en los archivos HCL.
- Permisos para crear y describir la tabla DynamoDB. Los recursos IAM que se decidan materializar requieren permisos adicionales.

## Configuración

Copie `terraform.tfvars.example` al archivo del ambiente correspondiente y ajuste solamente valores no secretos. El archivo `environments/dev/terraform.tfvars` contiene la configuración de desarrollo. Las variables principales son:

| Variable | Propósito |
|---|---|
| `project_name` | Prefijo lógico y etiqueta común de los recursos. |
| `environment` | Ambiente desplegado: `dev`, `qa`, `staging` o `prod`. |
| `aws_region` | Región AWS usada por el proveedor y por el alcance IAM. |
| `table_name` | Nombre físico que debe recibir la API como configuración. |
| `enable_point_in_time_recovery` | Activa o desactiva las copias continuas de DynamoDB. |
| `deletion_protection_enabled` | Impide eliminar accidentalmente la tabla; se recomienda en producción. |
| `seed_products_enabled` | Controla la carga del catálogo inicial. |
| `seed_products_path` | Permite usar otro JSON sin modificar el módulo. |
| `tags` | Etiquetas corporativas adicionales para gobierno y costos. |

El archivo de productos alternativo debe conservar un objeto JSON con la colección `products`. Si se omite `seed_products_path`, el módulo resuelve `seed/products.json` relativo a su propia ubicación, de modo que el plan puede ejecutarse desde cualquier directorio de trabajo.

## Validación y despliegue

Ejecute los comandos desde este directorio. Primero inicialice proveedores y módulos; después compruebe formato y validez antes de revisar cualquier cambio:

```bash
terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -var-file="environments/dev/terraform.tfvars" -out="tfplan"
terraform apply "tfplan"
```

El plan es parte obligatoria de la revisión: confirme que la tabla conserva `orderId` como clave, que el ambiente y la región son correctos y que no aparecen reemplazos inesperados. Para un ambiente nuevo, cree su directorio bajo `environments/`, copie los valores base y cambie el archivo pasado a `plan` y `apply`.

Para destruir un ambiente efímero, desactive primero la protección contra borrado si estaba habilitada y ejecute:

```bash
terraform plan -destroy -var-file="environments/dev/terraform.tfvars"
terraform destroy -var-file="environments/dev/terraform.tfvars"
```

No destruya tablas compartidas ni ambientes productivos sin una ventana de cambio y una copia de recuperación verificada.

## Estado y trabajo en equipo

Los archivos `terraform.tfstate`, sus copias de seguridad, el directorio `.terraform/`, los planes binarios y los `tfvars` con valores sensibles no deben versionarse. Para trabajo compartido configure un backend remoto S3 con cifrado, versionado y bloqueo de estado mediante una tabla DynamoDB de locks. Cada ambiente debe usar una clave de estado distinta.

El backend se inicializa después de crear externamente el bucket y la tabla de bloqueo. Ese bootstrap no forma parte del módulo de órdenes para evitar que el estado administre los recursos que lo custodian.

## Salidas e integración con la API

La raíz expone, entre otras, `orders_table_name`. El módulo también entrega el ARN y el identificador de la tabla, además del nombre, ARN e identificador del rol de acceso. Después de aplicar, obtenga los valores con:

```bash
terraform output
terraform output -raw orders_table_name
```

Configure ese nombre en la API como `DYNAMODB_TABLE_NAME` y la región como `AWS_REGION`. La identidad de ejecución debe asumir el rol publicado y utilizar el documento de política generado, limitado a las acciones y a la tabla necesarias. La creación o asociación de políticas IAM puede mantenerse fuera de este módulo cuando una plataforma central gobierna esos recursos; en ese caso, entregue el JSON de salida al equipo responsable.

Antes de habilitar tráfico, compare la descripción real de la tabla con el contrato de la aplicación. Como comprobación operativa puede usar:

```bash
aws dynamodb describe-table --table-name "$(terraform output -raw orders_table_name)"
```

La verificación debe confirmar nombre, clave `orderId`, tipo `S`, cifrado y recuperación continua. Si existe deriva, corrija primero la configuración versionada y vuelva a ejecutar el ciclo de plan y revisión; no modifique la tabla manualmente para ocultar diferencias.