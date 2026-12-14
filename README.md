# Implementación de operaciones CRUD de ordenes en DynamoDB

El sistema debe permitir la gestión de ordenes mediante operaciones CRUD en DynamoDB. Las ordenes tienen atributos como ID, fecha, cliente, productos y estado. El sistema debe validar que no haya ordenes duplicadas y que los productos existan en el inventario antes de crear una orden. En caso de error, debe registrar el fallo y notificar al usuario.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Persistir ordenes en DynamoDB desde la interfaz |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Crear endpoint para registrar ordenes

**Objetivo:** Implementar un endpoint que permita registrar nuevas ordenes en DynamoDB.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Diseña un endpoint que reciba los datos de una nueva orden y los persista en DynamoDB.
- Valida que no exista una orden con el mismo ID y que los productos de la orden estén disponibles en el inventario.
- En caso de error, registra el fallo y devuelve un mensaje al usuario.

**Entregable:** Endpoint funcional que registra ordenes en DynamoDB con validaciones de duplicidad y disponibilidad de productos.

<details>
<summary>Pistas de conocimiento</summary>

- Considera el uso de Terraform para versionar la infraestructura.
- Revisa las mejores prácticas para validar datos en el backend.

</details>

### Fase 2: Implementar endpoints para actualizar y eliminar ordenes

**Objetivo:** Agregar endpoints para actualizar y eliminar ordenes en DynamoDB.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Diseña endpoints que permitan actualizar y eliminar ordenes en DynamoDB.
- Asegura que las validaciones de duplicidad y disponibilidad de productos se apliquen también en la actualización de ordenes.
- Maneja correctamente los errores y notifica al usuario en caso de fallo.

**Entregable:** Endpoints funcionales para actualizar y eliminar ordenes en DynamoDB con validaciones apropiadas.

<details>
<summary>Pistas de conocimiento</summary>

- Revisa las mejores prácticas para manejar errores en el backend.
- Considera el uso de Terraform para versionar los cambios en la infraestructura.

</details>

### Fase 3: Versionar la infraestructura con Terraform

**Objetivo:** Versionar la infraestructura utilizada para el almacenamiento de ordenes en DynamoDB.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- En infra, como material de apoyo y no como pieza de práctica, declara aws_dynamodb_table.orders con clave de partición orderId de tipo string y una configuración compatible con los adaptadores de api.
- Implementa p9 en el componente api: debe comparar una descripción de tabla obtenida de Terraform o de AWS con el contrato requerido, sin credenciales, red ni dependencia de un proceso Terraform durante sus pruebas.
- Versiona la configuración del proveedor y documenta init, plan y apply, prohibiendo credenciales AWS embebidas.
- Ejecuta formato y validación estática de Terraform y las pruebas de contrato de p9; una tabla conforme debe pasar y cualquier deriva de nombre, clave o tipo debe bloquear el despliegue.

**Entregable:** La configuración Terraform de la tabla de ordenes y su documentación quedan versionadas como artefactos de apoyo del componente infra; la práctica evaluable se reancla a un contrato ejecutable en api que comprueba que el esquema aprovisionado satisface las necesidades de persistencia.

<details>
<summary>Pistas de conocimiento</summary>

- Revisa la documentación oficial de Terraform para asegurarte de seguir las mejores prácticas.
- Considera el uso de módulos de Terraform para reutilizar configuraciones.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué son las operaciones CRUD y cómo se aplican en este contexto?
- **paraQueSirve**: ¿Para qué sirve versionar la infraestructura con Terraform en este escenario?
- **comoSeUsa**: ¿Cómo se usan las validaciones de duplicidad y disponibilidad de productos en los endpoints?
- **erroresComunes**: ¿Cuáles son los errores comunes que pueden ocurrir al implementar estos endpoints y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica el diseño de los endpoints y la versionación de la infraestructura?

## Criterios de Evaluacion

- Implementación correcta del endpoint para registrar ordenes con validaciones de duplicidad y disponibilidad de productos.
- Implementación correcta de los endpoints para actualizar y eliminar ordenes con validaciones apropiadas.
- Versionado correcto de la infraestructura con Terraform y documentación del proceso de despliegue.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Crear endpoint para registrar ordenes | orquestación de reglas de registro y validación de invariantes | — | Una solicitud POST /orders válida devuelve 201 y persiste exactamente una orden con estado PENDING y total calculado por el servidor.; Una orden duplicada se rechaza con 409 y un producto sin disponibilidad con 422, sin ejecutar escrituras parciales.; Una solicitud malformada se rechaza con 400 antes de invocar la lógica de negocio.; El formulario React permite registrar la orden y muestra confirmación o el error devuelto por la API sin perder los datos capturados. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Crear endpoint para registrar ordenes | persistencia condicional y traducción de errores de DynamoDB | — | Una solicitud POST /orders válida devuelve 201 y persiste exactamente una orden con estado PENDING y total calculado por el servidor.; Una orden duplicada se rechaza con 409 y un producto sin disponibilidad con 422, sin ejecutar escrituras parciales.; Una solicitud malformada se rechaza con 400 antes de invocar la lógica de negocio.; El formulario React permite registrar la orden y muestra confirmación o el error devuelto por la API sin perder los datos capturados. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Crear endpoint para registrar ordenes | adaptación HTTP y mapeo de resultados sin duplicar reglas de negocio | — | Una solicitud POST /orders válida devuelve 201 y persiste exactamente una orden con estado PENDING y total calculado por el servidor.; Una orden duplicada se rechaza con 409 y un producto sin disponibilidad con 422, sin ejecutar escrituras parciales.; Una solicitud malformada se rechaza con 400 antes de invocar la lógica de negocio.; El formulario React permite registrar la orden y muestra confirmación o el error devuelto por la API sin perder los datos capturados. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Crear endpoint para registrar ordenes | estado de formulario React y manejo de respuestas de una API | — | Una solicitud POST /orders válida devuelve 201 y persiste exactamente una orden con estado PENDING y total calculado por el servidor.; Una orden duplicada se rechaza con 409 y un producto sin disponibilidad con 422, sin ejecutar escrituras parciales.; Una solicitud malformada se rechaza con 400 antes de invocar la lógica de negocio.; El formulario React permite registrar la orden y muestra confirmación o el error devuelto por la API sin perder los datos capturados. | — | — |
| f2 — Implementar endpoints para actualizar y eliminar ordenes | reglas de edición, eliminación y concurrencia optimista | — | La API permite consultar las ordenes paginadas para que la interfaz muestre el estado vigente antes de modificarlas.; PATCH /orders/{orderId} solo actualiza ordenes editables cuando la versión esperada coincide y devuelve la nueva versión.; DELETE /orders/{orderId} elimina una orden editable con versión vigente y responde 204; una orden inexistente produce 404.; Un estado no editable o una versión obsoleta se rechazan sin escrituras y la interfaz conserva un estado coherente ante errores. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementar endpoints para actualizar y eliminar ordenes | consultas paginadas y escrituras DynamoDB con condiciones de concurrencia | — | La API permite consultar las ordenes paginadas para que la interfaz muestre el estado vigente antes de modificarlas.; PATCH /orders/{orderId} solo actualiza ordenes editables cuando la versión esperada coincide y devuelve la nueva versión.; DELETE /orders/{orderId} elimina una orden editable con versión vigente y responde 204; una orden inexistente produce 404.; Un estado no editable o una versión obsoleta se rechazan sin escrituras y la interfaz conserva un estado coherente ante errores. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementar endpoints para actualizar y eliminar ordenes | diseño de endpoints de consulta y mutación con errores HTTP consistentes | — | La API permite consultar las ordenes paginadas para que la interfaz muestre el estado vigente antes de modificarlas.; PATCH /orders/{orderId} solo actualiza ordenes editables cuando la versión esperada coincide y devuelve la nueva versión.; DELETE /orders/{orderId} elimina una orden editable con versión vigente y responde 204; una orden inexistente produce 404.; Un estado no editable o una versión obsoleta se rechazan sin escrituras y la interfaz conserva un estado coherente ante errores. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementar endpoints para actualizar y eliminar ordenes | gestión de estado remoto en React y resolución de conflictos desde la interfaz | — | La API permite consultar las ordenes paginadas para que la interfaz muestre el estado vigente antes de modificarlas.; PATCH /orders/{orderId} solo actualiza ordenes editables cuando la versión esperada coincide y devuelve la nueva versión.; DELETE /orders/{orderId} elimina una orden editable con versión vigente y responde 204; una orden inexistente produce 404.; Un estado no editable o una versión obsoleta se rechazan sin escrituras y la interfaz conserva un estado coherente ante errores. | — | — |
| f3 — Versionar la infraestructura con Terraform | detección de deriva entre infraestructura versionada y contrato de persistencia | — | La configuración versionada declara la tabla DynamoDB, la clave orderId y el proveedor requerido sin credenciales estáticas.; La configuración supera la validación estática de Terraform y la documentación permite reproducir el despliegue.; El contrato de api acepta una descripción de tabla compatible con los adaptadores.; El contrato rechaza tabla ausente, clave orderId faltante o tipo de clave distinto de string antes del despliegue. | — | — |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | DynamoDB |
| `client` | `client/` | chapter, support | client | React | React |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate` — componente `infra` (support).
3. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
4. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `GET /orders`
  - `POST /orders`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`
- `client` expone http (api: http://localhost:3000):
  - `GET /orders`
  - `POST /orders`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
