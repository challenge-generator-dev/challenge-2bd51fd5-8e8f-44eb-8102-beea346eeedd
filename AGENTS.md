# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de operaciones CRUD de ordenes en DynamoDB**.

| | |
|---|---|
| Tema | Persistir ordenes en DynamoDB desde la interfaz |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / Express 4 |
| Patron arquitectonico | Puertos y adaptadores organizados por la capacidad orders: dominio y aplicación sin dependencias de Express ni AWS, adaptadores HTTP de entrada, adaptadores DynamoDB de salida y composición de dependencias en un único módulo. Las escrituras usan condiciones de DynamoDB y concurrencia optimista. |
| Tiempo estimado | 8 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @types/cors 2.8.19
- cors 2.8.6
- express 4.22.3
- tsx 4.23.16
- vitest 5.1.2
- zod 4.6.7
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Crear endpoint para registrar ordenes**: Endpoint funcional que registra ordenes en DynamoDB con validaciones de duplicidad y disponibilidad de productos.
- **Fase 2 — Implementar endpoints para actualizar y eliminar ordenes**: Endpoints funcionales para actualizar y eliminar ordenes en DynamoDB con validaciones apropiadas.
- **Fase 3 — Versionar la infraestructura con Terraform**: La configuración Terraform de la tabla de ordenes y su documentación quedan versionadas como artefactos de apoyo del componente infra; la práctica evaluable se reancla a un contrato ejecutable en api que comprueba que el esquema aprovisionado satisface las necesidades de persistencia.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/orders/adapters/inbound/register-order.http-adapter.ts` — La pieza p3 (adaptación HTTP y mapeo de resultados sin duplicar reglas de negocio, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/adapters/inbound/order-management.http-adapter.ts` — La pieza p7 (diseño de endpoints de consulta y mutación con errores HTTP consistentes, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/orders/adapters/outbound/dynamo-product-catalog.ts` — La fase "Crear endpoint para registrar ordenes" ya venia resuelta por el codigo base: este archivo pasa a ser el ejercicio.
- [ ] `api/src/orders/infrastructure/aws/dynamo-document-client.ts` — La fase "Versionar la infraestructura con Terraform" ya venia resuelta por el codigo base: este archivo pasa a ser el ejercicio.
- [ ] `client/src/features/orders/components/OrderRegistrationForm.tsx` — La pieza p4 (estado de formulario React y manejo de respuestas de una API, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/components/OrderManagementPanel.tsx` — La pieza p8 (gestión de estado remoto en React y resolución de conflictos desde la interfaz, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Archivos que la arquitectura declara (1 de 58)

La propuesta arquitectonica del reto los lista y no llegaron al repo. Crealos con implementacion real, respetando la capa en la que viven:

- [ ] `api/src/orders/adapters/inbound/http-error.ts`

### 2. Referencias colgando (10)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/orders/infrastructure/http/orders.router.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/orders/infrastructure/http/orders.router.ts` — `Router.post`
      Se invoca `post` sobre `Router`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/orders/infrastructure/http/orders.router.ts` — `Router.put`
      Se invoca `put` sobre `Router`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/orders/infrastructure/http/orders.router.ts` — `Router.delete`
      Se invoca `delete` sobre `Router`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/orders/infrastructure/http/error-middleware.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.ts` — `Request.header`
      Se invoca `header` sobre `Request`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.ts` — `Response.setHeader`
      Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.ts` — `Response.on`
      Se invoca `on` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/features/orders/api/http-orders-api.ts` — `ResolvedHttpSettings.fetcher`
      Se invoca `fetcher` sobre `ResolvedHttpSettings`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (67)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/config/environment.ts`
- `api/src/shared/logger.ts`
- `api/src/shared/async-handler.ts`
- `api/src/orders/domain/order-errors.ts`
- `api/src/orders/domain/product.ts`
- `api/src/orders/domain/order.ts`
- `api/src/orders/adapters/outbound/dynamo-order-creator.ts`
- `api/src/orders/adapters/outbound/dynamo-order-store.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/orders/domain/infrastructure-contract.models.ts`
- `api/src/orders/domain/orders-infrastructure.validator.ts`
- `api/src/orders/application/commands/register-order.command.ts`
- `api/src/orders/application/commands/update-order.command.ts`
- `api/src/orders/application/models/order-page.ts`
- `api/src/orders/application/ports/register-order.port.ts`
- `api/src/orders/application/ports/order-creator.port.ts`
- `api/src/orders/application/ports/product-catalog.port.ts`
- `api/src/orders/application/ports/order-store.port.ts`
- `api/src/orders/application/ports/order-maintenance.port.ts`
- `api/src/orders/infrastructure/aws/orders-aws.config.ts`
- `api/src/orders/infrastructure/aws/dynamo-document-client.ts`
- `api/src/orders/adapters/outbound/order-record.ts`
- `api/src/orders/adapters/outbound/dynamo-product-catalog.ts`
- `api/src/orders/adapters/inbound/http-contracts.ts`
- `api/src/orders/infrastructure/http/orders.router.ts`
- `api/src/orders/infrastructure/http/error-middleware.ts`
- `api/src/app.ts`
- `api/src/app.module.ts`
- `api/src/main.ts`
- `api/src/orders/application/register-order.service.ts`
- `api/src/orders/application/order-management.service.ts`
- `api/src/orders/orders.composition.ts`
- `api/src/orders/adapters/inbound/order-management.http-adapter.ts`
- `api/src/orders/adapters/inbound/register-order.http-adapter.ts`
- `client/src/main.tsx`
- `client/package.json`
- `client/tsconfig.json`
- `client/vite.config.ts`
- `client/index.html`
- `client/src/vite-env.d.ts`
- `client/src/features/orders/model/orders.ts`
- `client/src/features/orders/model/api-error.ts`
- `client/src/features/orders/api/orders-api.port.ts`
- `client/src/features/orders/components/OrderRegistrationForm.tsx`
- `client/src/features/orders/components/OrderManagementPanel.tsx`
- `client/src/features/orders/api/http-orders-api.ts`
- `client/src/features/orders/orders-api.config.ts`
- `client/src/features/orders/useOrders.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/variables.tf`
- `infra/environments/dev/terraform.tfvars`
- `infra/terraform.tfvars.example`
- `infra/modules/orders-storage/main.tf`
- `infra/modules/orders-storage/variables.tf`
- `infra/modules/orders-storage/iam.tf`
- `infra/modules/orders-storage/outputs.tf`
- `infra/seed/products.json`
- `infra/README.md`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/config` (presente)
- `api/src/shared` (presente)
- `api/src/scripts` (ausente)
- `api/src/orders` (presente)
- `api/src/orders/domain` (presente)
- `api/src/orders/application` (presente)
- `api/src/orders/application/commands` (presente)
- `api/src/orders/application/models` (presente)
- `api/src/orders/application/ports` (presente)
- `api/src/orders/adapters` (presente)
- `api/src/orders/adapters/inbound` (presente)
- `api/src/orders/adapters/outbound` (presente)
- `api/src/orders/infrastructure` (presente)
- `api/src/orders/infrastructure/aws` (presente)
- `api/src/orders/infrastructure/http` (presente)
- `client` (presente)
- `client/src` (presente)
- `client/src/features` (presente)
- `client/src/features/orders` (presente)
- `client/src/features/orders/api` (presente)
- `client/src/features/orders/components` (presente)
- `client/src/features/orders/model` (presente)
- `infra` (presente)
- `infra/.` (ausente)
- `infra/modules` (presente)
- `infra/modules/orders-storage` (presente)
- `infra/seed` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Puertos y adaptadores organizados por la capacidad orders: dominio y aplicación sin dependencias de Express ni AWS, adaptadores HTTP de entrada, adaptadores DynamoDB de salida y composición de dependencias en un único módulo. Las escrituras usan condiciones de DynamoDB y concurrencia optimista.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e c1-2)
- Mision: Gestionar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
