# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/orders/adapters/inbound/register-order.http-adapter.ts` — La pieza p3 (adaptación HTTP y mapeo de resultados sin duplicar reglas de negocio, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/adapters/inbound/order-management.http-adapter.ts` — La pieza p7 (diseño de endpoints de consulta y mutación con errores HTTP consistentes, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/orders/adapters/outbound/dynamo-product-catalog.ts` — La fase "Crear endpoint para registrar ordenes" ya venia resuelta por el codigo base: este archivo pasa a ser el ejercicio.
- `api/src/orders/infrastructure/aws/dynamo-document-client.ts` — La fase "Versionar la infraestructura con Terraform" ya venia resuelta por el codigo base: este archivo pasa a ser el ejercicio.
- `client/src/features/orders/components/OrderRegistrationForm.tsx` — La pieza p4 (estado de formulario React y manejo de respuestas de una API, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/components/OrderManagementPanel.tsx` — La pieza p8 (gestión de estado remoto en React y resolución de conflictos desde la interfaz, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Archivos que la arquitectura del reto declara y no estan

Creálos con implementacion real, en la capa que les corresponde:

- `api/src/orders/adapters/inbound/http-error.ts`

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/orders/infrastructure/http/orders.router.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/orders/infrastructure/http/orders.router.ts` — `Router.post`: Se invoca `post` sobre `Router`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/orders/infrastructure/http/orders.router.ts` — `Router.put`: Se invoca `put` sobre `Router`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/orders/infrastructure/http/orders.router.ts` — `Router.delete`: Se invoca `delete` sobre `Router`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/orders/infrastructure/http/error-middleware.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.ts` — `Request.header`: Se invoca `header` sobre `Request`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.ts` — `Response.setHeader`: Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.ts` — `Response.on`: Se invoca `on` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/features/orders/api/http-orders-api.ts` — `ResolvedHttpSettings.fetcher`: Se invoca `fetcher` sobre `ResolvedHttpSettings`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-storage init -backend=false && terraform validate && terraform -chdir=modules/orders-storage validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e c1-2)

### Misión / candidato
Gestionar ordenes

### Reto
- Tema: Persistir ordenes en DynamoDB desde la interfaz
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de operaciones CRUD de ordenes en DynamoDB
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Crear endpoint para registrar ordenes — objetivo: Implementar un endpoint que permita registrar nuevas ordenes en DynamoDB. — entregable (NO resolver): Endpoint funcional que registra ordenes en DynamoDB con validaciones de duplicidad y disponibilidad de productos.
- Fase 2: Implementar endpoints para actualizar y eliminar ordenes — objetivo: Agregar endpoints para actualizar y eliminar ordenes en DynamoDB. — entregable (NO resolver): Endpoints funcionales para actualizar y eliminar ordenes en DynamoDB con validaciones apropiadas.
- Fase 3: Versionar la infraestructura con Terraform — objetivo: Versionar la infraestructura utilizada para el almacenamiento de ordenes en DynamoDB. — entregable (NO resolver): La configuración Terraform de la tabla de ordenes y su documentación quedan versionadas como artefactos de apoyo del componente infra; la práctica evaluable se reancla a un contrato ejecutable en api que comprueba que el esquema aprovisionado satisface las necesidades de persistencia.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "vitest run"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@types/cors": "2.8.19",
    "cors": "2.8.6",
    "express": "4.22.3",
    "tsx": "4.23.16",
    "vitest": "5.1.2",
    "zod": "4.6.7"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  },
  "infrastructure": {
    "tool": "terraform",
    "resource": "aws_dynamodb_table",
    "hash_key": "orderId"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: api/src/config/environment.ts ===
import type { LogLevel } from '../shared/logger';

export type NodeEnvironment = 'development' | 'test' | 'production';

export interface AwsEnvironment {
  readonly region: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
}

export interface CorsEnvironment {
  readonly origins: readonly string[];
  readonly credentials: boolean;
}

export interface AppEnvironment {
  readonly nodeEnv: NodeEnvironment;
  readonly isDevelopment: boolean;
  readonly isTest: boolean;
  readonly isProduction: boolean;
  readonly port: number;
  readonly logLevel: LogLevel;
  readonly serviceName: string;
  readonly awsRegion: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly corsOrigin: string;
  readonly corsOrigins: readonly string[];
  readonly aws: AwsEnvironment;
  readonly dynamodb: AwsEnvironment;
  readonly cors: CorsEnvironment;
}

export type Environment = AppEnvironment;
export type EnvironmentConfig = AppEnvironment;

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_ORDERS_TABLE = 'orders';
const DEFAULT_PRODUCTS_TABLE = 'products';
const DEFAULT_LOCAL_DYNAMODB_ENDPOINT = 'http://localhost:8000';

function firstValue(source: NodeJS.ProcessEnv, keys: readonly string[]): string | undefined {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function parseNodeEnvironment(value: string | undefined): NodeEnvironment {
  if (value === 'production' || value === 'test' || value === 'development') {
    return value;
  }
  return 'development';
}

function parsePort(value: string | undefined): number {
  if (value === undefined) {
    return DEFAULT_PORT;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65_535 ? parsed : DEFAULT_PORT;
}

function parseLogLevel(value: string | undefined): LogLevel {
  const normalized = value?.toLowerCase();
  if (
    normalized === 'debug' ||
    normalized === 'info' ||
    normalized === 'warn' ||
    normalized === 'error' ||
    normalized === 'silent'
  ) {
    return normalized;
  }
  return 'info';
}

function parseEndpoint(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString().replace(/\/$/, '') : undefined;
  } catch {
    return undefined;
  }
}

function parseCorsOrigins(value: string | undefined): string[] {
  if (value === undefined || value.trim() === '*') {
    return ['*'];
  }

  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? origins : ['*'];
}

function parseTableName(value: string | undefined, fallback: string): string {
  if (value === undefined) {
    return fallback;
  }

  const normalized = value.trim();
  return /^[A-Za-z0-9_.-]{3,255}$/.test(normalized) ? normalized : fallback;
}

/**
 * Construye una configuración tolerante a entornos incompletos.
 *
 * Las credenciales no se leen aquí: las resuelve la cadena estándar del SDK de AWS.
 * Los valores locales permiten arrancar el proceso aunque DynamoDB todavía no esté disponible.
 */
export function loadEnvironment(source: NodeJS.ProcessEnv = process.env): AppEnvironment {
  const nodeEnv = parseNodeEnvironment(firstValue(source, ['NODE_ENV']));
  const isProduction = nodeEnv === 'production';
  const region =
    firstValue(source, ['AWS_REGION', 'AWS_DEFAULT_REGION']) ?? DEFAULT_REGION;
  const ordersTableName = parseTableName(
    firstValue(source, [
      'ORDERS_TABLE_NAME',
      'ORDERS_TABLE',
      'DYNAMODB_ORDERS_TABLE',
      'DYNAMODB_TABLE_NAME',
    ]),
    DEFAULT_ORDERS_TABLE,
  );
  const productsTableName = parseTableName(
    firstValue(source, ['PRODUCTS_TABLE_NAME', 'PRODUCTS_TABLE', 'DYNAMODB_PRODUCTS_TABLE']),
    DEFAULT_PRODUCTS_TABLE,
  );
  const configuredEndpoint = firstValue(source, [
    'DYNAMODB_ENDPOINT',
    'DYNAMODB_LOCAL_ENDPOINT',
    'AWS_ENDPOINT_URL_DYNAMODB',
  ]);
  const dynamoDbEndpoint =
    parseEndpoint(configuredEndpoint) ??
    (isProduction ? undefined : DEFAULT_LOCAL_DYNAMODB_ENDPOINT);
  const corsOrigins = parseCorsOrigins(
    firstValue(source, ['CORS_ORIGINS', 'CORS_ORIGIN']),
  );
  const corsOrigin = corsOrigins.includes('*') ? '*' : corsOrigins.join(',');
  const aws: AwsEnvironment = {
    region,
    dynamoDbEndpoint,
    dynamodbEndpoint: dynamoDbEndpoint,
    ordersTableName,
    productsTableName,
  };

  return {
    nodeEnv,
    isDevelopment: nodeEnv === 'development',
    isTest: nodeEnv === 'test',
    isProduction,
    port: parsePort(firstValue(source, ['PORT'])),
    logLevel: parseLogLevel(firstValue(source, ['LOG_LEVEL'])),
    serviceName: firstValue(source, ['SERVICE_NAME']) ?? 'orders-api',
    awsRegion: region,
    dynamoDbEndpoint,
    dynamodbEndpoint: dynamoDbEndpoint,
    ordersTableName,
    productsTableName,
    corsOrigin,
    corsOrigins,
    aws,
    dynamodb: aws,
    cors: {
      origins: corsOrigins,
      credentials: !corsOrigins.includes('*'),
    },
  };
}

export const environment = loadEnvironment();

export function getEnvironment(): AppEnvironment {
  return environment;
}

export const validateEnvironment = loadEnvironment;

export default environment;

// === ARCHIVO: api/src/shared/logger.ts ===
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'silent';
export type LogContext = Record<string, unknown>;

interface NormalizedLogArguments {
  readonly message: string;
  readonly context: LogContext;
  readonly error?: unknown;
}

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
};

const SENSITIVE_KEY_PATTERN =
  /(authorization|cookie|password|passwd|secret|token|credential|api[-_]?key|access[-_]?key|session[-_]?key)/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitize(value: unknown, depth = 0, seen = new WeakSet<object>()): unknown {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : String(value);
  }

  if (typeof value === 'bigint') {
    return value.toString();
  }

  if (typeof value === 'undefined') {
    return undefined;
  }

  if (typeof value === 'function') {
    return `[Function ${value.name || 'anonymous'}]`;
  }

  if (typeof value === 'symbol') {
    return value.toString();
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
  }

  if (value instanceof Error) {
    if (seen.has(value)) {
      return '[Circular]';
    }
    seen.add(value);

    const serialized: Record<string, unknown> = {
      name: value.name,
      message: value.message,
    };

    if (value.stack) {
      serialized.stack = value.stack;
    }

    for (const [key, nestedValue] of Object.entries(value)) {
      serialized[key] = SENSITIVE_KEY_PATTERN.test(key)
        ? '[REDACTED]'
        : sanitize(nestedValue, depth + 1, seen);
    }

    return serialized;
  }

  if (depth >= 4) {
    return '[Truncated]';
  }

  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((entry) => sanitize(entry, depth + 1, seen));
  }

  const serialized: Record<string, unknown> = {};
  for (const [key, nestedValue] of Object.entries(value)) {
    serialized[key] = SENSITIVE_KEY_PATTERN.test(key)
      ? '[REDACTED]'
      : sanitize(nestedValue, depth + 1, seen);
  }
  return serialized;
}

function sanitizeContext(context: LogContext): LogContext {
  const sanitized = sanitize(context);
  return isRecord(sanitized) ? sanitized : {};
}

function normalizeLogArguments(
  first: string | Error | LogContext,
  second?: unknown,
  third?: LogContext,
): NormalizedLogArguments {
  if (typeof first === 'string') {
    if (second instanceof Error) {
      return { message: first, context: third ?? {}, error: second };
    }

    if (isRecord(second)) {
      return {
        message: first,
        context: { ...second, ...(third ?? {}) },
      };
    }

    return { message: first, context: third ?? {} };
  }

  if (first instanceof Error) {
    return {
      message: typeof second === 'string' ? second : first.message,
      context: third ?? (isRecord(second) ? second : {}),
      error: first,
    };
  }

  if (typeof second === 'string') {
    return {
      message: second,
      context: { ...first, ...(third ?? {}) },
    };
  }

  if (second instanceof Error) {
    return {
      message: second.message,
      context: first,
      error: second,
    };
  }

  return { message: 'Application log', context: first };
}

function resolveLogLevel(value: string | undefined): LogLevel {
  const normalized = value?.toLowerCase();
  if (
    normalized === 'debug' ||
    normalized === 'info' ||
    normalized === 'warn' ||
    normalized === 'error' ||
    normalized === 'silent'
  ) {
    return normalized;
  }
  return 'info';
}

/**
 * Logger JSON de una línea por evento, apto para stdout/stderr de contenedores.
 * Admite tanto logger.info('mensaje', contexto) como logger.info(contexto, 'mensaje').
 */
export class Logger {
  public readonly level: LogLevel;
  private readonly bindings: LogContext;

  constructor(bindings: LogContext | string = {}, level?: LogLevel) {
    this.bindings = typeof bindings === 'string' ? { context: bindings } : { ...bindings };
    this.level = level ?? resolveLogLevel(process.env.LOG_LEVEL);
  }

  child(bindings: LogContext | string): Logger {
    const childBindings = typeof bindings === 'string' ? { context: bindings } : bindings;
    return new Logger({ ...this.bindings, ...childBindings }, this.level);
  }

  isLevelEnabled(level: LogLevel): boolean {
    if (level === 'silent' || this.level === 'silent') {
      return false;
    }
    return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[this.level];
  }

  debug(message: string, context?: LogContext): void;
  debug(context: LogContext, message: string): void;
  debug(first: string | LogContext, second?: string | LogContext): void {
    const normalized = normalizeLogArguments(first, second);
    this.write('debug', normalized.message, normalized.context, normalized.error);
  }

  info(message: string, context?: LogContext): void;
  info(context: LogContext, message: string): void;
  info(first: string | LogContext, second?: string | LogContext): void {
    const normalized = normalizeLogArguments(first, second);
    this.write('info', normalized.message, normalized.context, normalized.error);
  }

  warn(message: string, context?: LogContext): void;
  warn(context: LogContext, message: string): void;
  warn(first: string | LogContext, second?: string | LogContext): void {
    const normalized = normalizeLogArguments(first, second);
    this.write('warn', normalized.message, normalized.context, normalized.error);
  }

  error(message: string, error?: unknown, context?: LogContext): void;
  error(error: Error, message?: string, context?: LogContext): void;
  error(context: LogContext, message: string): void;
  error(first: string | Error | LogContext, second?: unknown, third?: LogContext): void {
    const normalized = normalizeLogArguments(first, second, third);
    this.write('error', normalized.message, normalized.context, normalized.error);
  }

  private write(
    level: Exclude<LogLevel, 'silent'>,
    message: string,
    context: LogContext,
    error?: unknown,
  ): void {
    if (!this.isLevelEnabled(level)) {
      return;
    }

    const payload: Record<string, unknown> = {
      ...sanitizeContext(this.bindings),
      ...sanitizeContext(context),
      timestamp: new Date().toISOString(),
      level,
      message,
    };

    if (error !== undefined) {
      payload.error = sanitize(error);
    }

    const line = `${JSON.stringify(payload)}\n`;
    if (level === 'warn' || level === 'error') {
      process.stderr.write(line);
      return;
    }
    process.stdout.write(line);
  }
}

export { Logger as StructuredLogger };

export function createLogger(bindings: LogContext | string = {}, level?: LogLevel): Logger {
  return new Logger(bindings, level);
}

export const logger = createLogger({
  service: process.env.SERVICE_NAME ?? 'orders-api',
});

export default logger;

// === ARCHIVO: api/src/shared/async-handler.ts ===
import type { NextFunction, Request, RequestHandler, Response } from 'express';

export type AsyncRouteHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => Promise<unknown> | unknown;

export type AsyncRequestHandler = AsyncRouteHandler;

/**
 * Envuelve un handler asíncrono de Express 4 y entrega cualquier rechazo al pipeline
 * de errores. También captura excepciones síncronas para que ambos caminos terminen
 * en el mismo middleware, sin dejar promesas rechazadas sin manejar.
 */
export function asyncHandler(handler: AsyncRouteHandler): RequestHandler {
  if (typeof handler !== 'function') {
    throw new TypeError('asyncHandler requires a route handler function.');
  }

  return function asyncHandledRoute(
    request: Request,
    response: Response,
    next: NextFunction,
  ): void {
    try {
      const result = handler(request, response, next);
      void Promise.resolve(result).catch((error: unknown) => {
        next(error);
      });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export const wrapAsync = asyncHandler;
export const asyncMiddleware = asyncHandler;

export default asyncHandler;

// === ARCHIVO: api/src/orders/domain/order-errors.ts ===
export interface SerializedDomainError {
  code: string;
  message: string;
  details?: string[];
}

/**
 * Error base con metadatos suficientes para que el adaptador HTTP construya
 * una respuesta estable sin exponer excepciones del SDK ni detalles internos.
 */
export class OrderDomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly httpStatus: number;
  public readonly status: number;
  public readonly details: string[];

  protected constructor(
    code: string,
    message: string,
    statusCode: number,
    details: readonly string[] = [],
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.httpStatus = statusCode;
    this.status = statusCode;
    this.details = [...details];

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  toJSON(): SerializedDomainError {
    const body: SerializedDomainError = {
      code: this.code,
      message: this.message,
    };

    if (this.details.length > 0) {
      body.details = [...this.details];
    }

    return body;
  }

  toErrorBody(): SerializedDomainError {
    return this.toJSON();
  }
}

export class InvalidOrderError extends OrderDomainError {
  constructor(message: string, details: readonly string[] = []) {
    super('INVALID_ORDER', message, 400, details);
  }
}

export class DuplicateOrderError extends OrderDomainError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super('ORDER_ALREADY_EXISTS', `Order ${orderId} already exists.`, 409);
    this.orderId = orderId;
  }
}

export class OrderNotFoundError extends OrderDomainError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super('ORDER_NOT_FOUND', `Order ${orderId} was not found.`, 404);
    this.orderId = orderId;
  }
}

export class InvalidProductError extends OrderDomainError {
  constructor(message: string, details: readonly string[] = []) {
    super('INVALID_PRODUCT', message, 400, details);
  }
}

export class ProductNotFoundError extends OrderDomainError {
  public readonly productId: string;

  constructor(productId: string) {
    super('PRODUCT_NOT_FOUND', `Product ${productId} does not exist in the catalog.`, 422);
    this.productId = productId;
  }
}

export class ProductUnavailableError extends OrderDomainError {
  public readonly productId: string;

  constructor(productId: string) {
    super('PRODUCT_UNAVAILABLE', `Product ${productId} is not available for ordering.`, 422);
    this.productId = productId;
  }
}

export class InsufficientStockError extends OrderDomainError {
  public readonly productId: string;
  public readonly requestedQuantity: number;
  public readonly availableStock: number;

  constructor(productId: string, requestedQuantity: number, availableStock: number) {
    super(
      'INSUFFICIENT_STOCK',
      `Product ${productId} does not have enough stock for the requested quantity.`,
      422,
      [
        `Requested quantity: ${requestedQuantity}.`,
        `Available stock: ${availableStock}.`,
      ],
    );
    this.productId = productId;
    this.requestedQuantity = requestedQuantity;
    this.availableStock = availableStock;
  }
}

export class OrderVersionConflictError extends OrderDomainError {
  public readonly orderId: string;
  public readonly expectedVersion: number;
  public readonly currentVersion?: number;

  constructor(orderId: string, expectedVersion: number, currentVersion?: number) {
    const versionDetail =
      currentVersion === undefined ? '' : ` Current version is ${currentVersion}.`;
    super(
      'ORDER_VERSION_CONFLICT',
      `Order ${orderId} was modified by another operation.${versionDetail}`,
      409,
    );
    this.orderId = orderId;
    this.expectedVersion = expectedVersion;
    this.currentVersion = currentVersion;
  }
}

export class OrderStorageError extends OrderDomainError {
  public readonly cause?: unknown;

  constructor(message = 'Order storage is temporarily unavailable.', cause?: unknown) {
    super('ORDER_STORAGE_UNAVAILABLE', message, 503);
    this.cause = cause;
  }
}

export {
  DuplicateOrderError as OrderAlreadyExistsError,
  OrderVersionConflictError as VersionConflictError,
  OrderVersionConflictError as OptimisticLockError,
  ProductUnavailableError as InventoryUnavailableError,
  OrderStorageError as PersistenceUnavailableError,
};

// === ARCHIVO: api/src/orders/domain/product.ts ===
import {
  InsufficientStockError,
  InvalidProductError,
  ProductUnavailableError,
} from './order-errors';

export interface ProductSnapshot {
  productId: string;
  name: string;
  unitPrice: number;
  availableStock: number;
  active: boolean;
  currency: string;
}

export interface ProductInput {
  productId?: string;
  id?: string;
  sku?: string;
  name?: string;
  unitPrice?: number;
  price?: number;
  availableStock?: number;
  stock?: number;
  stockQuantity?: number;
  active?: boolean;
  isActive?: boolean;
  currency?: string;
}

function normalizeIdentifier(value: string | undefined, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidProductError(`${field} is required.`);
  }

  const normalized = value.trim();
  if (normalized.length > 128) {
    throw new InvalidProductError(`${field} cannot exceed 128 characters.`);
  }
  return normalized;
}

function normalizeName(value: string | undefined, fallback: string): string {
  const normalized = (value ?? fallback).trim();
  if (normalized.length === 0 || normalized.length > 200) {
    throw new InvalidProductError('Product name must contain between 1 and 200 characters.');
  }
  return normalized;
}

function normalizePrice(value: number): number {
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000_000) {
    throw new InvalidProductError('Product unit price must be a finite non-negative amount.');
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeStock(value: number): number {
  if (!Number.isInteger(value) || value < 0 || value > 1_000_000_000) {
    throw new InvalidProductError('Product stock must be a non-negative integer.');
  }
  return value;
}

function normalizeQuantity(value: number): number {
  if (!Number.isInteger(value) || value <= 0 || value > 1_000_000) {
    throw new InvalidProductError('Quantity must be a positive integer no greater than 1000000.');
  }
  return value;
}

function normalizeCurrency(value: string): string {
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidProductError('Product currency must be a three-letter ISO code.');
  }
  return normalized;
}

/**
 * Producto del catálogo e inventario. El agregado de pedidos solo necesita
 * su identificador, precio y disponibilidad; las mutaciones de stock devuelven
 * una nueva instancia para mantener el modelo predecible.
 */
export class Product {
  private readonly _productId: string;
  private readonly _name: string;
  private readonly _unitPrice: number;
  private readonly _availableStock: number;
  private readonly _active: boolean;
  private readonly _currency: string;

  private constructor(snapshot: ProductSnapshot) {
    this._productId = snapshot.productId;
    this._name = snapshot.name;
    this._unitPrice = snapshot.unitPrice;
    this._availableStock = snapshot.availableStock;
    this._active = snapshot.active;
    this._currency = snapshot.currency;
  }

  static create(input: ProductInput): Product {
    const productId = normalizeIdentifier(
      input.productId ?? input.id ?? input.sku,
      'productId',
    );
    const snapshot: ProductSnapshot = {
      productId,
      name: normalizeName(input.name, productId),
      unitPrice: normalizePrice(input.unitPrice ?? input.price ?? 0),
      availableStock: normalizeStock(
        input.availableStock ?? input.stock ?? input.stockQuantity ?? 0,
      ),
      active: input.active ?? input.isActive ?? true,
      currency: normalizeCurrency(input.currency ?? 'USD'),
    };

    return new Product(snapshot);
  }

  static reconstitute(input: ProductInput): Product {
    return Product.create(input);
  }

  static fromPersistence(input: ProductInput): Product {
    return Product.create(input);
  }

  static from(input: ProductInput): Product {
    return Product.create(input);
  }

  get productId(): string {
    return this._productId;
  }

  get id(): string {
    return this._productId;
  }

  get sku(): string {
    return this._productId;
  }

  get name(): string {
    return this._name;
  }

  get unitPrice(): number {
    return this._unitPrice;
  }

  get price(): number {
    return this._unitPrice;
  }

  get availableStock(): number {
    return this._availableStock;
  }

  get stock(): number {
    return this._availableStock;
  }

  get stockQuantity(): number {
    return this._availableStock;
  }

  get quantityAvailable(): number {
    return this._availableStock;
  }

  get active(): boolean {
    return this._active;
  }

  get isActive(): boolean {
    return this._active;
  }

  get currency(): string {
    return this._currency;
  }

  hasStock(quantity: number): boolean {
    return (
      Number.isInteger(quantity) &&
      quantity > 0 &&
      this._active &&
      this._availableStock >= quantity
    );
  }

  canFulfill(quantity: number): boolean {
    return this.hasStock(quantity);
  }

  assertAvailable(quantity: number): void {
    const requested = normalizeQuantity(quantity);
    if (!this._active) {
      throw new ProductUnavailableError(this._productId);
    }
    if (this._availableStock < requested) {
      throw new InsufficientStockError(
        this._productId,
        requested,
        this._availableStock,
      );
    }
  }

  reserve(quantity: number): Product {
    this.assertAvailable(quantity);
    return new Product({
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: this._availableStock - quantity,
      active: this._active,
      currency: this._currency,
    });
  }

  release(quantity: number): Product {
    const released = normalizeQuantity(quantity);
    return new Product({
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: normalizeStock(this._availableStock + released),
      active: this._active,
      currency: this._currency,
    });
  }

  withAvailableStock(availableStock: number): Product {
    return new Product({
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: normalizeStock(availableStock),
      active: this._active,
      currency: this._currency,
    });
  }

  toPrimitives(): ProductSnapshot {
    return {
      productId: this._productId,
      name: this._name,
      unitPrice: this._unitPrice,
      availableStock: this._availableStock,
      active: this._active,
      currency: this._currency,
    };
  }

  toSnapshot(): ProductSnapshot {
    return this.toPrimitives();
  }

  toJSON(): ProductSnapshot {
    return this.toPrimitives();
  }
}

export default Product;

// === ARCHIVO: api/src/orders/domain/order.ts ===
import {
  InvalidOrderError,
  OrderVersionConflictError,
  ProductNotFoundError,
} from './order-errors';

export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export const ORDER_STATUSES = Object.values(ORDER_STATUS);

export type OrderStatus =
  | (typeof ORDER_STATUSES)[number]
  | (string & Record<never, never>);

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderItemView {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderItemDraft extends OrderItemInput {
  unitPrice?: number;
  price?: number;
  lineTotal?: number;
}

export interface OrderProduct {
  readonly productId: string;
  readonly unitPrice: number;
  assertAvailable?(quantity: number): void;
}

export interface OrderSnapshot {
  orderId: string;
  customerId: string;
  items: OrderItemView[];
  total: number;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSnapshotInput {
  orderId: string;
  customerId: string;
  items: Array<OrderItemView | OrderItem>;
  total?: number;
  currency?: string;
  status?: string;
  version?: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface CreateOrderInput {
  orderId: string;
  customerId: string;
  items: readonly OrderItemDraft[];
  products?: readonly OrderProduct[];
  currency?: string;
  status?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface UpdateOrderInput {
  customerId: string;
  items: readonly OrderItemDraft[];
  status: string;
  expectedVersion: number;
  updatedAt?: string | Date;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeIdentifier(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`${field} is required.`);
  }

  const normalized = value.trim();
  if (normalized.length > 128) {
    throw new InvalidOrderError(`${field} cannot exceed 128 characters.`);
  }
  return normalized;
}

function normalizeQuantity(value: unknown, field = 'quantity'): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value <= 0 ||
    value > 1_000_000
  ) {
    throw new InvalidOrderError(`${field} must be a positive integer no greater than 1000000.`);
  }
  return value;
}

function normalizeUnitPrice(value: unknown, field = 'unitPrice'): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 1_000_000_000
  ) {
    throw new InvalidOrderError(`${field} must be a finite non-negative amount.`);
  }
  return roundMoney(value);
}

function normalizeCurrency(value: string | undefined): string {
  const normalized = (value ?? 'USD').trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError('currency must be a three-letter ISO code.');
  }
  return normalized;
}

function normalizeStatus(value: string | undefined): OrderStatus {
  const normalized = (value ?? ORDER_STATUS.PENDING).trim().toUpperCase().replace(/\s+/g, '_');
  if (!/^[A-Z0-9_-]{1,40}$/.test(normalized)) {
    throw new InvalidOrderError('status must contain between 1 and 40 valid characters.');
  }
  return normalized;
}

function normalizeVersion(value: number | undefined): number {
  const version = value ?? 1;
  if (!Number.isInteger(version) || version < 1) {
    throw new InvalidOrderError('version must be a positive integer.');
  }
  return version;
}

function normalizeTimestamp(
  value: string | Date | undefined,
  field: string,
  fallback?: Date,
): string {
  if (value === undefined) {
    return (fallback ?? new Date()).toISOString();
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new InvalidOrderError(`${field} must be a valid ISO date.`);
  }
  return date.toISOString();
}

export function calculateLineTotal(quantity: number, unitPrice: number): number {
  return roundMoney(normalizeQuantity(quantity) * normalizeUnitPrice(unitPrice));
}

export function calculateOrderTotal(
  items: readonly Pick<OrderItemView, 'quantity' | 'unitPrice'>[],
): number {
  const total = items.reduce(
    (sum, item) => sum + calculateLineTotal(item.quantity, item.unitPrice),
    0,
  );
  return roundMoney(total);
}

/**
 * Línea de pedido inmutable. El subtotal siempre se deriva de cantidad y precio;
 * un subtotal recibido desde el cliente nunca se utiliza como fuente de verdad.
 */
export class OrderItem implements OrderItemView {
  public readonly productId: string;
  public readonly quantity: number;
  public readonly unitPrice: number;
  public readonly lineTotal: number;

  constructor(input: OrderItemDraft);
  constructor(productId: string, quantity: number, unitPrice: number);
  constructor(
    inputOrProductId: OrderItemDraft | string,
    quantity?: number,
    unitPrice?: number,
  ) {
    const input: OrderItemDraft =
      typeof inputOrProductId === 'string'
        ? {
            productId: inputOrProductId,
            quantity: quantity ?? 0,
            unitPrice: unitPrice ?? 0,
          }
        : inputOrProductId;

    this.productId = normalizeIdentifier(input.productId, 'productId');
    this.quantity = normalizeQuantity(input.quantity);
    this.unitPrice = normalizeUnitPrice(input.unitPrice ?? input.price);
    this.lineTotal = roundMoney(this.quantity * this.unitPrice);
  }

  static create(input: OrderItemDraft): OrderItem {
    return new OrderItem(input);
  }

  static from(input: OrderItemDraft): OrderItem;
  static from(productId: string, quantity: number, unitPrice: number): OrderItem;
  static from(
    inputOrProductId: OrderItemDraft | string,
    quantity?: number,
    unitPrice?: number,
  ): OrderItem {
    return typeof inputOrProductId === 'string'
      ? new OrderItem(inputOrProductId, quantity ?? 0, unitPrice ?? 0)
      : new OrderItem(inputOrProductId);
  }

  get total(): number {
    return this.lineTotal;
  }

  toPrimitives(): OrderItemView {
    return {
      productId: this.productId,
      quantity: this.quantity,
      unitPrice: this.unitPrice,
      lineTotal: this.lineTotal,
    };
  }

  toJSON(): OrderItemView {
    return this.toPrimitives();
  }
}

export { OrderItem as OrderLine };

function resolveOrderItems(
  inputs: readonly OrderItemDraft[],
  products?: readonly OrderProduct[],
): OrderItem[] {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new InvalidOrderError('An order must contain at least one item.');
  }
  if (inputs.length > 100) {
    throw new InvalidOrderError('An order cannot contain more than 100 items.');
  }

  const productIds = new Set<string>();

  return inputs.map((input, index) => {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError(`items[${index}] must be an object.`);
    }

    const productId = normalizeIdentifier(
      input.productId,
      `items[${index}].productId`,
    );
    if (productIds.has(productId)) {
      throw new InvalidOrderError(`Product ${productId} appears more than once in the order.`);
    }
    productIds.add(productId);

    const quantity = normalizeQuantity(input.quantity, `items[${index}].quantity`);
    const product = products?.find((candidate) => candidate.productId === productId);

    if (products !== undefined && product === undefined) {
      throw new ProductNotFoundError(productId);
    }

    product?.assertAvailable?.(quantity);

    const unitPrice = input.unitPrice ?? input.price ?? product?.unitPrice;
    if (unitPrice === undefined) {
      if (product === undefined) {
        throw new ProductNotFoundError(productId);
      }
      throw new InvalidOrderError(`A server-side price is required for product ${productId}.`);
    }

    return new OrderItem(productId, quantity, unitPrice);
  });
}

/**
 * Agregado Order. Mantiene invariantes de líneas, importes, moneda y versión.
 * Las operaciones de actualización devuelven una nueva instancia con version + 1;
 * la condición física de concurrencia se aplica después en el adaptador DynamoDB.
 */
export class Order {
  private readonly _orderId: string;
  private readonly _customerId: string;
  private readonly _items: OrderItem[];
  private readonly _total: number;
  private readonly _currency: string;
  private readonly _status: OrderStatus;
  private readonly _version: number;
  private readonly _createdAt: string;
  private readonly _updatedAt: string;

  private constructor(snapshot: OrderSnapshot) {
    this._orderId = normalizeIdentifier(snapshot.orderId, 'orderId');
    this._customerId = normalizeIdentifier(snapshot.customerId, 'customerId');
    this._items = resolveOrderItems(snapshot.items);
    this._currency = normalizeCurrency(snapshot.currency);
    this._status = normalizeStatus(snapshot.status);
    this._version = normalizeVersion(snapshot.version);
    this._createdAt = normalizeTimestamp(snapshot.createdAt, 'createdAt');
    this._updatedAt = normalizeTimestamp(snapshot.updatedAt, 'updatedAt');
    this._total = calculateOrderTotal(this._items);

    const suppliedTotal = normalizeUnitPrice(snapshot.total, 'total');
    if (Math.abs(suppliedTotal - this._total) > 0.009) {
      throw new InvalidOrderError('The supplied total does not match the order items.');
    }
  }

  static create(input: CreateOrderInput): Order {
    const items = resolveOrderItems(input.items, input.products);
    const total = calculateOrderTotal(items);
    const createdAt = normalizeTimestamp(input.createdAt, 'createdAt');
    const updatedAt = normalizeTimestamp(
      input.updatedAt,
      'updatedAt',
      new Date(createdAt),
    );

    return new Order({
      orderId: input.orderId,
      customerId: input.customerId,
      items: items.map((item) => item.toPrimitives()),
      total,
      currency: normalizeCurrency(input.currency),
      status: normalizeStatus(input.status),
      version: 1,
      createdAt,
      updatedAt,
    });
  }

  static register(input: CreateOrderInput): Order {
    return Order.create(input);
  }

  static reconstitute(snapshot: OrderSnapshotInput): Order {
    const items = resolveOrderItems(snapshot.items);
    const total = calculateOrderTotal(items);
    const createdAt = normalizeTimestamp(snapshot.createdAt, 'createdAt');

    return new Order({
      orderId: snapshot.orderId,
      customerId: snapshot.customerId,
      items: items.map((item) => item.toPrimitives()),
      total: snapshot.total ?? total,
      currency: normalizeCurrency(snapshot.currency),
      status: normalizeStatus(snapshot.status),
      version: normalizeVersion(snapshot.version),
      createdAt,
      updatedAt: normalizeTimestamp(
        snapshot.updatedAt,
        'updatedAt',
        new Date(createdAt),
      ),
    });
  }

  static fromPersistence(snapshot: OrderSnapshotInput): Order {
    return Order.reconstitute(snapshot);
  }

  static fromSnapshot(snapshot: OrderSnapshotInput): Order {
    return Order.reconstitute(snapshot);
  }

  static rehydrate(snapshot: OrderSnapshotInput): Order {
    return Order.reconstitute(snapshot);
  }

  static calculateTotal(items: readonly Pick<OrderItemView, 'quantity' | 'unitPrice'>[]): number {
    return calculateOrderTotal(items);
  }

  get orderId(): string {
    return this._orderId;
  }

  get id(): string {
    return this._orderId;
  }

  get customerId(): string {
    return this._customerId;
  }

  get items(): OrderItem[] {
    return this._items.map((item) => OrderItem.from(item.toPrimitives()));
  }

  get lines(): OrderItem[] {
    return this.items;
  }

  get total(): number {
    return this._total;
  }

  get currency(): string {
    return this._currency;
  }

  get status(): OrderStatus {
    return this._status;
  }

  get version(): number {
    return this._version;
  }

  get createdAt(): string {
    return this._createdAt;
  }

  get updatedAt(): string {
    return this._updatedAt;
  }

  assertVersion(expectedVersion: number): void {
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
      throw new InvalidOrderError('expectedVersion must be a positive integer.');
    }
    if (expectedVersion !== this._version) {
      throw new OrderVersionConflictError(
        this._orderId,
        expectedVersion,
        this._version,
      );
    }
  }

  update(input: UpdateOrderInput): Order;
  update(
    customerId: string,
    items: readonly OrderItemDraft[],
    status: string,
    expectedVersion: number,
    updatedAt?: string | Date,
  ): Order;
  update(
    inputOrCustomerId: UpdateOrderInput | string,
    items?: readonly OrderItemDraft[],
    status?: string,
    expectedVersion?: number,
    updatedAt?: string | Date,
  ): Order {
    const input: UpdateOrderInput =
      typeof inputOrCustomerId === 'string'
        ? {
            customerId: inputOrCustomerId,
            items: items ?? [],
            status: status ?? '',
            expectedVersion: expectedVersion ?? 0,
            updatedAt,
          }
        : inputOrCustomerId;

    this.assertVersion(input.expectedVersion);
    const nextItems = resolveOrderItems(input.items);

    return new Order({
      orderId: this._orderId,
      customerId: input.customerId,
      items: nextItems.map((item) => item.toPrimitives()),
      total: calculateOrderTotal(nextItems),
      currency: this._currency,
      status: normalizeStatus(input.status),
      version: this._version + 1,
      createdAt: this._createdAt,
      updatedAt: normalizeTimestamp(input.updatedAt, 'updatedAt'),
    });
  }

  applyUpdate(input: UpdateOrderInput): Order {
    return this.update(input);
  }

  changeStatus(
    status: string,
    expectedVersion: number,
    updatedAt?: string | Date,
  ): Order {
    this.assertVersion(expectedVersion);
    return new Order({
      orderId: this._orderId,
      customerId: this._customerId,
      items: this._items.map((item) => item.toPrimitives()),
      total: this._total,
      currency: this._currency,
      status: normalizeStatus(status),
      version: this._version + 1,
      createdAt: this._createdAt,
      updatedAt: normalizeTimestamp(updatedAt, 'updatedAt'),
    });
  }

  toPrimitives(): OrderSnapshot {
    return {
      orderId: this._orderId,
      customerId: this._customerId,
      items: this._items.map((item) => item.toPrimitives()),
      total: this._total,
      currency: this._currency,
      status: this._status,
      version: this._version,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }

  toSnapshot(): OrderSnapshot {
    return this.toPrimitives();
  }

  toResponse(): OrderSnapshot {
    return this.toPrimitives();
  }

  toJSON(): OrderSnapshot {
    return this.toPrimitives();
  }
}

export default Order;

// === ARCHIVO: api/src/orders/adapters/outbound/dynamo-order-creator.ts ===
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

import type { Order } from '../../domain/order';
import { DuplicateOrderError, OrderStorageError } from '../../domain/order-errors';
import type { DynamoDocumentClient } from '../../infrastructure/aws/dynamo-document-client';
import type { OrdersAwsConfig } from '../../infrastructure/aws/orders-aws.config';
import type { Logger } from '../../../shared/logger';
import type { OrderRecord } from './order-record';
import { toOrderRecord } from './order-record';

export { OrderStorageError as OrderStorageUnavailableError };

export interface DynamoOrderCreatorClient {
  send(command: any): Promise<any>;
}

export interface OrdersLogger {
  debug?(message: string, context?: Record<string, unknown>): void;
  info?(message: string, context?: Record<string, unknown>): void;
  warn?(message: string, context?: Record<string, unknown>): void;
  error?(message: string, error?: unknown, context?: Record<string, unknown>): void;
}

const DEFAULT_ORDERS_TABLE_NAME = 'orders';
const ORDER_RECORD_FIELDS = [
  'orderId',
  'customerId',
  'items',
  'total',
  'currency',
  'status',
  'version',
  'createdAt',
  'updatedAt',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function readNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function readRecordValue(record: OrderRecord, key: string): unknown {
  if (!isRecord(record)) {
    return undefined;
  }

  return (record as unknown as Record<string, unknown>)[key];
}

function resolveOrdersTableName(config: OrdersAwsConfig): string {
  const root = asRecord(config);
  const containers: Record<string, unknown>[] = [
    root,
    asRecord(root.aws),
    asRecord(root.dynamodb),
    asRecord(root.dynamo),
    asRecord(root.tables),
    asRecord(root.tableNames),
    asRecord(root.storage),
    asRecord(root.orders),
  ];
  const keys = ['ordersTableName', 'ordersTable', 'tableName', 'table', 'orders'];

  for (const container of containers) {
    for (const key of keys) {
      const value = readNonEmptyString(container[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return DEFAULT_ORDERS_TABLE_NAME;
}

function isConditionalCheckFailed(error: unknown): boolean {
  const record = asRecord(error);
  const markers = [record.name, record.code, record.__type, record.Code];

  return markers.some(
    (marker) => typeof marker === 'string' && marker.includes('ConditionalCheckFailed'),
  );
}

function buildOrderItem(record: OrderRecord): Record<string, unknown> {
  const item: Record<string, unknown> = { ...asRecord(record) };

  for (const key of ORDER_RECORD_FIELDS) {
    const value = readRecordValue(record, key);
    if (value !== undefined) {
      item[key] = value;
    }
  }

  return item;
}

function createStorageUnavailableError(cause: unknown): OrderStorageError {
  return new OrderStorageError('Order storage is temporarily unavailable.', cause);
}

export class DynamoOrderCreator {
  private readonly client: DynamoOrderCreatorClient;
  private readonly tableName: string;
  private readonly logger?: OrdersLogger;

  constructor(
    client: DynamoDocumentClient | DynamoOrderCreatorClient,
    config: OrdersAwsConfig,
    logger?: Logger | OrdersLogger,
  ) {
    this.client = client as DynamoOrderCreatorClient;
    this.tableName = resolveOrdersTableName(config);
    this.logger = logger as OrdersLogger | undefined;
  }

  async exists(orderId: string): Promise<boolean> {
    const key = orderId.trim();

    try {
      const response = (await this.client.send(
        new GetCommand({
          TableName: this.tableName,
          Key: { orderId: key },
          ConsistentRead: true,
          ProjectionExpression: 'orderId',
        }),
      )) as { Item?: unknown } | undefined;

      return response?.Item !== undefined && response?.Item !== null;
    } catch (error) {
      this.logError('Failed to check order existence in DynamoDB.', error, { orderId: key });
      throw createStorageUnavailableError(error);
    }
  }

  async create(order: Order): Promise<void> {
    const record = toOrderRecord(order);
    const orderId = String(readRecordValue(record, 'orderId') ?? '');
    const item = buildOrderItem(record);

    try {
      await this.client.send(
        new PutCommand({
          TableName: this.tableName,
          Item: item,
          ConditionExpression: 'attribute_not_exists(orderId)',
        }),
      );
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        this.logError('DynamoDB rejected a duplicate order.', error, { orderId });
        throw new DuplicateOrderError(orderId);
      }

      this.logError('Failed to persist order in DynamoDB.', error, { orderId });
      throw createStorageUnavailableError(error);
    }
  }

  private logError(message: string, error: unknown, context: Record<string, unknown>): void {
    try {
      this.logger?.error?.(message, error, context);
    } catch {
      // El registro de fallos nunca debe reemplazar el error de almacenamiento.
    }
  }
}

export default DynamoOrderCreator;

// === ARCHIVO: api/src/orders/adapters/outbound/dynamo-order-store.ts ===
import { DeleteCommand, GetCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

import type { OrderPage } from '../../application/models/order-page';
import type { Order } from '../../domain/order';
import { OrderStorageError, OrderVersionConflictError } from '../../domain/order-errors';
import type { DynamoDocumentClient } from '../../infrastructure/aws/dynamo-document-client';
import type { OrdersAwsConfig } from '../../infrastructure/aws/orders-aws.config';
import type { Logger } from '../../../shared/logger';
import type { OrderRecord } from './order-record';
import { toOrderDomain, toOrderRecord } from './order-record';

export { OrderStorageError as OrderStorageUnavailableError };

export interface DynamoOrderStoreClient {
  send(command: any): Promise<any>;
}

export interface OrdersLogger {
  debug?(message: string, context?: Record<string, unknown>): void;
  info?(message: string, context?: Record<string, unknown>): void;
  warn?(message: string, context?: Record<string, unknown>): void;
  error?(message: string, error?: unknown, context?: Record<string, unknown>): void;
}

const DEFAULT_ORDERS_TABLE_NAME = 'orders';
const DEFAULT_PAGE_LIMIT = 25;
const MAX_PAGE_LIMIT = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function readNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function readRecordValue(record: OrderRecord, key: string): unknown {
  if (!isRecord(record)) {
    return undefined;
  }

  return (record as unknown as Record<string, unknown>)[key];
}

function resolveOrdersTableName(config: OrdersAwsConfig): string {
  const root = asRecord(config);
  const containers: Record<string, unknown>[] = [
    root,
    asRecord(root.aws),
    asRecord(root.dynamodb),
    asRecord(root.dynamo),
    asRecord(root.tables),
    asRecord(root.tableNames),
    asRecord(root.storage),
    asRecord(root.orders),
  ];
  const keys = ['ordersTableName', 'ordersTable', 'tableName', 'table', 'orders'];

  for (const container of containers) {
    for (const key of keys) {
      const value = readNonEmptyString(container[key]);
      if (value !== undefined) {
        return value;
      }
    }
  }

  return DEFAULT_ORDERS_TABLE_NAME;
}

function isConditionalCheckFailed(error: unknown): boolean {
  const record = asRecord(error);
  const markers = [record.name, record.code, record.__type, record.Code];

  return markers.some(
    (marker) => typeof marker === 'string' && marker.includes('ConditionalCheckFailed'),
  );
}

function createStorageUnavailableError(cause: unknown): OrderStorageError {
  return new OrderStorageError('Order storage is temporarily unavailable.', cause);
}

function normalizeLimit(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_PAGE_LIMIT;
  }

  return Math.min(Math.max(Math.trunc(value), 1), MAX_PAGE_LIMIT);
}

function tryParseCursorObject(value: string): Record<string, any> | undefined {
  try {
    const parsed: unknown = JSON.parse(value);
    if (isRecord(parsed) && Object.keys(parsed).length > 0) {
      return parsed as Record<string, any>;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

function decodeCursor(cursor?: string): Record<string, any> | undefined {
  if (typeof cursor !== 'string' || cursor.trim().length === 0) {
    return undefined;
  }

  const value = cursor.trim();
  const direct = tryParseCursorObject(value);
  if (direct !== undefined) {
    return direct;
  }

  try {
    const decoded = Buffer.from(value, 'base64url').toString('utf8');
    const parsed = tryParseCursorObject(decoded);
    if (parsed !== undefined) {
      return parsed;
    }
  } catch {
    // El cursor no es base64 válido: se conserva como clave de compatibilidad local.
  }

  return { orderId: value };
}

function encodeCursor(key: Record<string, any>): string {
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function buildOrderPage(items: Order[], nextCursor: string | null): OrderPage {
  const page = {
    items,
    orders: items,
    nextCursor,
    cursor: nextCursor,
    hasMore: nextCursor !== null,
    hasNextPage: nextCursor !== null,
  };

  return page as unknown as OrderPage;
}

export class DynamoOrderStore {
  private readonly client: DynamoOrderStoreClient;
  private readonly tableName: string;
  private readonly logger?: OrdersLogger;

  constructor(
    client: DynamoDocumentClient | DynamoOrderStoreClient,
    config: OrdersAwsConfig,
    logger?: Logger | OrdersLogger,
  ) {
    this.client = client as DynamoOrderStoreClient;
    this.tableName = resolveOrdersTableName(config);
    this.logger = logger as OrdersLogger | undefined;
  }

  async list(cursor?: string): Promise<OrderPage>;
  async list(limit?: number, cursor?: string): Promise<OrderPage>;
  async list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  async list(
    cursorOrLimit?: string | number,
    limitOrCursor?: string | number,
  ): Promise<OrderPage> {
    let limit = DEFAULT_PAGE_LIMIT;
    let cursor: string | undefined;

    if (typeof cursorOrLimit === 'number') {
      limit = normalizeLimit(cursorOrLimit);
      if (typeof limitOrCursor === 'string') {
        cursor = limitOrCursor;
      }
    } else {
      if (typeof cursorOrLimit === 'string') {
        cursor = cursorOrLimit;
      }
      if (typeof limitOrCursor === 'number') {
        limit = normalizeLimit(limitOrCursor);
      }
    }

    const exclusiveStartKey = decodeCursor(cursor);
    const input: Record<string, any> = {
      TableName: this.tableName,
      Limit: limit,
    };

    if (exclusiveStartKey !== undefined) {
      input.ExclusiveStartKey = exclusiveStartKey;
    }

    let response: { Items?: unknown; LastEvaluatedKey?: unknown } | undefined;

    try {
      response = (await this.client.send(new ScanCommand(input))) as
        | { Items?: unknown; LastEvaluatedKey?: unknown }
        | undefined;
    } catch (error) {
      this.logError('Failed to list orders from DynamoDB.', error, { limit, cursor });
      throw createStorageUnavailableError(error);
    }

    const rawItems = Array.isArray(response?.Items) ? (response?.Items as unknown[]) : [];
    const orders = rawItems.map((item) => toOrderDomain(item as OrderRecord));
    const rawLastKey = response?.LastEvaluatedKey;
    const hasLastKey = isRecord(rawLastKey) && Object.keys(rawLastKey).length > 0;
    const nextCursor = hasLastKey ? encodeCursor(rawLastKey as Record<string, any>) : null;

    return buildOrderPage(orders, nextCursor);
  }

  async findById(orderId: string): Promise<Order | null> {
    const key = orderId.trim();

    let response: { Item?: unknown } | undefined;

    try {
      response = (await this.client.send(
        new GetCommand({
          TableName: this.tableName,
          Key: { orderId: key },
          ConsistentRead: true,
        }),
      )) as { Item?: unknown } | undefined;
    } catch (error) {
      this.logError('Failed to read order from DynamoDB.', error, { orderId: key });
      throw createStorageUnavailableError(error);
    }

    if (response?.Item === undefined || response?.Item === null) {
      return null;
    }

    return toOrderDomain(response.Item as OrderRecord);
  }

  async update(order: Order, expectedVersion: number): Promise<void> {
    const record = toOrderRecord(order);
    const orderId = String(readRecordValue(record, 'orderId') ?? '');
    const updatedAt = readRecordValue(record, 'updatedAt') ?? new Date().toISOString();

    const input = {
      TableName: this.tableName,
      Key: { orderId },
      UpdateExpression:
        'SET #customerId = :customerId, #items = :items, #total = :total, ' +
        '#currency = :currency, #status = :status, #version = :version, ' +
        '#updatedAt = :updatedAt',
      ConditionExpression: 'attribute_exists(orderId) AND #version = :expectedVersion',
      ExpressionAttributeNames: {
        '#customerId': 'customerId',
        '#items': 'items',
        '#total': 'total',
        '#currency': 'currency',
        '#status': 'status',
        '#version': 'version',
        '#updatedAt': 'updatedAt',
      },
      ExpressionAttributeValues: {
        ':customerId': readRecordValue(record, 'customerId'),
        ':items': readRecordValue(record, 'items'),
        ':total': readRecordValue(record, 'total'),
        ':currency': readRecordValue(record, 'currency'),
        ':status': readRecordValue(record, 'status'),
        ':version': expectedVersion + 1,
        ':updatedAt': updatedAt,
        ':expectedVersion': expectedVersion,
      },
      ReturnValues: 'NONE',
    };

    try {
      await this.client.send(new UpdateCommand(input));
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        this.logError('Order update rejected by optimistic locking.', error, {
          orderId,
          expectedVersion,
        });
        throw new OrderVersionConflictError(orderId, expectedVersion);
      }

      this.logError('Failed to update order in DynamoDB.', error, { orderId, expectedVersion });
      throw createStorageUnavailableError(error);
    }
  }

  async remove(orderId: string, expectedVersion: number): Promise<void> {
    const key = orderId.trim();

    const input = {
      TableName: this.tableName,
      Key: { orderId: key },
      ConditionExpression: 'attribute_exists(orderId) AND #version = :expectedVersion',
      ExpressionAttributeNames: {
        '#version': 'version',
      },
      ExpressionAttributeValues: {
        ':expectedVersion': expectedVersion,
      },
      ReturnValues: 'NONE',
    };

    try {
      await this.client.send(new DeleteCommand(input));
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        this.logError('Order deletion rejected by optimistic locking.', error, {
          orderId: key,
          expectedVersion,
        });
        throw new OrderVersionConflictError(key, expectedVersion);
      }

      this.logError('Failed to delete order from DynamoDB.', error, {
        orderId: key,
        expectedVersion,
      });
      throw createStorageUnavailableError(error);
    }
  }

  private logError(message: string, error: unknown, context: Record<string, unknown>): void {
    try {
      this.logger?.error?.(message, error, context);
    } catch {
      // El registro de fallos nunca debe reemplazar el error de almacenamiento.
    }
  }
}

export default DynamoOrderStore;

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it, vi } from 'vitest';

import { Order } from '../orders/domain/order';
import { DuplicateOrderError, OrderStorageError } from '../orders/domain/order-errors';
import type { OrdersAwsConfig } from '../orders/infrastructure/aws/orders-aws.config';
import {
  DynamoOrderCreator,
  OrderStorageUnavailableError,
} from '../orders/adapters/outbound/dynamo-order-creator';

const config = {
  region: 'us-east-1',
  ordersTableName: 'orders-test',
  productsTableName: 'products-test',
} as unknown as OrdersAwsConfig;

function buildOrder(orderId = 'order-1'): Order {
  const factory = Order as unknown as {
    create?: (input: Record<string, unknown>) => Order;
    reconstitute?: (input: Record<string, unknown>) => Order;
    fromPersistence?: (input: Record<string, unknown>) => Order;
    from?: (input: Record<string, unknown>) => Order;
  };
  const item = {
    productId: 'product-1',
    quantity: 2,
    unitPrice: 25,
    lineTotal: 50,
  };
  const timestamps = {
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };

  if (typeof factory.create === 'function') {
    try {
      return factory.create({
        orderId,
        customerId: 'customer-1',
        items: [{ productId: item.productId, quantity: item.quantity, unitPrice: item.unitPrice }],
        products: [{ productId: item.productId, unitPrice: item.unitPrice }],
        currency: 'USD',
        ...timestamps,
      });
    } catch {
      // Se intenta reconstituir la orden si el factory exige otra forma de entrada.
    }
  }

  const snapshot = {
    orderId,
    customerId: 'customer-1',
    items: [item],
    total: 50,
    currency: 'USD',
    status: 'PENDING',
    version: 1,
    ...timestamps,
  };

  for (const method of [factory.reconstitute, factory.fromPersistence, factory.from]) {
    if (typeof method === 'function') {
      try {
        return method.call(Order, snapshot);
      } catch {
        // Se prueba el siguiente factory disponible.
      }
    }
  }

  throw new Error('No fue posible construir una orden para la prueba.');
}

function createClient(handler: (command: any) => Promise<any>) {
  const send = vi.fn(handler);
  return { client: { send }, send };
}

function conditionalFailure(): Error {
  const error = new Error('The conditional request failed.');
  error.name = 'ConditionalCheckFailedException';
  return error;
}

async function capture(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Se esperaba que la operación fallara.');
}

describe('DynamoOrderCreator', () => {
  it('create_aplica_escritura_condicional', async () => {
    const { client, send } = createClient(async () => ({}));
    const creator = new DynamoOrderCreator(client as any, config);

    await creator.create(buildOrder());

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(PutCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Item.orderId).toBe('order-1');
    expect(command.input.Item.customerId).toBe('customer-1');
    expect(command.input.ConditionExpression).toBe('attribute_not_exists(orderId)');
  });

  it('exists_devuelve_false_cuando_no_hay_item', async () => {
    const { client, send } = createClient(async () => ({}));
    const creator = new DynamoOrderCreator(client as any, config);

    const exists = await creator.exists('order-404');

    expect(exists).toBe(false);
    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(GetCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Key).toEqual({ orderId: 'order-404' });
  });

  it('exists_devuelve_true_cuando_el_item_existe', async () => {
    const { client } = createClient(async () => ({ Item: { orderId: 'order-1' } }));
    const creator = new DynamoOrderCreator(client as any, config);

    await expect(creator.exists('order-1')).resolves.toBe(true);
  });

  it('create_traduce_condicion_fallida_a_duplicado', async () => {
    const { client, send } = createClient(async () => {
      throw conditionalFailure();
    });
    const creator = new DynamoOrderCreator(client as any, config);

    const error = await capture(creator.create(buildOrder()));

    expect(error).toBeInstanceOf(DuplicateOrderError);
    expect((error as DuplicateOrderError).orderId).toBe('order-1');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('create_traduce_fallo_del_cliente_a_indisponibilidad', async () => {
    const failure = new Error('socket hang up');
    (failure as NodeJS.ErrnoException).code = 'ECONNRESET';
    const { client } = createClient(async () => {
      throw failure;
    });
    const creator = new DynamoOrderCreator(client as any, config);

    const error = await capture(creator.create(buildOrder()));

    expect(error).toBeInstanceOf(OrderStorageUnavailableError);
    expect(error).toBeInstanceOf(OrderStorageError);
    expect((error as OrderStorageError).cause).toBe(failure);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { DeleteCommand, GetCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it, vi } from 'vitest';

import { Order } from '../orders/domain/order';
import { OrderStorageError, OrderVersionConflictError } from '../orders/domain/order-errors';
import type { OrdersAwsConfig } from '../orders/infrastructure/aws/orders-aws.config';
import { toOrderRecord } from '../orders/adapters/outbound/order-record';
import {
  DynamoOrderStore,
  OrderStorageUnavailableError,
} from '../orders/adapters/outbound/dynamo-order-store';

const config = {
  region: 'us-east-1',
  ordersTableName: 'orders-test',
  productsTableName: 'products-test',
} as unknown as OrdersAwsConfig;

function buildOrder(orderId = 'order-1'): Order {
  const factory = Order as unknown as {
    create?: (input: Record<string, unknown>) => Order;
    reconstitute?: (input: Record<string, unknown>) => Order;
    fromPersistence?: (input: Record<string, unknown>) => Order;
    from?: (input: Record<string, unknown>) => Order;
  };
  const item = {
    productId: 'product-1',
    quantity: 2,
    unitPrice: 25,
    lineTotal: 50,
  };
  const timestamps = {
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };

  if (typeof factory.create === 'function') {
    try {
      return factory.create({
        orderId,
        customerId: 'customer-1',
        items: [{ productId: item.productId, quantity: item.quantity, unitPrice: item.unitPrice }],
        products: [{ productId: item.productId, unitPrice: item.unitPrice }],
        currency: 'USD',
        ...timestamps,
      });
    } catch {
      // Se intenta reconstituir la orden si el factory exige otra forma de entrada.
    }
  }

  const snapshot = {
    orderId,
    customerId: 'customer-1',
    items: [item],
    total: 50,
    currency: 'USD',
    status: 'PENDING',
    version: 1,
    ...timestamps,
  };

  for (const method of [factory.reconstitute, factory.fromPersistence, factory.from]) {
    if (typeof method === 'function') {
      try {
        return method.call(Order, snapshot);
      } catch {
        // Se prueba el siguiente factory disponible.
      }
    }
  }

  throw new Error('No fue posible construir una orden para la prueba.');
}

function snapshotOf(order: Order): Record<string, any> {
  const candidate = order as unknown as {
    toSnapshot?: () => Record<string, any>;
    toPrimitives?: () => Record<string, any>;
    toJSON?: () => Record<string, any>;
  };

  if (typeof candidate.toSnapshot === 'function') {
    return candidate.toSnapshot();
  }
  if (typeof candidate.toPrimitives === 'function') {
    return candidate.toPrimitives();
  }
  if (typeof candidate.toJSON === 'function') {
    return candidate.toJSON();
  }

  return order as unknown as Record<string, any>;
}

function createClient(handler: (command: any) => Promise<any>) {
  const send = vi.fn(handler);
  return { client: { send }, send };
}

function encodeCursor(key: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function decodeCursor(cursor: string): Record<string, unknown> {
  const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
  return JSON.parse(decoded) as Record<string, unknown>;
}

function conditionalFailure(): Error {
  const error = new Error('The conditional request failed.');
  error.name = 'ConditionalCheckFailedException';
  return error;
}

async function capture(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }

  throw new Error('Se esperaba que la operación fallara.');
}

describe('DynamoOrderStore', () => {
  it('list_consulta_paginas_y_mapea_items', async () => {
    const record = toOrderRecord(buildOrder());
    const lastEvaluatedKey = { orderId: 'order-1' };
    const { client, send } = createClient(async () => ({
      Items: [record],
      LastEvaluatedKey: lastEvaluatedKey,
    }));
    const store = new DynamoOrderStore(client as any, config);

    const page = await store.list(encodeCursor({ orderId: 'order-0' }));

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(ScanCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Limit).toBeGreaterThan(0);
    expect(command.input.ExclusiveStartKey).toEqual({ orderId: 'order-0' });

    const pageItems = (page as unknown as { items: Order[] }).items;
    expect(pageItems).toHaveLength(1);
    expect(snapshotOf(pageItems[0]).orderId).toBe('order-1');

    const nextCursor = (page as unknown as { nextCursor: string | null }).nextCursor;
    expect(typeof nextCursor).toBe('string');
    expect(decodeCursor(nextCursor as string)).toEqual(lastEvaluatedKey);
  });

  it('findById_devuelve_null_cuando_no_existe', async () => {
    const { client, send } = createClient(async () => ({}));
    const store = new DynamoOrderStore(client as any, config);

    const order = await store.findById('order-404');

    expect(order).toBeNull();
    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(GetCommand);
    expect(command.input.Key).toEqual({ orderId: 'order-404' });
  });

  it('findById_mapea_el_item_encontrado', async () => {
    const record = toOrderRecord(buildOrder());
    const { client } = createClient(async () => ({ Item: record }));
    const store = new DynamoOrderStore(client as any, config);

    const order = await store.findById('order-1');

    expect(order).not.toBeNull();
    expect(snapshotOf(order as Order).orderId).toBe('order-1');
  });

  it('update_aplica_condicion_de_version', async () => {
    const { client, send } = createClient(async () => ({}));
    const store = new DynamoOrderStore(client as any, config);

    await store.update(buildOrder(), 3);

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(UpdateCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Key).toEqual({ orderId: 'order-1' });
    expect(command.input.ConditionExpression).toContain('attribute_exists(orderId)');
    expect(command.input.ConditionExpression).toContain('version');
    expect(command.input.ExpressionAttributeValues[':expectedVersion']).toBe(3);
    expect(command.input.ExpressionAttributeValues[':version']).toBe(4);
    expect(command.input.ExpressionAttributeValues[':customerId']).toBe('customer-1');
    expect(command.input.ExpressionAttributeValues[':status']).toBeDefined();
  });

  it('delete_aplica_existencia_y_version', async () => {
    const { client, send } = createClient(async () => ({}));
    const store = new DynamoOrderStore(client as any, config);

    await store.remove('order-1', 3);

    const command = send.mock.calls[0][0] as any;
    expect(command).toBeInstanceOf(DeleteCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.Key).toEqual({ orderId: 'order-1' });
    expect(command.input.ConditionExpression).toContain('attribute_exists(orderId)');
    expect(command.input.ConditionExpression).toContain('version');
    expect(command.input.ExpressionAttributeValues[':expectedVersion']).toBe(3);
  });

  it('condicion_fallida_se_traduce_a_conflicto', async () => {
    const { client } = createClient(async () => {
      throw conditionalFailure();
    });
    const store = new DynamoOrderStore(client as any, config);

    const updateError = await capture(store.update(buildOrder(), 3));
    const removeError = await capture(store.remove('order-1', 3));

    for (const error of [updateError, removeError]) {
      expect(error).toBeInstanceOf(OrderVersionConflictError);
      expect((error as OrderVersionConflictError).orderId).toBe('order-1');
      expect((error as OrderVersionConflictError).expectedVersion).toBe(3);
    }
  });

  it('fallo_del_cliente_se_traduce_a_indisponibilidad', async () => {
    const failure = new Error('connection reset');
    (failure as NodeJS.ErrnoException).code = 'ECONNRESET';
    const { client } = createClient(async () => {
      throw failure;
    });
    const store = new DynamoOrderStore(client as any, config);
    const order = buildOrder();

    const errors = [
      await capture(store.list()),
      await capture(store.findById('order-1')),
      await capture(store.update(order, 1)),
      await capture(store.remove('order-1', 1)),
    ];

    for (const error of errors) {
      expect(error).toBeInstanceOf(OrderStorageUnavailableError);
      expect(error).toBeInstanceOf(OrderStorageError);
      expect((error as OrderStorageError).cause).toBe(failure);
    }
  });
});

// === ARCHIVO: api/src/orders/domain/infrastructure-contract.models.ts ===
/**
 * Contrato de infraestructura requerido por el modulo de pedidos.
 *
 * Este archivo pertenece al dominio: no importa Express, Zod ni el AWS SDK.
 * Describe en terminos del modulo que tablas necesita, con que claves y que
 * atributos deben tener los items, y define los tipos con los que se
 * representa el estado observado de esa infraestructura y el resultado de
 * validarla. Asi, la validacion del despliegue (fase 3) se puede probar con
 * un inspector en memoria, sin credenciales ni red.
 */

export const ORDERS_TABLE_LOGICAL_NAME = 'orders' as const;
export const PRODUCTS_TABLE_LOGICAL_NAME = 'products' as const;

export const ORDER_ID_ATTRIBUTE = 'orderId' as const;
export const PRODUCT_ID_ATTRIBUTE = 'productId' as const;
export const ORDER_VERSION_ATTRIBUTE = 'version' as const;

/** Atributos que el modulo espera en cada item de la tabla de ordenes. */
export const ORDER_ITEM_REQUIRED_ATTRIBUTES = [
  'orderId',
  'customerId',
  'items',
  'total',
  'currency',
  'status',
  'version',
  'createdAt',
  'updatedAt',
] as const;

/** Atributos que el catalogo necesita para cotizar y reservar inventario. */
export const PRODUCT_ITEM_REQUIRED_ATTRIBUTES = [
  'productId',
  'name',
  'unitPrice',
  'availableStock',
  'active',
  'currency',
] as const;

export type DynamoKeyType = 'HASH' | 'RANGE';
export type DynamoAttributeType = 'S' | 'N' | 'B';
export type OrdersTableLogicalName =
  | typeof ORDERS_TABLE_LOGICAL_NAME
  | typeof PRODUCTS_TABLE_LOGICAL_NAME;

export interface TableKeyContract {
  readonly attributeName: string;
  readonly keyType: DynamoKeyType;
  readonly attributeType: DynamoAttributeType;
}

export interface TableInfrastructureContract {
  readonly logicalName: OrdersTableLogicalName;
  readonly tableName: string;
  readonly keySchema: readonly TableKeyContract[];
  readonly requiredItemAttributes: readonly string[];
  readonly description: string;
}

export interface OrdersInfrastructureNames {
  readonly region: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly endpoint?: string;
}

export interface OrdersInfrastructureContract {
  readonly region: string;
  readonly endpoint?: string;
  readonly ordersTable: TableInfrastructureContract;
  readonly productsTable: TableInfrastructureContract;
}

export interface ObservedKeySchemaElement {
  readonly attributeName: string;
  readonly keyType: string;
}

export interface ObservedAttributeDefinition {
  readonly attributeName: string;
  readonly attributeType: string;
}

/**
 * Estado observado de una tabla. Cuando la tabla no existe, exists es false
 * y los arreglos llegan vacios: nunca se lanza una excepcion por ausencia.
 */
export interface ObservedTableState {
  readonly tableName: string;
  readonly exists: boolean;
  readonly keySchema: readonly ObservedKeySchemaElement[];
  readonly attributeDefinitions: readonly ObservedAttributeDefinition[];
}

export interface ObservedOrdersInfrastructure {
  readonly region: string;
  readonly observedAt: string;
  readonly ordersTable: ObservedTableState;
  readonly productsTable: ObservedTableState;
}

/**
 * Puerto de salida para inspeccionar la infraestructura ya desplegada.
 * La implementacion concreta (por ejemplo con DescribeTable) vive en la capa
 * de infraestructura; el validador solo depende de esta abstraccion.
 */
export interface OrdersInfrastructureInspector {
  describeTable(tableName: string): Promise<ObservedTableState>;
}

export type InfrastructureViolationCode =
  | 'REGION_MISMATCH'
  | 'TABLE_NOT_FOUND'
  | 'MISSING_KEY_ATTRIBUTE'
  | 'UNEXPECTED_KEY_TYPE'
  | 'UNEXPECTED_ATTRIBUTE_TYPE'
  | 'UNEXPECTED_ATTRIBUTE_DEFINITION';

export interface InfrastructureViolation {
  readonly code: InfrastructureViolationCode;
  readonly tableName: string;
  readonly message: string;
  readonly expected?: string;
  readonly actual?: string;
}

export interface InfrastructureValidationResult {
  readonly compliant: boolean;
  readonly region: string;
  readonly checkedAt: string;
  readonly checkedTables: readonly string[];
  readonly violations: readonly InfrastructureViolation[];
}

export interface InfrastructureValidationResultInput {
  readonly region: string;
  readonly checkedAt: string;
  readonly checkedTables: readonly string[];
  readonly violations: readonly InfrastructureViolation[];
}

function normalizeTableName(tableName: string, logicalName: string): string {
  if (typeof tableName !== 'string' || tableName.trim().length === 0) {
    throw new TypeError(`The ${logicalName} table name must be a non-empty string.`);
  }
  return tableName.trim();
}

function normalizeRegion(region: string): string {
  if (typeof region !== 'string' || region.trim().length === 0) {
    throw new TypeError('The infrastructure region must be a non-empty string.');
  }
  return region.trim();
}

export function createOrdersTableContract(tableName: string): TableInfrastructureContract {
  return {
    logicalName: ORDERS_TABLE_LOGICAL_NAME,
    tableName: normalizeTableName(tableName, 'orders'),
    keySchema: [
      {
        attributeName: ORDER_ID_ATTRIBUTE,
        keyType: 'HASH',
        attributeType: 'S',
      },
    ],
    requiredItemAttributes: ORDER_ITEM_REQUIRED_ATTRIBUTES,
    description:
      'Tabla de ordenes con clave de particion orderId (S). El atributo version sostiene la concurrencia optimista y status el ciclo de vida.',
  };
}

export function createProductsTableContract(tableName: string): TableInfrastructureContract {
  return {
    logicalName: PRODUCTS_TABLE_LOGICAL_NAME,
    tableName: normalizeTableName(tableName, 'products'),
    keySchema: [
      {
        attributeName: PRODUCT_ID_ATTRIBUTE,
        keyType: 'HASH',
        attributeType: 'S',
      },
    ],
    requiredItemAttributes: PRODUCT_ITEM_REQUIRED_ATTRIBUTES,
    description:
      'Tabla de catalogo con clave de particion productId (S); aporta precio, moneda, estado activo y stock disponible para cotizar la orden.',
  };
}

export function createOrdersInfrastructureContract(
  names: OrdersInfrastructureNames,
): OrdersInfrastructureContract {
  if (names === null || typeof names !== 'object') {
    throw new TypeError('Infrastructure names are required to build the orders contract.');
  }

  const contract: OrdersInfrastructureContract = {
    region: normalizeRegion(names.region),
    ordersTable: createOrdersTableContract(names.ordersTableName),
    productsTable: createProductsTableContract(names.productsTableName),
  };

  if (typeof names.endpoint === 'string' && names.endpoint.trim().length > 0) {
    return { ...contract, endpoint: names.endpoint.trim() };
  }

  return contract;
}

/**
 * Construye el resultado de validacion de forma consistente: compliant solo
 * es true cuando no hay violaciones. El validador usa esta fabrica despues
 * de comparar el contrato con el estado observado.
 */
export function createInfrastructureValidationResult(
  input: InfrastructureValidationResultInput,
): InfrastructureValidationResult {
  const violations = [...input.violations];
  return {
    compliant: violations.length === 0,
    region: input.region,
    checkedAt: input.checkedAt,
    checkedTables: [...input.checkedTables],
    violations,
  };
}

export function isInfrastructureCompliant(
  result: InfrastructureValidationResult,
): boolean {
  return result.compliant && result.violations.length === 0;
}

// === ARCHIVO: api/src/orders/domain/orders-infrastructure.validator.ts ===
import {
  createInfrastructureValidationResult,
  createOrdersInfrastructureContract,
  InfrastructureValidationResult,
  InfrastructureViolation,
  ObservedTableState,
  OrdersInfrastructureContract,
  OrdersInfrastructureInspector,
  OrdersInfrastructureNames,
  TableInfrastructureContract,
} from './infrastructure-contract.models';

/**
 * Valida que la infraestructura desplegada cumpla el contrato del modulo de
 * pedidos. La comparacion se hace contra un puerto de inspeccion, de modo que
 * la logica de la fase 3 se puede ejercitar con un inspector en memoria.
 *
 * La clase es segura de construir: no abre conexiones, no consulta tablas y no
 * falla si DynamoDB no esta disponible. La inspeccion ocurre unicamente cuando
 * alguien invoca validate().
 */
export class OrdersInfrastructureValidator {
  private readonly contract: OrdersInfrastructureContract;
  private readonly inspector: OrdersInfrastructureInspector;
  private readonly clock: () => Date;

  constructor(
    contract: OrdersInfrastructureContract,
    inspector: OrdersInfrastructureInspector,
    clock: () => Date = () => new Date(),
  ) {
    if (contract === null || typeof contract !== 'object') {
      throw new TypeError('An orders infrastructure contract is required.');
    }
    if (inspector === null || typeof inspector.describeTable !== 'function') {
      throw new TypeError('An infrastructure inspector with describeTable is required.');
    }

    this.contract = contract;
    this.inspector = inspector;
    this.clock = clock;
  }

  /**
   * Construye el validador a partir de los nombres configurados (region y
   * tablas). Es la via recomendada desde la composicion del modulo.
   */
  static fromConfiguration(
    names: OrdersInfrastructureNames,
    inspector: OrdersInfrastructureInspector,
    clock?: () => Date,
  ): OrdersInfrastructureValidator {
    return new OrdersInfrastructureValidator(
      createOrdersInfrastructureContract(names),
      inspector,
      clock,
    );
  }

  /**
   * Inspecciona las tablas de ordenes y productos, compara su estado contra el
   * contrato y devuelve un resultado agregado con las violaciones encontradas.
   */
  async validate(): Promise<InfrastructureValidationResult> {
    // TODO(reto): implementa la validacion de la infraestructura.
    // 1. Inspecciona con this.inspector.describeTable las tablas
    //    this.contract.ordersTable.tableName y this.contract.productsTable.tableName.
    // 2. Valida cada tabla con this.validateTable(contrato, estadoObservado).
    // 3. Agrega las violaciones y construye el resultado con
    //    createInfrastructureValidationResult usando this.clock().toISOString()
    //    como checkedAt y ambas tablas en checkedTables.
    // 4. Un error del inspector por tabla inexistente se representa como
    //    estado observado con exists=false; no debe filtrar detalles del SDK.
    void createInfrastructureValidationResult;
    throw new Error(
      'TODO(reto): OrdersInfrastructureValidator.validate aun no esta implementado.',
    );
  }

  private validateTable(
    contract: TableInfrastructureContract,
    observed: ObservedTableState,
  ): InfrastructureViolation[] {
    // TODO(reto): compara el contrato con el estado observado de una tabla.
    // - Si observed.exists es false, reporta TABLE_NOT_FOUND.
    // - Verifica que cada clave de contract.keySchema exista en
    //   observed.keySchema con el mismo keyType y que su attributeType en
    //   observed.attributeDefinitions coincida con el esperado.
    // - Reporta MISSING_KEY_ATTRIBUTE, UNEXPECTED_KEY_TYPE o
    //   UNEXPECTED_ATTRIBUTE_TYPE segun corresponda, sin lanzar excepciones.
    void contract;
    void observed;
    throw new Error(
      'TODO(reto): OrdersInfrastructureValidator.validateTable aun no esta implementado.',
    );
  }
}

// === ARCHIVO: api/src/orders/application/commands/register-order.command.ts ===
import { OrderItemInput } from '../../domain/order';
import { InvalidOrderError } from '../../domain/order-errors';

const MAX_IDENTIFIER_LENGTH = 128;
const MAX_ORDER_LINES = 100;
const MAX_LINE_QUANTITY = 1_000_000;
const DEFAULT_CURRENCY = 'USD';

/**
 * Forma de entrada aceptada por la capa de aplicación para una línea del
 * pedido. Deliberadamente solo transporta la intención del cliente: los
 * precios y el total se resuelven más adelante con el catálogo de productos.
 */
export interface RegisterOrderLineInput extends OrderItemInput {
  productId: string;
  quantity: number;
}

export interface RegisterOrderCommandInput {
  orderId: string;
  customerId: string;
  items: readonly RegisterOrderLineInput[];
  currency?: string;
}

export interface RegisterOrderCommandSnapshot {
  orderId: string;
  customerId: string;
  items: RegisterOrderLineInput[];
  currency: string;
}

function normalizeRequiredIdentifier(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`The field ${field} is required.`, [
      `${field}: must be a non-empty string`,
    ]);
  }

  const normalized = value.trim();
  if (normalized.length > MAX_IDENTIFIER_LENGTH) {
    throw new InvalidOrderError(`The field ${field} is too long.`, [
      `${field}: must contain at most ${MAX_IDENTIFIER_LENGTH} characters`,
    ]);
  }

  return normalized;
}

function normalizeQuantity(quantity: number, index: number): number {
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_LINE_QUANTITY) {
    throw new InvalidOrderError('The order line quantity is invalid.', [
      `items[${index}].quantity: must be an integer between 1 and ${MAX_LINE_QUANTITY}`,
    ]);
  }

  return quantity;
}

function normalizeCurrency(currency: string | undefined): string {
  if (currency === undefined || currency.trim().length === 0) {
    return DEFAULT_CURRENCY;
  }

  const normalized = currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError('The order currency is invalid.', [
      'currency: must be a three-letter ISO 4217 code',
    ]);
  }

  return normalized;
}

/**
 * Línea inmutable de un registro de pedido. Conserva únicamente la intención
 * del cliente para que el servicio de aplicación la enriquezca con precios
 * confiables antes de construir el agregado Order.
 */
export class RegisterOrderLine implements RegisterOrderLineInput {
  public readonly productId: string;
  public readonly quantity: number;

  constructor(productId: string, quantity: number, index = 0) {
    this.productId = normalizeRequiredIdentifier(productId, `items[${index}].productId`);
    this.quantity = normalizeQuantity(quantity, index);
  }

  static create(input: RegisterOrderLineInput, index = 0): RegisterOrderLine {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('The order line is invalid.', [
        `items[${index}]: must be an object with productId and quantity`,
      ]);
    }

    return new RegisterOrderLine(input.productId, input.quantity, index);
  }

  toPrimitives(): RegisterOrderLineInput {
    return { productId: this.productId, quantity: this.quantity };
  }
}

/**
 * Comando de aplicación para registrar un pedido. No conoce HTTP, Zod ni AWS:
 * valida la forma mínima de la intención y entrega datos normalizados al
 * servicio, que coordinará catálogo, duplicidad y persistencia.
 */
export class RegisterOrderCommand {
  public readonly orderId: string;
  public readonly customerId: string;
  public readonly items: readonly RegisterOrderLine[];
  public readonly currency: string;

  constructor(input: RegisterOrderCommandInput) {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('The register order command is invalid.', [
        'body: must be a JSON object',
      ]);
    }

    this.orderId = normalizeRequiredIdentifier(input.orderId, 'orderId');
    this.customerId = normalizeRequiredIdentifier(input.customerId, 'customerId');
    this.currency = normalizeCurrency(input.currency);
    this.items = RegisterOrderCommand.normalizeLines(input.items);
  }

  static create(input: RegisterOrderCommandInput): RegisterOrderCommand {
    return new RegisterOrderCommand(input);
  }

  static fromRequest(input: RegisterOrderCommandInput): RegisterOrderCommand {
    return new RegisterOrderCommand(input);
  }

  private static normalizeLines(
    items: readonly RegisterOrderLineInput[],
  ): readonly RegisterOrderLine[] {
    if (!Array.isArray(items) || items.length === 0) {
      throw new InvalidOrderError('An order must contain at least one product.', [
        'items: must contain at least one line',
      ]);
    }

    if (items.length > MAX_ORDER_LINES) {
      throw new InvalidOrderError('The order contains too many lines.', [
        `items: must contain at most ${MAX_ORDER_LINES} lines`,
      ]);
    }

    return items.map((line, index) => RegisterOrderLine.create(line, index));
  }

  get lineCount(): number {
    return this.items.length;
  }

  toPrimitives(): RegisterOrderCommandSnapshot {
    return {
      orderId: this.orderId,
      customerId: this.customerId,
      items: this.items.map((line) => line.toPrimitives()),
      currency: this.currency,
    };
  }

  toJSON(): RegisterOrderCommandSnapshot {
    return this.toPrimitives();
  }
}

// === ARCHIVO: api/src/orders/application/commands/update-order.command.ts ===
import { OrderItemInput } from '../../domain/order';
import { InvalidOrderError } from '../../domain/order-errors';

const MAX_IDENTIFIER_LENGTH = 128;
const MAX_STATUS_LENGTH = 32;
const MAX_ORDER_LINES = 100;
const MAX_LINE_QUANTITY = 1_000_000;

/**
 * Línea de reemplazo para una actualización. La operación es de reemplazo
 * completo: el estado anterior del pedido no se fusiona con esta entrada.
 */
export interface UpdateOrderLineInput extends OrderItemInput {
  productId: string;
  quantity: number;
}

export interface UpdateOrderCommandInput {
  orderId: string;
  customerId: string;
  items: readonly UpdateOrderLineInput[];
  status: string;
  expectedVersion: number;
}

export interface UpdateOrderCommandSnapshot {
  orderId: string;
  customerId: string;
  items: UpdateOrderLineInput[];
  status: string;
  expectedVersion: number;
}

function normalizeRequiredIdentifier(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(`The field ${field} is required.`, [
      `${field}: must be a non-empty string`,
    ]);
  }

  const normalized = value.trim();
  if (normalized.length > MAX_IDENTIFIER_LENGTH) {
    throw new InvalidOrderError(`The field ${field} is too long.`, [
      `${field}: must contain at most ${MAX_IDENTIFIER_LENGTH} characters`,
    ]);
  }

  return normalized;
}

function normalizeExpectedVersion(expectedVersion: number): number {
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    throw new InvalidOrderError('The expected order version is invalid.', [
      'expectedVersion: must be a positive integer',
    ]);
  }

  return expectedVersion;
}

function normalizeStatus(status: string): string {
  if (typeof status !== 'string' || status.trim().length === 0) {
    throw new InvalidOrderError('The order status is required.', [
      'status: must be a non-empty string',
    ]);
  }

  const normalized = status.trim();
  if (normalized.length > MAX_STATUS_LENGTH) {
    throw new InvalidOrderError('The order status is invalid.', [
      `status: must contain at most ${MAX_STATUS_LENGTH} characters`,
    ]);
  }

  return normalized;
}

/**
 * Comando de aplicación para actualizar un pedido existente bajo control de
 * concurrencia optimista. Transporta la versión que el cliente observó; si no
 * coincide con la almacenada, la capa de persistencia debe rechazar la
 * escritura en lugar de sobrescribir cambios ajenos.
 */
export class UpdateOrderCommand {
  public readonly orderId: string;
  public readonly customerId: string;
  public readonly items: readonly OrderItemInput[];
  public readonly status: string;
  public readonly expectedVersion: number;

  constructor(input: UpdateOrderCommandInput) {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('The update order command is invalid.', [
        'body: must be a JSON object',
      ]);
    }

    this.orderId = normalizeRequiredIdentifier(input.orderId, 'orderId');
    this.customerId = normalizeRequiredIdentifier(input.customerId, 'customerId');
    this.status = normalizeStatus(input.status);
    this.expectedVersion = normalizeExpectedVersion(input.expectedVersion);
    this.items = UpdateOrderCommand.normalizeLines(input.items);
  }

  static create(input: UpdateOrderCommandInput): UpdateOrderCommand {
    return new UpdateOrderCommand(input);
  }

  static fromRequest(input: UpdateOrderCommandInput): UpdateOrderCommand {
    return new UpdateOrderCommand(input);
  }

  private static normalizeLines(
    items: readonly UpdateOrderLineInput[],
  ): readonly OrderItemInput[] {
    if (!Array.isArray(items) || items.length === 0) {
      throw new InvalidOrderError('An order must contain at least one product.', [
        'items: must contain at least one line',
      ]);
    }

    if (items.length > MAX_ORDER_LINES) {
      throw new InvalidOrderError('The order contains too many lines.', [
        `items: must contain at most ${MAX_ORDER_LINES} lines`,
      ]);
    }

    return items.map((line, index) => {
      if (line === null || typeof line !== 'object') {
        throw new InvalidOrderError('The order line is invalid.', [
          `items[${index}]: must be an object with productId and quantity`,
        ]);
      }

      const productId = normalizeRequiredIdentifier(
        line.productId,
        `items[${index}].productId`,
      );
      const quantity = line.quantity;
      if (
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > MAX_LINE_QUANTITY
      ) {
        throw new InvalidOrderError('The order line quantity is invalid.', [
          `items[${index}].quantity: must be an integer between 1 and ${MAX_LINE_QUANTITY}`,
        ]);
      }

      return { productId, quantity };
    });
  }

  get lineCount(): number {
    return this.items.length;
  }

  toPrimitives(): UpdateOrderCommandSnapshot {
    return {
      orderId: this.orderId,
      customerId: this.customerId,
      items: this.items.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
      })),
      status: this.status,
      expectedVersion: this.expectedVersion,
    };
  }

  toJSON(): UpdateOrderCommandSnapshot {
    return this.toPrimitives();
  }
}

// === ARCHIVO: api/src/orders/application/models/order-page.ts ===
import { Order } from '../../domain/order';

/**
 * Proyección de una página de pedidos. El cursor es opaco para las capas
 * externas: la aplicación nunca expone la clave interna de DynamoDB.
 */
export interface OrderPageSnapshot {
  items: readonly Order[];
  nextCursor: string | null;
}

export class OrderPage {
  public readonly items: readonly Order[];
  public readonly nextCursor: string | null;

  constructor(
    itemsOrSnapshot: readonly Order[] | OrderPageSnapshot = [],
    nextCursor: string | null = null,
  ) {
    if (Array.isArray(itemsOrSnapshot)) {
      this.items = [...itemsOrSnapshot];
      this.nextCursor = OrderPage.normalizeCursor(nextCursor);
      return;
    }

    const snapshot = itemsOrSnapshot as OrderPageSnapshot;
    this.items = Array.isArray(snapshot.items) ? [...snapshot.items] : [];
    this.nextCursor = OrderPage.normalizeCursor(snapshot.nextCursor);
  }

  static empty(): OrderPage {
    return new OrderPage([], null);
  }

  static from(
    items: readonly Order[],
    nextCursor: string | null = null,
  ): OrderPage {
    return new OrderPage(items, nextCursor);
  }

  static fromSnapshot(snapshot: OrderPageSnapshot): OrderPage {
    return new OrderPage(snapshot);
  }

  private static normalizeCursor(cursor: string | null | undefined): string | null {
    if (typeof cursor !== 'string' || cursor.trim().length === 0) {
      return null;
    }

    return cursor;
  }

  get orders(): readonly Order[] {
    return this.items;
  }

  get size(): number {
    return this.items.length;
  }

  get hasNextPage(): boolean {
    return this.nextCursor !== null;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  toPrimitives(): { items: readonly Order[]; nextCursor: string | null } {
    return { items: this.items, nextCursor: this.nextCursor };
  }
}

export type OrderPageResult = OrderPage;

// === ARCHIVO: api/src/orders/application/ports/register-order.port.ts ===
import type { RegisterOrderCommand } from '../commands/register-order.command';
import type { Order } from '../../domain/order';

/**
 * Resultado de la operación de registro.
 *
 * Se devuelve la entidad de dominio para que el adaptador de entrada pueda
 * proyectarla al contrato HTTP sin acoplar la aplicación a Express ni a DTOs
 * de infraestructura.
 */
export type RegisterOrderResult = Order;

/**
 * Puerto de entrada para el caso de uso de registro de órdenes.
 *
 * El adaptador HTTP es responsable de validar la forma de la petición y de
 * construir el comando. La implementación de este puerto concentra las reglas
 * de aplicación: prevención de duplicados, consulta del catálogo, validación
 * de inventario, cálculo del total y persistencia condicional.
 */
export interface RegisterOrderPort {
  execute(command: RegisterOrderCommand): Promise<RegisterOrderResult>;
}

/**
 * Nombre alternativo orientado a la semántica de casos de uso. Mantener este
 * alias permite que los adaptadores dependan de una abstracción de entrada sin
 * conocer la clase concreta que la implementa.
 */
export type RegisterOrderUseCase = RegisterOrderPort;

/** Alias explícito para consumidores que distinguen puertos de entrada. */
export type RegisterOrderInputPort = RegisterOrderPort;

/** Contrato funcional equivalente para composición o pruebas. */
export type RegisterOrderExecutor = (
  command: RegisterOrderCommand,
) => Promise<RegisterOrderResult>;

// === ARCHIVO: api/src/orders/application/ports/order-creator.port.ts ===
import type { Order } from '../../domain/order';

/**
 * Puerto de salida requerido para persistir una nueva orden.
 *
 * La capa de aplicación no conoce DynamoDB ni sus expresiones condicionales.
 * `exists` permite anticipar el error de negocio por duplicidad, pero no
 * sustituye la condición atómica que la implementación debe aplicar en
 * `create`: dos solicitudes concurrentes pueden superar la comprobación previa
 * y solo una debe conseguir escribir la orden.
 */
export interface OrderCreatorPort {
  /**
   * Indica si ya existe una orden con el identificador suministrado.
   * No debe exponer errores ni estructuras propias del SDK de persistencia.
   */
  exists(orderId: string): Promise<boolean>;

  /**
   * Persiste una orden que todavía no existe.
   *
   * La implementación debe traducir una escritura condicional fallida a
   * `DuplicateOrderError` y cualquier fallo recuperable del almacenamiento a
   * `OrderStorageError`, preservando los detalles sensibles fuera de la
   * respuesta HTTP.
   */
  create(order: Order): Promise<void>;
}

/** Alias breve para composición manual de dependencias. */
export type OrderCreator = OrderCreatorPort;

/** Alias que expresa el rol de escritura dentro de los adaptadores. */
export type OrderWriterPort = OrderCreatorPort;

// === ARCHIVO: api/src/orders/application/ports/product-catalog.port.ts ===
import type { Product } from '../../domain/product';

/**
 * Puerto de salida para consultar el catálogo de productos e inventario.
 *
 * La aplicación solicita productos por su identificador y recibe una entidad
 * de dominio ya reconstituida. Un resultado `null` representa ausencia en el
 * catálogo y permite que el caso de uso produzca el error de negocio
 * correspondiente; los fallos de infraestructura deben traducirse a errores
 * de almacenamiento por el adaptador.
 */
export interface ProductCatalogPort {
  /**
   * Busca un producto disponible para ser incluido en una orden.
   *
   * El producto devuelto conserva precio, moneda, estado y existencias para
   * que el servidor calcule importes y valide cantidades sin confiar en datos
   * monetarios enviados por el cliente.
   */
  findById(productId: string): Promise<Product | null>;
}

/** Alias breve para la composición de la capacidad de órdenes. */
export type ProductCatalog = ProductCatalogPort;

/** Alias orientado al rol de consulta requerido por la aplicación. */
export type ProductLookupPort = ProductCatalogPort;

// === ARCHIVO: api/src/orders/application/ports/order-store.port.ts ===
import { Order } from '../../domain/order';
import { OrderPage } from '../models/order-page';

/**
 * Puerto de salida para la consulta y el almacenamiento de ordenes.
 *
 * La capa de aplicacion depende de esta abstraccion y nunca del SDK de AWS.
 * El adaptador concreto de DynamoDB se inyecta desde la composicion del modulo.
 */
export interface OrderStore {
  list(cursor?: string): Promise<OrderPage>;
  list(limit?: number, cursor?: string): Promise<OrderPage>;
  list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  findById(orderId: string): Promise<Order | null>;
  update(order: Order, expectedVersion: number): Promise<void>;
  remove(orderId: string, expectedVersion: number): Promise<void>;
}

/**
 * Vista de solo lectura del almacen, util para casos de uso que no modifican ordenes.
 */
export interface OrderQueryPort {
  list(cursor?: string): Promise<OrderPage>;
  list(limit?: number, cursor?: string): Promise<OrderPage>;
  list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  findById(orderId: string): Promise<Order | null>;
}

/**
 * Vista de escritura del almacen. Las implementaciones deben aplicar
 * concurrencia optimista con la version esperada antes de persistir.
 */
export interface OrderCommandPort {
  update(order: Order, expectedVersion: number): Promise<void>;
  remove(orderId: string, expectedVersion: number): Promise<void>;
}

/**
 * Alias conservados para que la composicion pueda nombrar el puerto como
 * repositorio sin acoplar la aplicacion a una tecnologia de persistencia.
 */
export type OrderStorePort = OrderStore;
export type OrderRepository = OrderStore;
export type OrderRepositoryPort = OrderStore;
export type OrderReader = OrderQueryPort;
export type OrderWriter = OrderCommandPort;

// === ARCHIVO: api/src/orders/application/ports/order-maintenance.port.ts ===
import { Order } from '../../domain/order';
import { UpdateOrderCommand } from '../commands/update-order.command';

/**
 * Puerto de entrada para los casos de uso de mantenimiento de ordenes.
 *
 * Los adaptadores HTTP dependen de esta abstraccion para actualizar o eliminar
 * ordenes. La implementacion concreta vive en la capa de aplicacion y recibe
 * exclusivamente los puertos de persistencia que necesita por constructor.
 */
export interface OrderMaintenancePort {
  updateOrder(command: UpdateOrderCommand): Promise<Order>;
  deleteOrder(orderId: string, expectedVersion: number): Promise<void>;
}

/**
 * Puerto de salida acotado a las operaciones de mantenimiento que requieren
 * una condicion de version. Se mantiene separado del puerto de consulta para
 * no obligar a los consumidores de solo lectura a conocer escrituras.
 */
export interface OrderMaintenanceStorePort {
  update(order: Order, expectedVersion: number): Promise<void>;
  remove(orderId: string, expectedVersion: number): Promise<void>;
}

export type OrderMaintenanceUseCase = OrderMaintenancePort;
export type OrderManagementPort = OrderMaintenancePort;
export type OrderMaintenanceRepository = OrderMaintenanceStorePort;
export type OrderMaintenanceWriter = OrderMaintenanceStorePort;

// === ARCHIVO: api/src/orders/infrastructure/aws/orders-aws.config.ts ===
import { environment, type Environment } from '../../../config/environment';

const DEFAULT_AWS_REGION = 'us-east-1';
const DEFAULT_ORDERS_TABLE_NAME = 'orders';
const DEFAULT_PRODUCTS_TABLE_NAME = 'products';
const DEFAULT_LOCAL_DYNAMODB_ENDPOINT = 'http://localhost:8000';
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_CONNECTION_TIMEOUT_MS = 1_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 3_000;

export interface OrdersAwsTableNames {
  readonly orders: string;
  readonly products: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly ordersTable: string;
  readonly productsTable: string;
}

export interface OrdersAwsResourceSection {
  readonly region: string;
  readonly endpoint?: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly ordersTable: string;
  readonly productsTable: string;
  readonly tableName: string;
  readonly tables: OrdersAwsTableNames;
  readonly tableNames: OrdersAwsTableNames;
}

/**
 * Configuracion de AWS del modulo orders.
 *
 * Las credenciales NO forman parte de este contrato: el SDK las resuelve con
 * su cadena estandar en el servidor. Solo se exponen region, endpoint local
 * opcional y nombres de recursos, con alias para mantener compatibilidad con
 * los adaptadores de entrada y salida.
 */
export interface OrdersAwsConfig {
  readonly region: string;
  readonly endpoint?: string;
  readonly dynamoDbEndpoint?: string;
  readonly dynamodbEndpoint?: string;
  readonly ordersTableName: string;
  readonly productsTableName: string;
  readonly ordersTable: string;
  readonly productsTable: string;
  readonly tableName: string;
  readonly tables: OrdersAwsTableNames;
  readonly tableNames: OrdersAwsTableNames;
  readonly aws: OrdersAwsResourceSection;
  readonly dynamodb: OrdersAwsResourceSection;
  readonly dynamo: OrdersAwsResourceSection;
  readonly storage: OrdersAwsResourceSection;
  readonly orders: { readonly tableName: string; readonly name: string };
  readonly maxAttempts: number;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
}

function normalizeText(value: string | undefined, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : fallback;
}

function normalizeEndpoint(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function buildTableNames(ordersTableName: string, productsTableName: string): OrdersAwsTableNames {
  return Object.freeze({
    orders: ordersTableName,
    products: productsTableName,
    ordersTableName,
    productsTableName,
    ordersTable: ordersTableName,
    productsTable: productsTableName,
  });
}

function buildResourceSection(
  region: string,
  endpoint: string | undefined,
  ordersTableName: string,
  productsTableName: string,
): OrdersAwsResourceSection {
  return Object.freeze({
    region,
    endpoint,
    dynamoDbEndpoint: endpoint,
    dynamodbEndpoint: endpoint,
    ordersTableName,
    productsTableName,
    ordersTable: ordersTableName,
    productsTable: productsTableName,
    tableName: ordersTableName,
    tables: buildTableNames(ordersTableName, productsTableName),
    tableNames: buildTableNames(ordersTableName, productsTableName),
  });
}

/**
 * Construye la configuracion a partir del entorno ya validado por la aplicacion.
 * En desarrollo, si no hay endpoint explicito, se apunta a DynamoDB local;
 * en produccion el endpoint queda indefinido para usar el endpoint regional
 * seguro que resuelve el SDK.
 */
export function resolveOrdersAwsConfig(source: Environment = environment): OrdersAwsConfig {
  const region = normalizeText(
    source.aws?.region ?? source.awsRegion,
    DEFAULT_AWS_REGION,
  );
  const ordersTableName = normalizeText(
    source.ordersTableName ?? source.aws?.ordersTableName,
    DEFAULT_ORDERS_TABLE_NAME,
  );
  const productsTableName = normalizeText(
    source.productsTableName ?? source.aws?.productsTableName,
    DEFAULT_PRODUCTS_TABLE_NAME,
  );

  const configuredEndpoint =
    normalizeEndpoint(source.dynamoDbEndpoint) ??
    normalizeEndpoint(source.dynamodbEndpoint) ??
    normalizeEndpoint(source.aws?.dynamoDbEndpoint) ??
    normalizeEndpoint(source.aws?.dynamodbEndpoint);

  const isDevelopment = source.isDevelopment === true || source.nodeEnv === 'development';
  const endpoint =
    configuredEndpoint ?? (isDevelopment ? DEFAULT_LOCAL_DYNAMODB_ENDPOINT : undefined);

  const tables = buildTableNames(ordersTableName, productsTableName);
  const section = buildResourceSection(region, endpoint, ordersTableName, productsTableName);

  return Object.freeze({
    region,
    endpoint,
    dynamoDbEndpoint: endpoint,
    dynamodbEndpoint: endpoint,
    ordersTableName,
    productsTableName,
    ordersTable: ordersTableName,
    productsTable: productsTableName,
    tableName: ordersTableName,
    tables,
    tableNames: tables,
    aws: section,
    dynamodb: section,
    dynamo: section,
    storage: section,
    orders: Object.freeze({ tableName: ordersTableName, name: ordersTableName }),
    maxAttempts: DEFAULT_MAX_ATTEMPTS,
    connectionTimeoutMs: DEFAULT_CONNECTION_TIMEOUT_MS,
    requestTimeoutMs: DEFAULT_REQUEST_TIMEOUT_MS,
  });
}

export function buildOrdersAwsConfig(source: Environment = environment): OrdersAwsConfig {
  return resolveOrdersAwsConfig(source);
}

export function loadOrdersAwsConfig(): OrdersAwsConfig {
  return resolveOrdersAwsConfig(environment);
}

export function createOrdersAwsConfig(source: Environment = environment): OrdersAwsConfig {
  return resolveOrdersAwsConfig(source);
}

export function resolveOrdersTableName(config: OrdersAwsConfig): string {
  return config.ordersTableName;
}

export function resolveProductsTableName(config: OrdersAwsConfig): string {
  return config.productsTableName;
}

export function resolveDynamoDbEndpoint(config: OrdersAwsConfig): string | undefined {
  return config.endpoint ?? config.dynamoDbEndpoint ?? config.dynamodbEndpoint;
}

/**
 * Instancia compartida para la raiz de composicion. No abre conexiones ni
 * valida servicios externos: el arranque sigue siendo tolerante a fallos.
 */
export const ordersAwsConfig: OrdersAwsConfig = resolveOrdersAwsConfig(environment);
export const awsConfig: OrdersAwsConfig = ordersAwsConfig;
export const ordersConfig: OrdersAwsConfig = ordersAwsConfig;

export { DEFAULT_AWS_REGION, DEFAULT_ORDERS_TABLE_NAME, DEFAULT_PRODUCTS_TABLE_NAME };

// === ARCHIVO: api/src/orders/infrastructure/aws/dynamo-document-client.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  type TranslateConfig,
} from '@aws-sdk/lib-dynamodb';

import type { Logger } from '../../../shared/logger';
import type { OrdersAwsConfig } from './orders-aws.config';

export interface DynamoDocumentClient {
  send(command: any): Promise<any>;
}

export type OrdersDynamoDocumentClient = DynamoDocumentClient;
export type DynamoDocumentClientSettings = OrdersAwsConfig;

export const DEFAULT_DYNAMODB_REGION = 'us-east-1';

type UnknownRecord = Record<string, unknown>;

const REGION_KEYS = ['region', 'awsRegion'] as const;
const ENDPOINT_KEYS = [
  'endpoint',
  'endpointUrl',
  'dynamoDbEndpoint',
  'dynamodbEndpoint',
  'dynamoEndpoint',
  'url',
] as const;
const CONFIG_CONTAINER_KEYS = [
  'aws',
  'dynamodb',
  'dynamo',
  'client',
  'config',
  'database',
  'storage',
] as const;

const documentTranslateConfig: TranslateConfig = {
  marshallOptions: {
    convertClassInstanceToMap: true,
    removeUndefinedValues: true,
    convertEmptyValues: false,
  },
  unmarshallOptions: {
    wrapNumbers: false,
  },
};

function asRecord(value: unknown): UnknownRecord | undefined {
  throw new Error('TODO(reto): asRecord');
}

function collectConfigContainers(config: unknown): UnknownRecord[] {
  throw new Error('TODO(reto): collectConfigContainers');
}

function readConfigString(
  config: unknown,
  keys: readonly string[],
): string | undefined {
  throw new Error('TODO(reto): readConfigString');
}

function readEnvironmentValue(keys: readonly string[]): string | undefined {
  throw new Error('TODO(reto): readEnvironmentValue');
}

export function resolveDynamoDbRegion(config?: unknown): string {
  throw new Error('TODO(reto): resolveDynamoDbRegion');
}

export function resolveDynamoDbEndpoint(config?: unknown): string | undefined {
  throw new Error('TODO(reto): resolveDynamoDbEndpoint');
}

export function buildDynamoClientConfiguration(
  config?: unknown,
): DynamoDBClientConfig {
  throw new Error('TODO(reto): buildDynamoClientConfiguration');
}

export function createDynamoDocumentClient(
  config?: OrdersAwsConfig,
  logger?: Logger,
): DynamoDBDocumentClient;
export function createDynamoDocumentClient(
  config?: unknown,
  logger?: Logger,
): DynamoDBDocumentClient;
export function createDynamoDocumentClient(
  config?: unknown,
  logger?: Logger,
): DynamoDBDocumentClient {
  throw new Error('TODO(reto): createDynamoDocumentClient');
}

export class DynamoDocumentClientFactory implements DynamoDocumentClient {
  private readonly config?: OrdersAwsConfig;
  private readonly logger?: Logger;
  private documentClient?: DynamoDBDocumentClient;

  constructor(config?: OrdersAwsConfig, logger?: Logger) {
    this.config = config;
    this.logger = logger;
  }

  create(
    config?: OrdersAwsConfig,
    logger?: Logger,
  ): DynamoDBDocumentClient {
    throw new Error('TODO(reto): create');
  }

  createClient(): DynamoDBDocumentClient {
    throw new Error('TODO(reto): createClient');
  }

  getClient(): DynamoDBDocumentClient {
    throw new Error('TODO(reto): getClient');
  }

  send(command: any): Promise<any> {
    throw new Error('TODO(reto): send');
  }

  destroy(): void {
    throw new Error('TODO(reto): destroy');
  }

  static create(
    config?: OrdersAwsConfig,
    logger?: Logger,
  ): DynamoDBDocumentClient {
    throw new Error('TODO(reto): create');
  }

  static from(
    config?: OrdersAwsConfig,
    logger?: Logger,
  ): DynamoDocumentClientFactory {
    throw new Error('TODO(reto): from');
  }
}

export const DynamoDocumentClient = DynamoDocumentClientFactory;

export const createDocumentClient = createDynamoDocumentClient;
export const createOrdersDynamoDocumentClient = createDynamoDocumentClient;
export const createDynamoDbDocumentClient = createDynamoDocumentClient;
export {
  DynamoDocumentClientFactory as OrdersDynamoDocumentClientFactory,
  DynamoDocumentClientFactory as DynamoDocumentClientBuilder,
};

export default createDynamoDocumentClient;

// === ARCHIVO: api/src/orders/adapters/outbound/order-record.ts ===
import {
  Order,
  type OrderItem,
  type OrderItemView,
  type OrderSnapshot,
  type OrderStatus,
} from '../../domain/order';
import { OrderStorageError } from '../../domain/order-errors';

export interface OrderItemRecord extends OrderItemView {
  [key: string]: unknown;
}

export interface OrderRecord {
  [key: string]: unknown;
  orderId: string;
  customerId: string;
  items: OrderItemRecord[];
  total: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type DynamoOrderRecord = OrderRecord;
export type OrderRecordItem = OrderItemRecord;

export const ORDER_RECORD_FIELDS = [
  'orderId',
  'customerId',
  'items',
  'total',
  'currency',
  'status',
  'version',
  'createdAt',
  'updatedAt',
] as const;

type UnknownRecord = Record<string, unknown>;

type OrderFactoryMethod = (snapshot: OrderSnapshot) => Order;

function asRecord(value: unknown): UnknownRecord | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  return value as UnknownRecord;
}

function invalidRecord(field: string, cause?: unknown): OrderStorageError {
  return new OrderStorageError('Stored order data is invalid.', {
    field,
    cause,
  });
}

function readValue(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): unknown {
  for (const key of keys) {
    const value = source[key];

    if (value !== undefined && value !== null) {
      return value;
    }
  }

  throw invalidRecord(field);
}

function readRequiredString(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): string {
  const value = readValue(source, keys, field);

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw invalidRecord(field);
  }

  return value.trim();
}

function readRequiredNumber(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): number {
  const value = readValue(source, keys, field);

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw invalidRecord(field);
  }

  return value;
}

function readOptionalNumber(
  source: UnknownRecord,
  keys: readonly string[],
  field: string,
): number | undefined {
  let found = false;
  let value: unknown;

  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) {
      found = true;
      value = source[key];
      break;
    }
  }

  if (!found) {
    return undefined;
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw invalidRecord(field);
  }

  return value;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeMoney(value: number, field: string): number {
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000_000) {
    throw invalidRecord(field);
  }

  return roundMoney(value);
}

function normalizeQuantity(value: number, field: string): number {
  if (!Number.isInteger(value) || value <= 0 || value > 1_000_000) {
    throw invalidRecord(field);
  }

  return value;
}

function normalizeVersion(value: number): number {
  if (!Number.isInteger(value) || value < 1) {
    throw invalidRecord('version');
  }

  return value;
}

function normalizeCurrency(value: string): string {
  const currency = value.trim().toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw invalidRecord('currency');
  }

  return currency;
}

function normalizeDate(value: unknown, field: string): string {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw invalidRecord(field);
    }

    return value.toISOString();
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw invalidRecord(field);
    }

    return date.toISOString();
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const normalized = value.trim();

    if (Number.isNaN(Date.parse(normalized))) {
      throw invalidRecord(field);
    }

    return normalized;
  }

  throw invalidRecord(field);
}

function normalizeOrderItem(item: unknown, index: number): OrderItemRecord {
  const record = asRecord(item);
  const fieldPrefix = `items[${index}]`;

  if (record === undefined) {
    throw invalidRecord(fieldPrefix);
  }

  const productId = readRequiredString(
    record,
    ['productId', 'id', 'sku'],
    `${fieldPrefix}.productId`,
  );
  const quantity = normalizeQuantity(
    readRequiredNumber(record, ['quantity'], `${fieldPrefix}.quantity`),
    `${fieldPrefix}.quantity`,
  );
  const unitPrice = normalizeMoney(
    readRequiredNumber(
      record,
      ['unitPrice', 'price'],
      `${fieldPrefix}.unitPrice`,
    ),
    `${fieldPrefix}.unitPrice`,
  );
  const storedLineTotal = readOptionalNumber(
    record,
    ['lineTotal'],
    `${fieldPrefix}.lineTotal`,
  );
  const lineTotal = normalizeMoney(
    storedLineTotal ?? quantity * unitPrice,
    `${fieldPrefix}.lineTotal`,
  );

  return {
    productId,
    quantity,
    unitPrice,
    lineTotal,
  };
}

function readOrderItems(value: unknown): OrderItemRecord[] {
  if (!Array.isArray(value)) {
    throw invalidRecord('items');
  }

  return value.map((item, index) => normalizeOrderItem(item, index));
}

function extractSnapshotSource(order: Order): UnknownRecord {
  const candidate = order as unknown as UnknownRecord;

  for (const methodName of ['toPrimitives', 'toSnapshot', 'toJSON']) {
    const method = candidate[methodName];

    if (typeof method === 'function') {
      const snapshot = (method as () => unknown).call(order);
      const record = asRecord(snapshot);

      if (record !== undefined) {
        return record;
      }
    }
  }

  const directRecord = asRecord(order);

  if (directRecord === undefined) {
    throw invalidRecord('order');
  }

  return directRecord;
}

export function toOrderItemRecord(
  item: OrderItemView | OrderItem,
): OrderItemRecord {
  return normalizeOrderItem(item, 0);
}

export function toOrderSnapshot(
  record: OrderRecord | Record<string, unknown>,
): OrderSnapshot {
  const source = asRecord(record);

  if (source === undefined) {
    throw invalidRecord('order');
  }

  const orderId = readRequiredString(source, ['orderId', 'id'], 'orderId');
  const customerId = readRequiredString(
    source,
    ['customerId', 'clientId'],
    'customerId',
  );
  const items = readOrderItems(readValue(source, ['items'], 'items'));
  const total = normalizeMoney(
    readRequiredNumber(source, ['total'], 'total'),
    'total',
  );
  const currency = normalizeCurrency(
    readRequiredString(source, ['currency'], 'currency'),
  );
  const status = readRequiredString(source, ['status'], 'status') as OrderStatus;
  const version = normalizeVersion(
    readRequiredNumber(source, ['version'], 'version'),
  );
  const createdAt = normalizeDate(
    readValue(source, ['createdAt'], 'createdAt'),
    'createdAt',
  );
  const updatedAt = normalizeDate(
    readValue(source, ['updatedAt'], 'updatedAt'),
    'updatedAt',
  );

  return {
    orderId,
    customerId,
    items,
    total,
    currency,
    status,
    version,
    createdAt,
    updatedAt,
  };
}

export function toOrderRecord(order: Order): OrderRecord {
  const snapshot = toOrderSnapshot(extractSnapshotSource(order));

  return {
    orderId: snapshot.orderId,
    customerId: snapshot.customerId,
    items: snapshot.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    total: snapshot.total,
    currency: snapshot.currency,
    status: snapshot.status,
    version: snapshot.version,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  };
}

function resolveOrderFactory(): OrderFactoryMethod {
  const orderClass = Order as unknown as UnknownRecord;
  const methodNames = [
    'reconstitute',
    'fromPersistence',
    'fromSnapshot',
    'rehydrate',
    'from',
    'create',
  ] as const;

  for (const methodName of methodNames) {
    const method = orderClass[methodName];

    if (typeof method === 'function') {
      return (snapshot: OrderSnapshot): Order =>
        (method as (input: OrderSnapshot) => Order).call(Order, snapshot);
    }
  }

  throw new OrderStorageError(
    'The order domain does not expose a persistence rehydration factory.',
  );
}

export function fromOrderRecord(
  record: OrderRecord | Record<string, unknown>,
): Order {
  const snapshot = toOrderSnapshot(record);

  try {
    return resolveOrderFactory()(snapshot);
  } catch (error) {
    if (error instanceof OrderStorageError) {
      throw error;
    }

    throw new OrderStorageError(
      'Stored order data could not be restored.',
      error,
    );
  }
}

/**
 * Traduce el registro persistido a dominio. Es el nombre que consume el store de
 * DynamoDB; delega en fromOrderRecord para no duplicar la validación.
 */
export function toOrderDomain(
  record: OrderRecord | Record<string, unknown>,
): Order {
  return fromOrderRecord(record);
}

export const orderToRecord = toOrderRecord;
export const toDynamoOrderRecord = toOrderRecord;
export const mapOrderToRecord = toOrderRecord;
export const orderFromRecord = fromOrderRecord;
export const fromDynamoOrderRecord = fromOrderRecord;
export const mapRecordToOrder = fromOrderRecord;
export const recordToOrder = fromOrderRecord;
export const toOrder = fromOrderRecord;
export const toOrderRecordItem = toOrderItemRecord;

export const OrderRecordMapper = {
  toRecord: toOrderRecord,
  fromRecord: fromOrderRecord,
  toSnapshot: toOrderSnapshot,
  toItemRecord: toOrderItemRecord,
};

export const DynamoOrderRecordMapper = OrderRecordMapper;

export const OrderRecord = {
  fromOrder: toOrderRecord,
  toOrder: fromOrderRecord,
  fromDomain: toOrderRecord,
  toDomain: fromOrderRecord,
  toSnapshot: toOrderSnapshot,
  toItemRecord: toOrderItemRecord,
};

export class OrderRecordCodec {
  static toRecord(order: Order): OrderRecord {
    return toOrderRecord(order);
  }

  static fromRecord(
    record: OrderRecord | Record<string, unknown>,
  ): Order {
    return fromOrderRecord(record);
  }

  static toSnapshot(
    record: OrderRecord | Record<string, unknown>,
  ): OrderSnapshot {
    return toOrderSnapshot(record);
  }

  static toItemRecord(item: OrderItemView | OrderItem): OrderItemRecord {
    return toOrderItemRecord(item);
  }
}

export { OrderRecordCodec as DynamoOrderRecordCodec };

// === ARCHIVO: api/src/orders/adapters/outbound/dynamo-product-catalog.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { GetCommand } from '@aws-sdk/lib-dynamodb';

import { Product } from '../../domain/product';
import type { ProductInput } from '../../domain/product';
import {
  InvalidProductError,
  OrderDomainError,
  OrderStorageError,
  ProductNotFoundError,
} from '../../domain/order-errors';
import type { ProductCatalogPort } from '../../application/ports/product-catalog.port';
import type { DynamoDocumentClient } from '../../infrastructure/aws/dynamo-document-client';
import type { OrdersAwsConfig } from '../../infrastructure/aws/orders-aws.config';
import { Logger } from '../../../shared/logger';

const DEFAULT_PRODUCTS_TABLE_NAME = 'products';

export interface ProductCatalogClient {
  send(command: any): Promise<any>;
}

export interface ProductCatalogLogger {
  debug?(message: string, context?: Record<string, unknown>): void;
  info?(message: string, context?: Record<string, unknown>): void;
  warn?(message: string, context?: Record<string, unknown>): void;
  error?(message: string, error?: unknown, context?: Record<string, unknown>): void;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  throw new Error('TODO(reto): asRecord');
}

function readFirstString(
  containers: Array<Record<string, unknown> | undefined>,
  keys: readonly string[],
): string | undefined {
  throw new Error('TODO(reto): readFirstString');
}

function resolveProductsTableName(config: OrdersAwsConfig): string {
  throw new Error('TODO(reto): resolveProductsTableName');
}

/**
 * Adaptador de salida que consulta el catálogo de productos en DynamoDB.
 * El dominio recibe instancias de Product y nunca conoce la forma del item
 * ni el SDK de AWS; cualquier fallo de infraestructura se traduce a
 * OrderStorageError para que la capa HTTP pueda responder 503 sin filtrar
 * detalles internos.
 */
export class DynamoProductCatalog {
  private readonly client: ProductCatalogClient;
  private readonly tableName: string;
  private readonly logger?: ProductCatalogLogger;

  constructor(
    client: DynamoDocumentClient | ProductCatalogClient,
    config: OrdersAwsConfig,
    logger?: Logger | ProductCatalogLogger,
  ) {
    this.client = client;
    this.tableName = resolveProductsTableName(config);
    this.logger = logger;
  }

  async findById(productId: string): Promise<Product | null> {
    throw new Error('TODO(reto): findById');
  }

  async getById(productId: string): Promise<Product | null> {
    throw new Error('TODO(reto): getById');
  }

  async findProduct(productId: string): Promise<Product | null> {
    throw new Error('TODO(reto): findProduct');
  }

  async exists(productId: string): Promise<boolean> {
    throw new Error('TODO(reto): exists');
  }

  async requireById(productId: string): Promise<Product> {
    throw new Error('TODO(reto): requireById');
  }

  async findMany(productIds: readonly string[]): Promise<Product[]> {
    throw new Error('TODO(reto): findMany');
  }

  async findProducts(productIds: readonly string[]): Promise<Product[]> {
    throw new Error('TODO(reto): findProducts');
  }

  async getProducts(productIds: readonly string[]): Promise<Product[]> {
    throw new Error('TODO(reto): getProducts');
  }

  async assertAvailable(productId: string, quantity: number): Promise<Product> {
    throw new Error('TODO(reto): assertAvailable');
  }

  async ensureAvailable(productId: string, quantity: number): Promise<Product> {
    throw new Error('TODO(reto): ensureAvailable');
  }

  async checkAvailability(productId: string, quantity: number): Promise<Product> {
    throw new Error('TODO(reto): checkAvailability');
  }

  async getStock(productId: string): Promise<number> {
    throw new Error('TODO(reto): getStock');
  }

  private normalizeProductId(productId: string): string {
    throw new Error('TODO(reto): normalizeProductId');
  }

  private logError(message: string, error: unknown, context: Record<string, unknown>): void {
    throw new Error('TODO(reto): logError');
  }
}

export type DynamoProductCatalogPort = ProductCatalogPort;

// === ARCHIVO: api/src/orders/adapters/inbound/http-contracts.ts ===
import { z } from 'zod';

import type { OrderSnapshot } from '../../domain/order';
import { OrderManagementHttpAdapter } from './order-management.http-adapter';
import { RegisterOrderHttpAdapter } from './register-order.http-adapter';

/**
 * Contratos de la frontera HTTP de órdenes.
 * Estos tipos describen lo que el navegador puede enviar y recibir; no
 * exponen items de DynamoDB, claves de infraestructura ni errores del SDK.
 */
export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderItemView {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface RegisterOrderRequest {
  orderId: string;
  customerId: string;
  items: OrderItemInput[];
  currency?: string;
}

export interface UpdateOrderRequest {
  customerId: string;
  items: OrderItemInput[];
  status: string;
  expectedVersion: number;
}

export interface DeleteOrderRequest {
  expectedVersion: number;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  items: OrderItemView[];
  total: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor: string | null;
}

export interface ErrorBody {
  code: string;
  message: string;
  details?: string[];
}

export interface ListOrdersQuery {
  limit?: number;
  cursor?: string;
}

export interface OrderIdParams {
  orderId: string;
}

export { OrderManagementHttpAdapter, RegisterOrderHttpAdapter };

const identifierSchema = z.string().trim().min(1).max(128);

export const orderItemInputSchema = z.object({
  productId: identifierSchema,
  quantity: z.number().int().positive().max(1_000_000),
});

export const orderItemViewSchema = z.object({
  productId: identifierSchema,
  quantity: z.number().int().positive(),
  unitPrice: z.number().finite().nonnegative(),
  lineTotal: z.number().finite().nonnegative(),
});

export const registerOrderRequestSchema = z.object({
  orderId: identifierSchema,
  customerId: identifierSchema,
  items: z.array(orderItemInputSchema).min(1).max(500),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/)
    .optional(),
});

export const updateOrderRequestSchema = z.object({
  customerId: identifierSchema,
  items: z.array(orderItemInputSchema).min(1).max(500),
  status: z.string().trim().min(1).max(32),
  expectedVersion: z.number().int().positive(),
});

export const deleteOrderRequestSchema = z.object({
  expectedVersion: z.number().int().positive(),
});

export const listOrdersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  cursor: z.string().trim().min(1).optional(),
});

export const orderIdParamsSchema = z.object({
  orderId: identifierSchema,
});

export const orderResponseSchema = z.object({
  orderId: z.string(),
  customerId: z.string(),
  items: z.array(orderItemViewSchema),
  total: z.number().finite().nonnegative(),
  currency: z.string(),
  status: z.string(),
  version: z.number().int().positive(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const orderPageResponseSchema = z.object({
  items: z.array(orderResponseSchema),
  nextCursor: z.string().nullable(),
});

export const errorBodySchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.array(z.string()).optional(),
});

export type RegisterOrderRequestInput = z.input<typeof registerOrderRequestSchema>;
export type UpdateOrderRequestInput = z.input<typeof updateOrderRequestSchema>;
export type DeleteOrderRequestInput = z.input<typeof deleteOrderRequestSchema>;
export type ListOrdersQueryInput = z.input<typeof listOrdersQuerySchema>;

function toOrderItemView(item: OrderItemView): OrderItemView {
  return {
    productId: item.productId,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.lineTotal,
  };
}

/** Convierte una orden del dominio en la representación pública estable. */
export function toOrderResponse(order: OrderSnapshot): OrderResponse {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    items: order.items.map((item) => toOrderItemView(item)),
    total: order.total,
    currency: order.currency,
    status: order.status,
    version: order.version,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export interface OrderPageSource {
  readonly items?: readonly OrderSnapshot[];
  readonly orders?: readonly OrderSnapshot[];
  readonly nextCursor?: string | null;
}

/** Normaliza una página de aplicación sin exponer LastEvaluatedKey. */
export function toOrderPageResponse(page: OrderPageSource): OrderPageResponse {
  const source = page.items ?? page.orders ?? [];

  return {
    items: source.map((order) => toOrderResponse(order)),
    nextCursor: page.nextCursor ?? null,
  };
}

export const registerOrderSchema = registerOrderRequestSchema;
export const updateOrderSchema = updateOrderRequestSchema;
export const deleteOrderSchema = deleteOrderRequestSchema;
export const listOrdersSchema = listOrdersQuerySchema;

// === ARCHIVO: api/src/orders/infrastructure/http/orders.router.ts ===
import { Router } from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { OrderManagementHttpAdapter } from '../../adapters/inbound/http-contracts';
import { RegisterOrderHttpAdapter } from '../../adapters/inbound/http-contracts';
import { asyncHandler } from '../../../shared/async-handler';
import { Logger } from '../../../shared/logger';

/**
 * Dependencias que la composición entrega al router. Los adaptadores HTTP son los
 * únicos que conocen Express; este archivo se limita a registrar las rutas.
 */
export interface OrdersRouterDependencies {
  readonly registerOrderHttpAdapter: RegisterOrderHttpAdapter;
  readonly orderManagementHttpAdapter: OrderManagementHttpAdapter;
  readonly logger?: Logger;
}

interface ResolvedOrdersRouterDependencies {
  readonly registerOrderHttpAdapter: unknown;
  readonly orderManagementHttpAdapter: unknown;
  readonly logger: Logger;
}

interface DelegatedHandlerOptions {
  readonly adapter: unknown;
  readonly methodNames: readonly string[];
  readonly operation: string;
  readonly successStatus: number;
  readonly emptyStatus: number;
  readonly logger: Logger;
}

type AdapterMethod = (request: Request, response: Response, next: NextFunction) => unknown;

const REGISTER_ADAPTER_KEYS = [
  'registerOrderHttpAdapter',
  'registerOrderAdapter',
  'registerAdapter',
  'registrationAdapter',
  'registerOrder',
] as const;

const MANAGEMENT_ADAPTER_KEYS = [
  'orderManagementHttpAdapter',
  'orderManagementAdapter',
  'managementAdapter',
  'orderMaintenanceHttpAdapter',
  'orderMaintenanceAdapter',
  'maintenanceAdapter',
  'orderManagement',
] as const;

const ADAPTER_CONTAINER_KEYS = ['adapters', 'httpAdapters', 'http', 'inbound'] as const;

const REGISTER_METHODS = [
  'registerOrder',
  'register',
  'createOrder',
  'create',
  'handleRegisterOrder',
  'handleCreateOrder',
  'registerOrderHandler',
  'createOrderHandler',
  'handle',
  'handler',
] as const;

const LIST_METHODS = [
  'listOrders',
  'list',
  'getOrders',
  'handleListOrders',
  'handleList',
  'listOrdersHandler',
  'listHandler',
  'handle',
  'handler',
] as const;

const UPDATE_METHODS = [
  'updateOrder',
  'update',
  'handleUpdateOrder',
  'handleUpdate',
  'updateOrderHandler',
  'updateHandler',
  'put',
  'handle',
  'handler',
] as const;

const DELETE_METHODS = [
  'deleteOrder',
  'removeOrder',
  'delete',
  'remove',
  'handleDeleteOrder',
  'handleRemoveOrder',
  'handleRemove',
  'deleteOrderHandler',
  'removeOrderHandler',
  'deleteHandler',
  'removeHandler',
  'del',
  'handle',
  'handler',
] as const;

const defaultLogger = new Logger({ component: 'orders-http-router' });

function isObjectLike(value: unknown): value is Record<string, unknown> {
  return (typeof value === 'object' && value !== null) || typeof value === 'function';
}

function isLoggerLike(value: unknown): value is Logger {
  if (!isObjectLike(value)) {
    return false;
  }
  return (
    typeof value.debug === 'function' &&
    typeof value.info === 'function' &&
    typeof value.warn === 'function' &&
    typeof value.error === 'function'
  );
}

function findLogger(value: unknown): Logger | undefined {
  if (value instanceof Logger || isLoggerLike(value)) {
    return value;
  }
  if (!isObjectLike(value)) {
    return undefined;
  }
  const nested = value.logger;
  if (nested instanceof Logger || isLoggerLike(nested)) {
    return nested;
  }
  return undefined;
}

function resolveLogger(args: readonly unknown[]): Logger {
  for (const argument of args) {
    const logger = findLogger(argument);
    if (logger !== undefined) {
      return logger;
    }
  }
  return defaultLogger;
}

function isDependencyBag(value: unknown): value is Record<string, unknown> {
  if (!isObjectLike(value)) {
    return false;
  }
  return [...REGISTER_ADAPTER_KEYS, ...MANAGEMENT_ADAPTER_KEYS].some((key) => key in value);
}

function pickAdapter(
  bag: Record<string, unknown>,
  keys: readonly string[],
  depth: number,
): unknown {
  for (const key of keys) {
    const candidate = bag[key];
    if (candidate !== undefined && candidate !== null) {
      return candidate;
    }
  }
  if (depth >= 2) {
    return undefined;
  }
  for (const containerKey of ADAPTER_CONTAINER_KEYS) {
    const container = bag[containerKey];
    if (isObjectLike(container)) {
      const nested = pickAdapter(container, keys, depth + 1);
      if (nested !== undefined) {
        return nested;
      }
    }
  }
  return undefined;
}

/**
 * La composición puede invocar la factoría con un objeto de dependencias o con
 * argumentos posicionales. Se normaliza aquí para que el cableado no condicione
 * el orden en que se registran las rutas.
 */
function resolveDependencies(args: readonly unknown[]): ResolvedOrdersRouterDependencies {
  const logger = resolveLogger(args);
  const [first, second] = args;

  if (isDependencyBag(first)) {
    return {
      registerOrderHttpAdapter: pickAdapter(first, REGISTER_ADAPTER_KEYS, 0),
      orderManagementHttpAdapter: pickAdapter(first, MANAGEMENT_ADAPTER_KEYS, 0),
      logger,
    };
  }

  return {
    registerOrderHttpAdapter: first,
    orderManagementHttpAdapter: second,
    logger,
  };
}

function findAdapterMethod(
  adapter: unknown,
  methodNames: readonly string[],
): AdapterMethod | undefined {
  if (!isObjectLike(adapter)) {
    return undefined;
  }
  for (const methodName of methodNames) {
    const candidate = adapter[methodName];
    if (typeof candidate === 'function') {
      return (candidate as AdapterMethod).bind(adapter);
    }
  }
  return undefined;
}

/**
 * Adapta un método del adaptador entrante a un RequestHandler de Express.
 * asyncHandler se encarga de propagar cualquier promesa rechazada al middleware
 * de errores sin dejar rechazos sin manejar.
 */
function createDelegatedHandler(options: DelegatedHandlerOptions): RequestHandler {
  let resolvedMethod: AdapterMethod | undefined;
  let resolutionAttempted = false;

  return asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
    if (!resolutionAttempted) {
      resolvedMethod = findAdapterMethod(options.adapter, options.methodNames);
      resolutionAttempted = true;
    }

    if (resolvedMethod === undefined) {
      options.logger.error('No HTTP handler is available for the orders route.', undefined, {
        operation: options.operation,
        expectedMethods: options.methodNames,
      });
      if (!response.headersSent) {
        response.status(500).json({
          code: 'HTTP_ADAPTER_NOT_CONFIGURED',
          message: 'The orders HTTP adapter is not configured.',
        });
      }
      return;
    }

    let nextCalled = false;
    const trackedNext = ((...nextArguments: unknown[]) => {
      nextCalled = true;
      (next as unknown as (...args: unknown[]) => void)(...nextArguments);
    }) as NextFunction;

    const result = await resolvedMethod(request, response, trackedNext);

    if (typeof result === 'function') {
      await (result as RequestHandler)(request, response, trackedNext);
      return;
    }

    if (nextCalled || response.headersSent || result === response || result === request) {
      return;
    }

    if (result !== undefined) {
      response.status(options.successStatus).json(result);
      return;
    }

    response.status(options.emptyStatus).end();
  });
}

function mountOrderRoutes(router: Router, dependencies: ResolvedOrdersRouterDependencies): void {
  const { registerOrderHttpAdapter, orderManagementHttpAdapter, logger } = dependencies;

  router.get(
    '/orders',
    createDelegatedHandler({
      adapter: orderManagementHttpAdapter,
      methodNames: LIST_METHODS,
      operation: 'listOrders',
      successStatus: 200,
      emptyStatus: 200,
      logger,
    }),
  );

  router.post(
    '/orders',
    createDelegatedHandler({
      adapter: registerOrderHttpAdapter,
      methodNames: REGISTER_METHODS,
      operation: 'createOrder',
      successStatus: 201,
      emptyStatus: 201,
      logger,
    }),
  );

  router.put(
    '/orders/:orderId',
    createDelegatedHandler({
      adapter: orderManagementHttpAdapter,
      methodNames: UPDATE_METHODS,
      operation: 'updateOrder',
      successStatus: 200,
      emptyStatus: 200,
      logger,
    }),
  );

  router.delete(
    '/orders/:orderId',
    createDelegatedHandler({
      adapter: orderManagementHttpAdapter,
      methodNames: DELETE_METHODS,
      operation: 'deleteOrder',
      successStatus: 204,
      emptyStatus: 204,
      logger,
    }),
  );
}

/**
 * Crea el router del módulo. Acepta un objeto OrdersRouterDependencies o los
 * adaptadores posicionales (registro, gestión, logger opcional).
 */
export function createOrdersRouter(...args: unknown[]): Router {
  const router = Router();
  mountOrderRoutes(router, resolveDependencies(args));
  return router;
}

/**
 * Variante para montar las rutas sobre un router ya existente, por ejemplo el
 * router raíz de la aplicación.
 */
export function registerOrderRoutes(router: Router, ...args: unknown[]): Router {
  mountOrderRoutes(router, resolveDependencies(args));
  return router;
}

export const buildOrdersRouter = createOrdersRouter;
export const createOrdersHttpRouter = createOrdersRouter;
export const registerOrdersRoutes = registerOrderRoutes;

/**
 * Alias de exportación pedido por los consumidores del componente. Es el mismo
 * tipo de router que construye createOrdersRouter.
 */
export type OrdersRouter = Router;
export { createOrdersRouter as OrdersRouter_factory };

export default createOrdersRouter;

// === ARCHIVO: api/src/orders/infrastructure/http/error-middleware.ts ===
import type { ErrorRequestHandler, NextFunction, Request, RequestHandler, Response } from 'express';
import { OrderDomainError } from '../../domain/order-errors';
import { Logger } from '../../../shared/logger';

/** Cuerpo de error expuesto por la API, sin detalles internos del SDK. */
export interface ErrorBody {
  code: string;
  message: string;
  details?: string[];
}

export interface ErrorMiddlewareOptions {
  readonly logger?: Logger;
}

/** Error HTTP reconocido por el middleware: solo los errores de dominio de órdenes. */
export type HttpError = OrderDomainError;

/**
 * Devuelve el error como HttpError cuando pertenece al dominio de órdenes;
 * en cualquier otro caso se trata como error no controlado.
 */
function toHttpError(error: unknown): HttpError | undefined {
  return error instanceof OrderDomainError ? error : undefined;
}

interface NormalizedError {
  readonly status: number;
  readonly body: ErrorBody;
}

interface HttpErrorData {
  status?: number;
  code?: string;
  message?: string;
  details?: string[];
}

const STATUS_CODES: Readonly<Record<number, string>> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  405: 'METHOD_NOT_ALLOWED',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  422: 'UNPROCESSABLE_ENTITY',
  429: 'TOO_MANY_REQUESTS',
  500: 'INTERNAL_ERROR',
  502: 'BAD_GATEWAY',
  503: 'SERVICE_UNAVAILABLE',
  504: 'GATEWAY_TIMEOUT',
};

const defaultErrorLogger = new Logger({ component: 'orders-http-errors' });

function isObjectLike(value: unknown): value is Record<string, unknown> {
  return (typeof value === 'object' && value !== null) || typeof value === 'function';
}

function isLoggerLike(value: unknown): value is Logger {
  if (!isObjectLike(value)) {
    return false;
  }
  return (
    typeof value.error === 'function' &&
    typeof value.warn === 'function' &&
    typeof value.info === 'function'
  );
}

function readProperty(source: unknown, key: string): unknown {
  if (!isObjectLike(source)) {
    return undefined;
  }
  return source[key];
}

function readNumberFrom(source: unknown, keys: readonly string[]): number | undefined {
  for (const key of keys) {
    const value = readProperty(source, key);
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
  }
  return undefined;
}

function readStringFrom(source: unknown, keys: readonly string[]): string | undefined {
  for (const key of keys) {
    const value = readProperty(source, key);
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function readDetails(source: unknown): string[] | undefined {
  const value = readProperty(source, 'details') ?? readProperty(source, 'errors');
  if (!Array.isArray(value)) {
    return undefined;
  }
  const details = value.filter(
    (entry): entry is string => typeof entry === 'string' && entry.trim().length > 0,
  );
  return details.length > 0 ? details : undefined;
}

function normalizeStatus(value: number | undefined): number {
  if (value === undefined || !Number.isInteger(value) || value < 400 || value > 599) {
    return 500;
  }
  return value;
}

function defaultCodeForStatus(status: number): string {
  const known = STATUS_CODES[status];
  if (known !== undefined) {
    return known;
  }
  return status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_REJECTED';
}

function defaultMessageForStatus(status: number): string {
  if (status === 503) {
    return 'The service is temporarily unavailable.';
  }
  if (status >= 500) {
    return 'An unexpected error occurred while processing the request.';
  }
  if (status === 404) {
    return 'The requested resource was not found.';
  }
  if (status === 409) {
    return 'The request conflicts with the current state of the resource.';
  }
  if (status === 422) {
    return 'The request could not be processed because the business rules were not satisfied.';
  }
  if (status === 400) {
    return 'The request is invalid.';
  }
  return 'The request could not be completed.';
}

function isJsonSyntaxError(error: unknown): boolean {
  if (!(error instanceof SyntaxError)) {
    return false;
  }
  const status = readNumberFrom(error, ['status', 'statusCode']);
  return status === 400 || readProperty(error, 'body') !== undefined;
}

function normalizeBodyParserError(error: unknown): NormalizedError | undefined {
  const type = readStringFrom(error, ['type']);

  if (type === 'entity.parse.failed' || isJsonSyntaxError(error)) {
    return {
      status: 400,
      body: {
        code: 'INVALID_JSON',
        message: 'The request body contains invalid JSON.',
      },
    };
  }

  if (type === 'entity.too.large') {
    return {
      status: 413,
      body: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'The request body exceeds the allowed size.',
      },
    };
  }

  return undefined;
}

/**
 * HttpError puede exponer los datos como propiedades o mediante métodos de
 * serialización. Se leen ambas formas para no acoplar el middleware a una sola
 * representación del error HTTP.
 */
function extractHttpErrorData(httpError: unknown): HttpErrorData {
  if (httpError === undefined || httpError === null) {
    return {};
  }

  const sources: unknown[] = [];

  for (const methodName of ['toErrorBody', 'toBody', 'toJSON'] as const) {
    const method = readProperty(httpError, methodName);
    if (typeof method === 'function') {
      try {
        const body = (method as () => unknown).call(httpError);
        if (body !== undefined) {
          sources.push(body);
        }
      } catch {
        // Si la serialización falla se usan los campos directos del error.
      }
    }
  }

  const nestedBody = readProperty(httpError, 'body');
  if (nestedBody !== undefined) {
    sources.push(nestedBody);
  }
  sources.push(httpError);

  const data: HttpErrorData = {};
  for (const source of sources) {
    data.status ??= readNumberFrom(source, [
      'statusCode',
      'status',
      'httpStatus',
      'httpStatusCode',
    ]);
    data.code ??= readStringFrom(source, ['code', 'errorCode']);
    data.message ??= readStringFrom(source, ['message']);
    data.details ??= readDetails(source);
  }
  return data;
}

function normalizeError(error: unknown): NormalizedError {
  const transportError = normalizeBodyParserError(error);
  if (transportError !== undefined) {
    return transportError;
  }

  let httpError: HttpError | undefined;
  try {
    httpError = toHttpError(error);
  } catch {
    httpError = undefined;
  }

  const data = extractHttpErrorData(httpError);
  const status = normalizeStatus(
    data.status ?? readNumberFrom(error, ['statusCode', 'status', 'httpStatus']),
  );
  const code = data.code ?? defaultCodeForStatus(status);
  const message =
    status >= 500
      ? defaultMessageForStatus(status)
      : (data.message ??
        readStringFrom(error, ['message']) ??
        defaultMessageForStatus(status));
  const details = status < 500 ? data.details : undefined;
  const body: ErrorBody =
    details !== undefined && details.length > 0 ? { code, message, details } : { code, message };

  return { status, body };
}

function resolveErrorLogger(args: readonly unknown[]): Logger {
  for (const argument of args) {
    if (argument instanceof Logger || isLoggerLike(argument)) {
      return argument;
    }
    if (isObjectLike(argument)) {
      const candidate = argument.logger;
      if (candidate instanceof Logger || isLoggerLike(candidate)) {
        return candidate;
      }
    }
  }
  return defaultErrorLogger;
}

/**
 * Middleware terminal de Express. Convierte errores de dominio, de adaptadores y
 * errores no controlados en una respuesta { code, message, details? } consistente.
 * Los errores 5xx se registran con su causa; al cliente solo llega un mensaje
 * seguro, sin mensajes del SDK ni datos internos.
 */
export function createErrorMiddleware(...args: unknown[]): ErrorRequestHandler {
  const logger = resolveErrorLogger(args);

  return function ordersErrorMiddleware(
    error: unknown,
    request: Request,
    response: Response,
    next: NextFunction,
  ): void {
    if (response.headersSent) {
      next(error);
      return;
    }

    const { status, body } = normalizeError(error);
    const context = {
      method: request.method,
      path: request.originalUrl,
      status,
      code: body.code,
    };

    if (status >= 500) {
      logger.error('HTTP request failed.', error, context);
    } else {
      logger.warn('HTTP request rejected.', context);
    }

    response.status(status).json(body);
  };
}

/** Respuesta uniforme para rutas que no existen en la aplicación. */
export function createNotFoundHandler(): RequestHandler {
  return function ordersNotFoundHandler(request: Request, response: Response): void {
    response.status(404).json({
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${request.method} ${request.originalUrl} was not found.`,
    });
  };
}

export const createErrorHandler = createErrorMiddleware;
export const errorHandler = createErrorMiddleware;
export const errorMiddleware: ErrorRequestHandler = createErrorMiddleware();
export const notFoundHandler: RequestHandler = createNotFoundHandler();

export default createErrorMiddleware;

// === ARCHIVO: api/src/app.ts ===
import { randomUUID } from 'node:crypto';
import cors, { type CorsOptions } from 'cors';
import express, {
  type ErrorRequestHandler,
  type Express,
  type NextFunction,
  type Request,
  type Response,
  type Router,
} from 'express';
import type { AppEnvironment } from './config/environment';
import {
  errorMiddleware,
  type ErrorBody,
} from './orders/infrastructure/http/error-middleware';
import type { Logger } from './shared/logger';

export interface HttpApplicationOptions {
  readonly environment: AppEnvironment;
  readonly logger: Logger;
  readonly ordersRouter: Router;
}

export type ApplicationOptions = HttpApplicationOptions;

type ErrorMiddlewareFactory = (...args: unknown[]) => unknown;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function resolveCorsOptions(environment: AppEnvironment): CorsOptions {
  const corsConfiguration = environment.cors;
  const allowedOrigins = corsConfiguration?.origins ?? ['*'];
  const allowAnyOrigin = allowedOrigins.includes('*');

  return {
    credentials: corsConfiguration?.credentials ?? false,
    origin: (requestOrigin, callback) => {
      if (
        requestOrigin === undefined ||
        allowAnyOrigin ||
        allowedOrigins.includes(requestOrigin)
      ) {
        callback(null, true);
        return;
      }

      callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-Id',
      'If-Match',
    ],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 600,
  };
}

function readErrorStatus(error: unknown): number {
  if (!isRecord(error)) {
    return 500;
  }

  for (const key of ['statusCode', 'httpStatus', 'status']) {
    const value = error[key];

    if (
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 400 &&
      value <= 599
    ) {
      return value;
    }
  }

  return 500;
}

function readErrorCode(error: unknown, status: number): string {
  if (
    status < 500 &&
    isRecord(error) &&
    typeof error.code === 'string' &&
    error.code.trim().length > 0
  ) {
    return error.code;
  }

  return status >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR';
}

function readErrorMessage(error: unknown, status: number): string {
  if (
    status < 500 &&
    isRecord(error) &&
    typeof error.message === 'string' &&
    error.message.trim().length > 0
  ) {
    return error.message;
  }

  return status >= 500
    ? 'An unexpected error occurred.'
    : 'The request could not be completed.';
}

function readErrorDetails(error: unknown): string[] | undefined {
  if (!isRecord(error) || !Array.isArray(error.details)) {
    return undefined;
  }

  const details = error.details.filter(
    (detail): detail is string => typeof detail === 'string',
  );

  return details.length > 0 ? details : undefined;
}

function createFallbackErrorMiddleware(logger: Logger): ErrorRequestHandler {
  return (
    error: unknown,
    request: Request,
    response: Response,
    next: NextFunction,
  ): void => {
    if (response.headersSent) {
      next(error);
      return;
    }

    const status = readErrorStatus(error);
    const body: ErrorBody = {
      code: readErrorCode(error, status),
      message: readErrorMessage(error, status),
    };
    const details = status < 500 ? readErrorDetails(error) : undefined;

    if (details !== undefined) {
      body.details = details;
    }

    logger.error('HTTP request failed.', error, {
      requestId: response.locals.requestId,
      method: request.method,
      path: request.originalUrl,
      statusCode: status,
    });

    response.status(status).json(body);
  };
}

function resolveErrorMiddleware(logger: Logger): ErrorRequestHandler {
  const candidate: unknown = errorMiddleware;

  if (typeof candidate === 'function' && candidate.length === 4) {
    return candidate as ErrorRequestHandler;
  }

  if (typeof candidate === 'function') {
    const factory = candidate as ErrorMiddlewareFactory;
    const attempts: readonly (readonly unknown[])[] = [
      [{ logger }],
      [logger],
      [],
    ];

    for (const args of attempts) {
      try {
        const handler = factory(...args);

        if (typeof handler === 'function') {
          return handler as ErrorRequestHandler;
        }
      } catch {
        continue;
      }
    }
  }

  logger.warn(
    'Shared error middleware could not be resolved; using local HTTP error handling.',
  );

  return createFallbackErrorMiddleware(logger);
}

export function configureHttpApplication(
  app: Express,
  options: HttpApplicationOptions,
): Express {
  const { environment, logger, ordersRouter } = options;

  app.disable('x-powered-by');
  app.use(cors(resolveCorsOptions(environment)));

  app.use((request, response, next) => {
    const startedAt = process.hrtime.bigint();
    const incomingRequestId = request.header('x-request-id');
    const requestId =
      incomingRequestId !== undefined &&
      /^[A-Za-z0-9._-]{1,64}$/.test(incomingRequestId)
        ? incomingRequestId
        : randomUUID();

    response.setHeader('X-Request-Id', requestId);
    response.locals.requestId = requestId;

    response.on('finish', () => {
      const durationMs =
        Number(process.hrtime.bigint() - startedAt) / 1_000_000;

      logger.info('HTTP request completed.', {
        requestId,
        method: request.method,
        path: request.originalUrl,
        statusCode: response.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      });
    });

    next();
  });

  app.get('/health', (_request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.status(200).json({
      status: 'ok',
      service: environment.serviceName,
      environment: environment.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  app.use(express.json({ limit: '1mb', strict: true }));
  app.use(express.urlencoded({ extended: false, limit: '256kb' }));

  app.use(ordersRouter);

  app.use((request, response) => {
    response.status(404).json({
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${request.method} ${request.originalUrl} was not found.`,
    });
  });

  app.use(resolveErrorMiddleware(logger));

  return app;
}

export function createHttpApplication(
  options: HttpApplicationOptions,
): Express {
  return configureHttpApplication(express(), options);
}

export function buildHttpApplication(
  options: HttpApplicationOptions,
): Express {
  return createHttpApplication(options);
}

export const createApp = createHttpApplication;

export default createHttpApplication;

// === ARCHIVO: api/src/app.module.ts ===
import { Router, type Express } from 'express';
import {
  environment,
  type AppEnvironment,
} from './config/environment';
import { OrdersComposition } from './orders/orders.composition';
import { OrdersRouter } from './orders/infrastructure/http/orders.router';
import { Logger } from './shared/logger';
import { createHttpApplication } from './app';

type UnknownRecord = Record<string, unknown>;
type RuntimeConstructor = new (...args: unknown[]) => unknown;
type RuntimeFactory = (...args: unknown[]) => unknown;

const ROUTER_VALUE_KEYS = [
  'ordersRouter',
  'httpRouter',
  'expressRouter',
  'router',
] as const;

const ROUTER_FACTORY_KEYS = [
  'createOrdersRouter',
  'buildOrdersRouter',
  'getOrdersRouter',
  'createRouter',
  'buildRouter',
  'getRouter',
  'router',
] as const;

const REGISTER_ADAPTER_KEYS = [
  'registerOrderHttpAdapter',
  'registerOrdersHttpAdapter',
  'registerOrderAdapter',
  'registerOrdersAdapter',
  'registerOrderHttpHandler',
  'registerOrdersHttpHandler',
  'registerOrderController',
] as const;

const REGISTER_FACTORY_KEYS = [
  'createRegisterOrderHttpAdapter',
  'getRegisterOrderHttpAdapter',
  'buildRegisterOrderHttpAdapter',
  'createRegisterOrderAdapter',
  'getRegisterOrderAdapter',
] as const;

const MANAGEMENT_ADAPTER_KEYS = [
  'orderManagementHttpAdapter',
  'ordersManagementHttpAdapter',
  'orderManagementAdapter',
  'ordersManagementAdapter',
  'orderMaintenanceHttpAdapter',
  'orderMaintenanceAdapter',
  'orderManagementHttpHandler',
  'ordersHttpAdapter',
  'orderController',
] as const;

const MANAGEMENT_FACTORY_KEYS = [
  'createOrderManagementHttpAdapter',
  'getOrderManagementHttpAdapter',
  'buildOrderManagementHttpAdapter',
  'createOrderManagementAdapter',
  'createOrderMaintenanceHttpAdapter',
  'getOrderMaintenanceHttpAdapter',
] as const;

export interface AppModuleOptions {
  readonly environment?: AppEnvironment;
  readonly config?: AppEnvironment;
  readonly logger?: Logger;
}

function isObjectLike(value: unknown): value is UnknownRecord {
  return (
    (typeof value === 'object' && value !== null) ||
    typeof value === 'function'
  );
}

function isAppEnvironment(value: unknown): value is AppEnvironment {
  return (
    isObjectLike(value) &&
    typeof value.port === 'number' &&
    typeof value.serviceName === 'string' &&
    isObjectLike(value.aws)
  );
}

function readMember(
  source: unknown,
  keys: readonly string[],
): unknown {
  if (!isObjectLike(source)) {
    return undefined;
  }

  for (const key of keys) {
    try {
      if (key in source) {
        const candidate = source[key];

        if (candidate !== undefined && candidate !== null) {
          return candidate;
        }
      }
    } catch {
      continue;
    }
  }

  return undefined;
}

function resolveComponent(
  source: unknown,
  keys: readonly string[],
  factoryKeys: readonly string[],
): unknown {
  const direct = readMember(source, keys);

  if (direct !== undefined) {
    return direct;
  }

  for (const key of factoryKeys) {
    const factory = readMember(source, [key]);

    if (typeof factory !== 'function') {
      continue;
    }

    try {
      const product = (factory as RuntimeFactory).call(source);

      if (product !== undefined && product !== null) {
        return product;
      }
    } catch {
      continue;
    }
  }

  return undefined;
}

function hasCompositionSurface(value: unknown): boolean {
  if (!isObjectLike(value)) {
    return false;
  }

  return (
    readMember(value, [
      ...ROUTER_VALUE_KEYS,
      ...ROUTER_FACTORY_KEYS,
      ...REGISTER_ADAPTER_KEYS,
      ...REGISTER_FACTORY_KEYS,
      ...MANAGEMENT_ADAPTER_KEYS,
      ...MANAGEMENT_FACTORY_KEYS,
    ]) !== undefined
  );
}

export function createApplicationLogger(
  runtimeEnvironment: AppEnvironment,
  component: string,
): Logger {
  try {
    const LoggerRuntime = Logger as unknown as RuntimeConstructor;

    return new LoggerRuntime(
      {
        service: runtimeEnvironment.serviceName,
        environment: runtimeEnvironment.nodeEnv,
        component,
      },
      runtimeEnvironment.logLevel,
    ) as Logger;
  } catch {
    return new Logger({ service: 'orders-api', component });
  }
}

function createOrdersComposition(
  runtimeEnvironment: AppEnvironment,
  logger: Logger,
): unknown {
  const symbol: unknown = OrdersComposition;
  let seed: UnknownRecord;

  try {
    seed = {
      ...runtimeEnvironment,
      environment: runtimeEnvironment,
      config: runtimeEnvironment,
      configuration: runtimeEnvironment,
      awsConfig: runtimeEnvironment.aws,
      ordersAwsConfig: runtimeEnvironment.aws,
      logger,
    };
  } catch {
    seed = {
      environment: runtimeEnvironment,
      config: runtimeEnvironment,
      logger,
    };
  }

  const attempts: readonly (readonly unknown[])[] = [
    [seed, logger],
    [runtimeEnvironment, logger],
    [logger, runtimeEnvironment],
    [seed],
    [runtimeEnvironment],
    [logger],
    [],
  ];

  let fallback: unknown;
  let lastError: unknown;

  if (typeof symbol === 'function') {
    for (const args of attempts) {
      try {
        const instance = new (symbol as RuntimeConstructor)(...args);

        if (!isObjectLike(instance)) {
          continue;
        }

        fallback ??= instance;

        if (hasCompositionSurface(instance)) {
          return instance;
        }
      } catch (error) {
        lastError = error;
      }
    }

    for (const args of attempts) {
      try {
        const instance = (symbol as RuntimeFactory)(...args);

        if (!isObjectLike(instance)) {
          continue;
        }

        fallback ??= instance;

        if (hasCompositionSurface(instance)) {
          return instance;
        }
      } catch (error) {
        lastError = error;
      }
    }
  }

  if (isObjectLike(symbol)) {
    if (hasCompositionSurface(symbol)) {
      return symbol;
    }

    fallback ??= symbol;
  }

  if (fallback !== undefined) {
    return fallback;
  }

  const reason =
    lastError instanceof Error
      ? lastError
      : new Error('Unknown orders composition failure.');

  logger.error(
    'Orders composition could not be initialized; order routes will be degraded.',
    reason,
  );

  return {};
}

function buildDependencyBag(
  composition: unknown,
  runtimeEnvironment: AppEnvironment,
  logger: Logger,
): UnknownRecord {
  const bag: UnknownRecord = {
    environment: runtimeEnvironment,
    config: runtimeEnvironment,
    configuration: runtimeEnvironment,
    logger,
    composition,
    ordersComposition: composition,
    container: composition,
  };
  const containers: unknown[] = [composition];
  const nestedContainer = readMember(composition, [
    'adapters',
    'httpAdapters',
    'http',
    'dependencies',
    'providers',
  ]);

  if (
    nestedContainer !== undefined &&
    !containers.includes(nestedContainer)
  ) {
    containers.push(nestedContainer);
  }

  for (const container of containers) {
    const registerAdapter = resolveComponent(
      container,
      REGISTER_ADAPTER_KEYS,
      REGISTER_FACTORY_KEYS,
    );

    if (registerAdapter !== undefined) {
      for (const key of REGISTER_ADAPTER_KEYS) {
        if (bag[key] === undefined) {
          bag[key] = registerAdapter;
        }
      }
    }

    const managementAdapter = resolveComponent(
      container,
      MANAGEMENT_ADAPTER_KEYS,
      MANAGEMENT_FACTORY_KEYS,
    );

    if (managementAdapter !== undefined) {
      for (const key of MANAGEMENT_ADAPTER_KEYS) {
        if (bag[key] === undefined) {
          bag[key] = managementAdapter;
        }
      }
    }
  }

  return bag;
}

function isRouter(value: unknown): value is Router {
  if (!isObjectLike(value)) {
    return false;
  }

  return (
    typeof value.use === 'function' &&
    typeof value.get === 'function' &&
    typeof value.post === 'function' &&
    typeof value.put === 'function' &&
    typeof value.delete === 'function'
  );
}

function extractRouter(
  value: unknown,
  depth = 0,
  seen = new Set<unknown>(),
): Router | undefined {
  if (isRouter(value)) {
    return value;
  }

  if (!isObjectLike(value) || depth > 2 || seen.has(value)) {
    return undefined;
  }

  seen.add(value);

  for (const key of ROUTER_VALUE_KEYS) {
    const candidate = readMember(value, [key]);

    if (isRouter(candidate)) {
      return candidate;
    }
  }

  for (const key of ROUTER_FACTORY_KEYS) {
    const factory = readMember(value, [key]);

    if (typeof factory !== 'function') {
      continue;
    }

    try {
      const candidate = (factory as RuntimeFactory).call(value);
      const router = extractRouter(candidate, depth + 1, seen);

      if (router !== undefined) {
        return router;
      }
    } catch {
      continue;
    }
  }

  for (const key of ROUTER_VALUE_KEYS) {
    const candidate = readMember(value, [key]);

    if (candidate === value) {
      continue;
    }

    const router = extractRouter(candidate, depth + 1, seen);

    if (router !== undefined) {
      return router;
    }
  }

  return undefined;
}

function invokeOrdersRouter(
  args: readonly unknown[],
): Router | undefined {
  const symbol: unknown = OrdersRouter;
  const direct = extractRouter(symbol);

  if (direct !== undefined) {
    return direct;
  }

  if (typeof symbol !== 'function') {
    return undefined;
  }

  try {
    const produced = (symbol as RuntimeFactory)(...args);
    const router = extractRouter(produced);

    if (router !== undefined) {
      return router;
    }
  } catch {
    // La siguiente estrategia admite routers exportados como clases.
  }

  try {
    const instance = new (symbol as RuntimeConstructor)(...args);
    const router = extractRouter(instance);

    if (router !== undefined) {
      return router;
    }
  } catch {
    // Algunas composiciones exponen una fábrica estática.
  }

  const staticFactory = readMember(symbol, ['create', 'from', 'build']);

  if (typeof staticFactory === 'function') {
    try {
      const produced = (staticFactory as RuntimeFactory).call(
        symbol,
        ...args,
      );

      return extractRouter(produced);
    } catch {
      return undefined;
    }
  }

  return undefined;
}

function createDegradedOrdersRouter(): Router {
  const router = Router();

  router.use('/orders', (_request, response) => {
    response.status(503).json({
      code: 'ORDERS_UNAVAILABLE',
      message: 'The orders service is temporarily unavailable.',
    });
  });

  return router;
}

function resolveOrdersRouter(
  composition: unknown,
  runtimeEnvironment: AppEnvironment,
  logger: Logger,
): Router {
  const embeddedRouter = extractRouter(composition);

  if (embeddedRouter !== undefined) {
    logger.debug('Using the router exposed by the orders composition.');
    return embeddedRouter;
  }

  const dependencyBag = buildDependencyBag(
    composition,
    runtimeEnvironment,
    logger,
  );
  const attempts: readonly (readonly unknown[])[] = [
    [dependencyBag, composition, logger],
    [composition, dependencyBag, logger],
    [logger, dependencyBag, composition],
    [dependencyBag],
    [composition],
    [],
  ];

  for (const args of attempts) {
    const router = invokeOrdersRouter(args);

    if (router !== undefined) {
      return router;
    }
  }

  logger.error(
    'Orders HTTP router could not be resolved; order endpoints will respond with 503.',
    new Error('ORDERS_ROUTER_UNAVAILABLE'),
  );

  return createDegradedOrdersRouter();
}

export class AppModule {
  public readonly environment: AppEnvironment;
  public readonly logger: Logger;
  public readonly composition: unknown;
  public readonly ordersRouter: Router;
  public readonly application: Express;

  constructor(
    options: AppModuleOptions | AppEnvironment = {},
    logger?: Logger,
  ) {
    let moduleOptions: AppModuleOptions;
    let runtimeEnvironment: AppEnvironment;

    if (isAppEnvironment(options)) {
      moduleOptions = {};
      runtimeEnvironment = options;
    } else {
      moduleOptions = options ?? {};
      runtimeEnvironment =
        moduleOptions.environment ?? moduleOptions.config ?? environment;
    }

    this.environment = runtimeEnvironment;
    this.logger =
      logger ??
      moduleOptions.logger ??
      createApplicationLogger(runtimeEnvironment, 'http');
    this.composition = createOrdersComposition(
      this.environment,
      this.logger,
    );
    this.ordersRouter = resolveOrdersRouter(
      this.composition,
      this.environment,
      this.logger,
    );
    this.application = createHttpApplication({
      environment: this.environment,
      logger: this.logger,
      ordersRouter: this.ordersRouter,
    });
  }

  get app(): Express {
    return this.application;
  }

  get ordersComposition(): unknown {
    return this.composition;
  }

  createApplication(): Express {
    return this.application;
  }

  createApp(): Express {
    return this.application;
  }
}

export function createApplication(
  options: AppModuleOptions | AppEnvironment = {},
  logger?: Logger,
): Express {
  return new AppModule(options, logger).application;
}

export function createApp(
  options: AppModuleOptions | AppEnvironment = {},
  logger?: Logger,
): Express {
  return createApplication(options, logger);
}

export default AppModule;

// === ARCHIVO: api/src/main.ts ===
import type { Server } from 'node:http';
import {
  environment,
  type AppEnvironment,
} from './config/environment';
import {
  AppModule,
  createApplicationLogger,
} from './app.module';
import type { Logger } from './shared/logger';

export interface BootstrapOptions {
  readonly environment?: AppEnvironment;
  readonly logger?: Logger;
  readonly registerSignalHandlers?: boolean;
}

export interface RunningApplication {
  readonly server: Server;
  readonly appModule: AppModule;
}

function resolvePort(runtimeEnvironment: AppEnvironment): number {
  const configuredPort = runtimeEnvironment.port;

  return typeof configuredPort === 'number' &&
    Number.isInteger(configuredPort) &&
    configuredPort > 0 &&
    configuredPort <= 65_535
    ? configuredPort
    : 3000;
}

function registerShutdownHandlers(
  server: Server,
  logger: Logger,
): void {
  let shuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    logger.info('Shutdown signal received.', { signal });

    const forceCloseTimer = setTimeout(() => {
      logger.warn(
        'Shutdown grace period elapsed; closing remaining connections.',
        { signal },
      );
      server.closeIdleConnections();
      server.closeAllConnections();
    }, 10_000);

    forceCloseTimer.unref();

    server.close((error?: Error) => {
      clearTimeout(forceCloseTimer);

      if (error !== undefined) {
        logger.error('HTTP server closed with an error.', error);
        process.exitCode = 1;
        return;
      }

      logger.info('HTTP server stopped.', { signal });
    });

    server.closeIdleConnections();
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

export async function bootstrap(
  options: BootstrapOptions = {},
): Promise<RunningApplication> {
  const runtimeEnvironment = options.environment ?? environment;
  const logger =
    options.logger ??
    createApplicationLogger(runtimeEnvironment, 'server');
  const appModule = new AppModule(runtimeEnvironment, logger);
  const host = '0.0.0.0';
  const port = resolvePort(runtimeEnvironment);

  // El arranque no espera conexiones de DynamoDB ni de otros servicios externos.
  const server = appModule.application.listen(port, host, () => {
    logger.info('HTTP server listening.', {
      host,
      port,
      environment: runtimeEnvironment.nodeEnv,
      service: runtimeEnvironment.serviceName,
    });
  });

  server.on('error', (error: Error) => {
    logger.error('HTTP server error.', error);
    process.exitCode = 1;
  });

  if (options.registerSignalHandlers !== false) {
    registerShutdownHandlers(server, logger);
  }

  return { server, appModule };
}

export async function startServer(
  options: BootstrapOptions = {},
): Promise<Server> {
  const runningApplication = await bootstrap(options);

  return runningApplication.server;
}

if (require.main === module) {
  const logger = createApplicationLogger(environment, 'server');

  void bootstrap({ logger }).catch((error: unknown) => {
    logger.error('HTTP server failed to start.', error);
    process.exitCode = 1;
  });
}

// === ARCHIVO: api/src/orders/application/register-order.service.ts ===
import { Logger } from '../../shared/logger';
import {
  DuplicateOrderError,
  InsufficientStockError,
  InvalidOrderError,
  OrderDomainError,
  OrderStorageError,
  ProductNotFoundError,
  ProductUnavailableError,
} from '../domain/order-errors';
import { Order, OrderProduct } from '../domain/order';
import { Product } from '../domain/product';
import { RegisterOrderCommand, RegisterOrderLine } from './commands/register-order.command';
import { OrderCreatorPort } from './ports/order-creator.port';
import { ProductCatalogPort } from './ports/product-catalog.port';
import { RegisterOrderPort, RegisterOrderResult } from './ports/register-order.port';

/**
 * Caso de uso de registro de ordenes. La regla de negocio vive aqui: primero se
 * comprueba la duplicidad, despues se resuelven los productos contra el catalogo
 * y finalmente se delega la persistencia en el puerto de salida.
 */
export class RegisterOrderService implements RegisterOrderPort {
  constructor(
    private readonly orderCreator: OrderCreatorPort,
    private readonly productCatalog: ProductCatalogPort,
    private readonly logger?: Logger,
  ) {}

  async execute(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.run('register', command.orderId, async () => {
      const lines = command.items ?? [];

      if (lines.length === 0) {
        throw new InvalidOrderError('The order must contain at least one item.', [
          'items must contain one or more order lines',
        ]);
      }

      const alreadyExists = await this.orderCreator.exists(command.orderId);
      if (alreadyExists) {
        throw new DuplicateOrderError(command.orderId);
      }

      const products = await this.resolveProducts(lines, command.currency);

      const order = Order.create({
        orderId: command.orderId,
        customerId: command.customerId,
        items: lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
        })),
        products,
        currency: command.currency,
      });

      await this.orderCreator.create(order);

      const snapshot = order.toPrimitives();
      this.logger?.info('Order registered.', {
        orderId: snapshot.orderId,
        customerId: snapshot.customerId,
        itemCount: snapshot.items.length,
        total: snapshot.total,
        currency: snapshot.currency,
      });

      return order;
    });
  }

  async register(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.execute(command);
  }

  async registerOrder(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.execute(command);
  }

  async handle(command: RegisterOrderCommand): Promise<RegisterOrderResult> {
    return this.execute(command);
  }

  /**
   * Resuelve cada linea contra el catalogo. Se cachean los productos repetidos
   * para no castigar la tabla de inventario con lecturas redundantes, pero cada
   * linea se valida con su propia cantidad solicitada.
   */
  private async resolveProducts(
    lines: readonly RegisterOrderLine[],
    currency: string,
  ): Promise<OrderProduct[]> {
    const resolved: OrderProduct[] = [];
    const cache = new Map<string, Product>();

    for (const line of lines) {
      let product = cache.get(line.productId);

      if (product === undefined) {
        const found = await this.productCatalog.findById(line.productId);

        if (found === null) {
          throw new ProductNotFoundError(line.productId);
        }

        product = found;
        cache.set(line.productId, product);
      }

      this.assertProductCanBeOrdered(product, line.quantity, currency);

      resolved.push({
        productId: product.productId,
        unitPrice: product.unitPrice,
      });
    }

    return resolved;
  }

  private assertProductCanBeOrdered(
    product: Product,
    requestedQuantity: number,
    currency: string,
  ): void {
    if (!product.active) {
      throw new ProductUnavailableError(product.productId);
    }

    if (product.currency !== currency) {
      throw new InvalidOrderError(
        `Product ${product.productId} is priced in ${product.currency} and cannot be added to an order in ${currency}.`,
        [
          `productId=${product.productId}`,
          `productCurrency=${product.currency}`,
          `orderCurrency=${currency}`,
        ],
      );
    }

    if (!product.hasStock(requestedQuantity)) {
      throw new InsufficientStockError(
        product.productId,
        requestedQuantity,
        product.availableStock,
      );
    }
  }

  private async run<T>(
    operation: string,
    orderId: string,
    action: () => Promise<T>,
  ): Promise<T> {
    try {
      return await action();
    } catch (error) {
      if (error instanceof OrderDomainError) {
        this.logger?.warn('Order registration rejected.', {
          operation,
          orderId,
          code: error.code,
          message: error.message,
        });
        throw error;
      }

      this.logger?.error('Unexpected failure while registering an order.', error, {
        operation,
        orderId,
      });
      throw new OrderStorageError('Order storage is temporarily unavailable.', error);
    }
  }
}

// === ARCHIVO: api/src/orders/application/order-management.service.ts ===
import { Logger } from '../../shared/logger';
import {
  InsufficientStockError,
  InvalidOrderError,
  OrderDomainError,
  OrderNotFoundError,
  OrderStorageError,
  OrderVersionConflictError,
  ProductNotFoundError,
  ProductUnavailableError,
} from '../domain/order-errors';
import {
  OrderItemInput,
  OrderItemView,
  OrderProduct,
  OrderSnapshot,
} from '../domain/order';
import { Order } from '../domain/order';
import { Product } from '../domain/product';
import { UpdateOrderCommand } from './commands/update-order.command';
import { OrderPage } from './models/order-page';
import { OrderMaintenancePort } from './ports/order-maintenance.port';
import { OrderQueryPort } from './ports/order-store.port';
import { OrderStorePort } from './ports/order-store.port';
import { ProductCatalogPort } from './ports/product-catalog.port';

export interface OrderListQuery {
  readonly limit?: number;
  readonly cursor?: string;
}

/**
 * Casos de uso de consulta y mantenimiento. Las lecturas se delegan en el
 * puerto de almacenamiento y las escrituras vuelven a validar catalogo, stock y
 * version esperada antes de tocar la tabla.
 */
export class OrderManagementService implements OrderMaintenancePort, OrderQueryPort {
  constructor(
    private readonly orderStore: OrderStorePort,
    private readonly productCatalog: ProductCatalogPort,
    private readonly logger?: Logger,
  ) {}

  async listOrders(query?: OrderListQuery): Promise<OrderPage>;
  async listOrders(limit?: number, cursor?: string): Promise<OrderPage>;
  async listOrders(
    queryOrLimit: OrderListQuery | number = {},
    cursor?: string,
  ): Promise<OrderPage> {
    const normalized = this.normalizeListQuery(queryOrLimit, cursor);

    return this.run('list', 'orders', async () => {
      const page = await this.orderStore.list(normalized.limit, normalized.cursor);

      this.logger?.debug('Orders page retrieved.', {
        limit: normalized.limit ?? null,
        cursor: normalized.cursor ?? null,
        itemCount: page.items.length,
        hasNextPage: page.nextCursor !== null,
      });

      return page;
    });
  }

  list(cursor?: string): Promise<OrderPage>;
  list(limit?: number, cursor?: string): Promise<OrderPage>;
  list(cursor: string | undefined, limit: number): Promise<OrderPage>;
  async list(
    cursorOrLimit?: string | number,
    limitOrCursor?: string | number,
  ): Promise<OrderPage> {
    if (typeof cursorOrLimit === 'string') {
      return this.listOrders({
        cursor: cursorOrLimit,
        limit: typeof limitOrCursor === 'number' ? limitOrCursor : undefined,
      });
    }

    return this.listOrders({
      limit: typeof cursorOrLimit === 'number' ? cursorOrLimit : undefined,
      cursor: typeof limitOrCursor === 'string' ? limitOrCursor : undefined,
    });
  }

  async findById(orderId: string): Promise<Order | null> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    return this.run('findById', normalizedOrderId, async () => {
      return this.orderStore.findById(normalizedOrderId);
    });
  }

  async getOrder(orderId: string): Promise<Order> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    return this.run('get', normalizedOrderId, async () => {
      const order = await this.orderStore.findById(normalizedOrderId);

      if (order === null) {
        throw new OrderNotFoundError(normalizedOrderId);
      }

      return order;
    });
  }

  async getOrderById(orderId: string): Promise<Order> {
    return this.getOrder(orderId);
  }

  async updateOrder(command: UpdateOrderCommand): Promise<Order> {
    const orderId = this.normalizeOrderId(command.orderId);

    return this.run('update', orderId, async () => {
      if (command.items.length === 0) {
        throw new InvalidOrderError('The order must contain at least one item.', [
          'items must contain one or more order lines',
        ]);
      }

      const existing = await this.orderStore.findById(orderId);

      if (existing === null) {
        throw new OrderNotFoundError(orderId);
      }

      const currentSnapshot = existing.toPrimitives();

      if (currentSnapshot.version !== command.expectedVersion) {
        throw new OrderVersionConflictError(
          orderId,
          command.expectedVersion,
          currentSnapshot.version,
        );
      }

      const products = await this.resolveProducts(
        command.items,
        currentSnapshot.currency,
      );

      const updatedOrder = this.buildUpdatedOrder(
        currentSnapshot,
        command,
        products,
      );

      await this.orderStore.update(updatedOrder, command.expectedVersion);

      const updatedSnapshot = updatedOrder.toPrimitives();
      this.logger?.info('Order updated.', {
        orderId: updatedSnapshot.orderId,
        previousVersion: command.expectedVersion,
        version: updatedSnapshot.version,
        status: updatedSnapshot.status,
        total: updatedSnapshot.total,
      });

      return updatedOrder;
    });
  }

  async update(command: UpdateOrderCommand): Promise<Order> {
    return this.updateOrder(command);
  }

  async deleteOrder(orderId: string, expectedVersion: number): Promise<void> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
      throw new InvalidOrderError('expectedVersion must be a positive integer.', [
        `expectedVersion=${expectedVersion}`,
      ]);
    }

    return this.run('delete', normalizedOrderId, async () => {
      const existing = await this.orderStore.findById(normalizedOrderId);

      if (existing === null) {
        throw new OrderNotFoundError(normalizedOrderId);
      }

      const snapshot = existing.toPrimitives();

      if (snapshot.version !== expectedVersion) {
        throw new OrderVersionConflictError(
          normalizedOrderId,
          expectedVersion,
          snapshot.version,
        );
      }

      await this.orderStore.remove(normalizedOrderId, expectedVersion);

      this.logger?.info('Order deleted.', {
        orderId: normalizedOrderId,
        version: expectedVersion,
      });
    });
  }

  async remove(orderId: string, expectedVersion: number): Promise<void> {
    return this.deleteOrder(orderId, expectedVersion);
  }

  private buildUpdatedOrder(
    current: OrderSnapshot,
    command: UpdateOrderCommand,
    products: ReadonlyMap<string, Product>,
  ): Order {
    const items: OrderItemView[] = command.items.map((line) => {
      const product = products.get(line.productId);

      if (product === undefined) {
        throw new InvalidOrderError(
          `Product ${line.productId} could not be resolved for the order.`,
          [`productId=${line.productId}`],
        );
      }

      const unitPrice = product.unitPrice;

      return {
        productId: product.productId,
        quantity: line.quantity,
        unitPrice,
        lineTotal: this.roundMoney(unitPrice * line.quantity),
      };
    });

    const total = this.roundMoney(
      items.reduce((accumulator, item) => accumulator + item.lineTotal, 0),
    );

    return Order.reconstitute({
      orderId: current.orderId,
      customerId: command.customerId,
      items,
      total,
      currency: current.currency,
      status: command.status,
      version: command.expectedVersion + 1,
      createdAt: current.createdAt,
      updatedAt: new Date().toISOString(),
    });
  }

  private async resolveProducts(
    lines: readonly OrderItemInput[],
    currency: string,
  ): Promise<Map<string, Product>> {
    const resolved = new Map<string, Product>();

    for (const line of lines) {
      if (resolved.has(line.productId)) {
        const cached = resolved.get(line.productId);
        if (cached !== undefined) {
          this.assertProductCanBeOrdered(cached, line.quantity, currency);
        }
        continue;
      }

      const product = await this.productCatalog.findById(line.productId);

      if (product === null) {
        throw new ProductNotFoundError(line.productId);
      }

      this.assertProductCanBeOrdered(product, line.quantity, currency);
      resolved.set(product.productId, product);
    }

    return resolved;
  }

  private assertProductCanBeOrdered(
    product: Product,
    requestedQuantity: number,
    currency: string,
  ): void {
    if (!product.active) {
      throw new ProductUnavailableError(product.productId);
    }

    if (product.currency !== currency) {
      throw new InvalidOrderError(
        `Product ${product.productId} is priced in ${product.currency} and cannot be added to an order in ${currency}.`,
        [
          `productId=${product.productId}`,
          `productCurrency=${product.currency}`,
          `orderCurrency=${currency}`,
        ],
      );
    }

    if (!product.hasStock(requestedQuantity)) {
      throw new InsufficientStockError(
        product.productId,
        requestedQuantity,
        product.availableStock,
      );
    }
  }

  private normalizeOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidOrderError('The orderId is required.', ['orderId is required']);
    }

    return orderId.trim();
  }

  private normalizeListQuery(
    queryOrLimit: OrderListQuery | number,
    cursor?: string,
  ): Required<Pick<OrderListQuery, 'limit' | 'cursor'>> {
    if (typeof queryOrLimit === 'number') {
      return {
        limit: Number.isFinite(queryOrLimit) ? queryOrLimit : undefined,
        cursor: this.normalizeCursor(cursor),
      };
    }

    const requestedLimit = queryOrLimit.limit;

    return {
      limit:
        typeof requestedLimit === 'number' && Number.isFinite(requestedLimit)
          ? requestedLimit
          : undefined,
      cursor: this.normalizeCursor(queryOrLimit.cursor ?? cursor),
    };
  }

  private normalizeCursor(cursor: string | undefined): string | undefined {
    if (typeof cursor !== 'string') {
      return undefined;
    }

    const normalized = cursor.trim();
    return normalized.length > 0 ? normalized : undefined;
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private async run<T>(
    operation: string,
    orderId: string,
    action: () => Promise<T>,
  ): Promise<T> {
    try {
      return await action();
    } catch (error) {
      if (error instanceof OrderDomainError) {
        this.logger?.warn('Order operation rejected.', {
          operation,
          orderId,
          code: error.code,
          message: error.message,
        });
        throw error;
      }

      this.logger?.error('Unexpected failure during order management.', error, {
        operation,
        orderId,
      });
      throw new OrderStorageError('Order storage is temporarily unavailable.', error);
    }
  }
}

// === ARCHIVO: api/src/orders/orders.composition.ts ===
import { environment, Environment } from '../config/environment';
import { Logger, LogContext } from '../shared/logger';
import { OrderManagementHttpAdapter } from './adapters/inbound/order-management.http-adapter';
import { RegisterOrderHttpAdapter } from './adapters/inbound/register-order.http-adapter';
import { DynamoOrderCreator } from './adapters/outbound/dynamo-order-creator';
import { DynamoOrderStore } from './adapters/outbound/dynamo-order-store';
import { DynamoProductCatalog } from './adapters/outbound/dynamo-product-catalog';
import { OrderManagementService } from './application/order-management.service';
import { RegisterOrderService } from './application/register-order.service';
import { OrderMaintenancePort } from './application/ports/order-maintenance.port';
import { OrderCreatorPort } from './application/ports/order-creator.port';
import { OrderStorePort } from './application/ports/order-store.port';
import { ProductCatalogPort } from './application/ports/product-catalog.port';
import { RegisterOrderPort } from './application/ports/register-order.port';
import {
  createDynamoDocumentClient,
  DynamoDocumentClient,
} from './infrastructure/aws/dynamo-document-client';
import {
  loadOrdersAwsConfig,
  OrdersAwsConfig,
} from './infrastructure/aws/orders-aws.config';
import { errorMiddleware } from './infrastructure/http/error-middleware';
import {
  createOrdersRouter,
  OrdersRouter,
  OrdersRouterDependencies,
} from './infrastructure/http/orders.router';

export interface OrdersCompositionOptions {
  readonly environment?: Environment;
  readonly config?: OrdersAwsConfig;
  readonly logger?: Logger;
  readonly documentClient?: DynamoDocumentClient;
  readonly orderCreator?: OrderCreatorPort;
  readonly orderStore?: OrderStorePort;
  readonly productCatalog?: ProductCatalogPort;
  readonly registerOrderService?: RegisterOrderService;
  readonly orderManagementService?: OrderManagementService;
  readonly registerOrderHttpAdapter?: RegisterOrderHttpAdapter;
  readonly orderManagementHttpAdapter?: OrderManagementHttpAdapter;
  readonly router?: OrdersRouter;
}

export interface OrdersComposition {
  readonly config: OrdersAwsConfig;
  readonly logger: Logger;
  readonly documentClient: DynamoDocumentClient;
  readonly orderCreator: OrderCreatorPort;
  readonly orderStore: OrderStorePort;
  readonly productCatalog: ProductCatalogPort;
  readonly registerOrderPort: RegisterOrderPort;
  readonly orderMaintenancePort: OrderMaintenancePort;
  readonly registerOrderService: RegisterOrderService;
  readonly orderManagementService: OrderManagementService;
  readonly registerOrderHttpAdapter: RegisterOrderHttpAdapter;
  readonly orderManagementHttpAdapter: OrderManagementHttpAdapter;
  readonly router: OrdersRouter;
}

type OrdersAwsConfigLoader = (source?: unknown) => OrdersAwsConfig;
type DocumentClientFactory = (
  config: OrdersAwsConfig,
  logger?: Logger,
) => DynamoDocumentClient;
type AdapterConstructor<T> = new (...args: unknown[]) => T;

/**
 * Punto unico de cableado del modulo. Los adaptadores concretos se instancian
 * aqui; los servicios solo conocen puertos, de modo que las pruebas pueden
 * reemplazar cualquiera de las dependencias sin tocar el dominio.
 */
export function createOrdersModule(
  options: OrdersCompositionOptions = {},
): OrdersComposition {
  const logger = options.logger ?? new Logger({ module: 'orders' });
  const config = options.config ?? loadConfiguration(options.environment ?? environment);
  const documentClient =
    options.documentClient ?? createDocumentClient(config, logger);

  const orderCreator =
    options.orderCreator ??
    new DynamoOrderCreator(documentClient, config, logger);

  const orderStore =
    options.orderStore ??
    new DynamoOrderStore(documentClient, config, logger);

  const productCatalog =
    options.productCatalog ??
    new DynamoProductCatalog(documentClient, config, logger);

  const registerOrderService =
    options.registerOrderService ??
    new RegisterOrderService(orderCreator, productCatalog, logger);

  const orderManagementService =
    options.orderManagementService ??
    new OrderManagementService(orderStore, productCatalog, logger);

  const registerOrderHttpAdapter =
    options.registerOrderHttpAdapter ??
    instantiateAdapter<RegisterOrderHttpAdapter>(
      RegisterOrderHttpAdapter,
      registerOrderService,
      logger,
    );

  const orderManagementHttpAdapter =
    options.orderManagementHttpAdapter ??
    instantiateAdapter<OrderManagementHttpAdapter>(
      OrderManagementHttpAdapter,
      orderManagementService,
      logger,
    );

  const routerDependencies: OrdersRouterDependencies = {
    registerOrderHttpAdapter,
    orderManagementHttpAdapter,
    logger,
  };

  const router = options.router ?? createOrdersRouter(routerDependencies);

  return {
    config,
    logger,
    documentClient,
    orderCreator,
    orderStore,
    productCatalog,
    registerOrderPort: registerOrderService,
    orderMaintenancePort: orderManagementService,
    registerOrderService,
    orderManagementService,
    registerOrderHttpAdapter,
    orderManagementHttpAdapter,
    router,
  };
}

export const composeOrdersModule = createOrdersModule;
export const ordersErrorMiddleware = errorMiddleware;

function loadConfiguration(source: Environment): OrdersAwsConfig {
  const loader = loadOrdersAwsConfig as unknown as OrdersAwsConfigLoader;
  return loader(source);
}

function createDocumentClient(
  config: OrdersAwsConfig,
  logger: Logger,
): DynamoDocumentClient {
  const factory =
    createDynamoDocumentClient as unknown as DocumentClientFactory;
  return factory(config, logger);
}

function instantiateAdapter<T>(
  adapterType: unknown,
  service: unknown,
  logger: Logger,
): T {
  const Adapter = adapterType as unknown as AdapterConstructor<T>;
  return new Adapter(service, logger);
}

export type OrdersModuleLoggerContext = LogContext;
export default createOrdersModule;

// === ARCHIVO: api/src/orders/adapters/inbound/order-management.http-adapter.ts ===
import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '../../../shared/logger';
import type { OrderMaintenancePort } from '../../application/ports/order-maintenance.port';
import type { OrderQueryPort } from '../../application/ports/order-store.port';

/**
 * Adaptador HTTP de entrada para la consulta, actualización y eliminación de órdenes.
 * Traduce las peticiones HTTP a casos de uso del puerto de aplicación.
 */
export class OrderManagementHttpAdapter {
  constructor(
    private readonly service: OrderMaintenancePort & OrderQueryPort,
    private readonly logger?: Logger,
  ) {}

  // TODO(reto): listar órdenes con limit y cursor opaco, validando la entrada con Zod y mapeando OrderPage a OrderPageResponse.
  async list(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): list');
  }

  // TODO(reto): validar UpdateOrderRequest con Zod, construir UpdateOrderCommand y responder 200 con OrderResponse.
  async update(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  // TODO(reto): validar DeleteOrderRequest con Zod, invocar deleteOrder con expectedVersion y responder 204 sin cuerpo.
  async remove(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): remove');
  }
}

// === ARCHIVO: api/src/orders/adapters/inbound/register-order.http-adapter.ts ===
import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '../../../shared/logger';
import type { RegisterOrderPort } from '../../application/ports/register-order.port';

/**
 * Adaptador HTTP de entrada para el registro de nuevas órdenes.
 * Valida el cuerpo de la petición y delega en el caso de uso de registro.
 */
export class RegisterOrderHttpAdapter {
  constructor(
    private readonly service: RegisterOrderPort,
    private readonly logger?: Logger,
  ) {}

  // TODO(reto): validar RegisterOrderRequest con Zod, construir RegisterOrderCommand y responder 201 con OrderResponse.
  async register(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): register');
  }

  // TODO(reto): alias del manejador de creación para el router; reutilizar la lógica de register.
  async handle(request: Request, response: Response, next: NextFunction): Promise<void> {
    throw new Error('TODO(reto): handle');
  }
}

// === ARCHIVO: client/src/main.tsx ===
import { Component, StrictMode } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { OrderManagementPanel } from './features/orders/components/OrderManagementPanel';

interface PanelErrorBoundaryProps {
  children: ReactNode;
}

interface PanelErrorBoundaryState {
  hasError: boolean;
}

/**
 * Frontera de error de la aplicación: si el panel lanza una excepción durante
 * el render, la interfaz muestra un mensaje accesible en lugar de dejar la
 * pantalla en blanco.
 */
class PanelErrorBoundary extends Component<PanelErrorBoundaryProps, PanelErrorBoundaryState> {
  state: PanelErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PanelErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Fallo al renderizar el panel de órdenes', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <p>No fue posible mostrar el panel de órdenes. Recarga la página para intentarlo de nuevo.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz para montar la aplicación.');
}

createRoot(rootElement).render(
  <StrictMode>
    <PanelErrorBoundary>
      <OrderManagementPanel pageSize={10} />
    </PanelErrorBoundary>
  </StrictMode>,
);

// === ARCHIVO: client/package.json ===
{
  "name": "reto-react",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc --noEmit && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "vitest": "4.0.18"
  },
  "devDependencies": {
    "@types/react": "18.3.31",
    "@types/react-dom": "18.3.7",
    "@vitejs/plugin-react": "4.7.0",
    "typescript": "5.7.3",
    "vite": "5.4.21"
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": [
      "ES2020",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "strictPropertyInitialization": false,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "useDefineForClassFields": true,
    "types": [
      "vite/client"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "src/**/*.test.ts",
    "src/**/*.test.tsx",
    "src/**/*.spec.ts",
    "src/**/*.spec.tsx"
  ]
}

// === ARCHIVO: client/vite.config.ts ===
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()] });

// === ARCHIVO: client/index.html ===
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reto</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

// === ARCHIVO: client/src/vite-env.d.ts ===
/// <reference types="vite/client" />

// === ARCHIVO: client/src/features/orders/model/orders.ts ===
/**
 * Contratos del dominio de órdenes compartidos por el formulario, el puerto
 * de aplicación y el panel de administración. Los nombres y las formas de
 * estos tipos reflejan la API HTTP del componente servidor.
 */

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderItemView {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface RegisterOrderRequest {
  orderId: string;
  customerId: string;
  items: OrderItemInput[];
  currency?: string;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  items: OrderItemView[];
  total: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor: string | null;
}

export interface UpdateOrderRequest {
  customerId: string;
  items: OrderItemInput[];
  status: string;
  expectedVersion: number;
}

export interface DeleteOrderRequest {
  expectedVersion: number;
}

export interface ErrorBody {
  code: string;
  message: string;
  details?: string[];
}

/** Criterios opcionales de paginación para el listado de órdenes. */
export interface OrdersQuery {
  limit?: number;
  cursor?: string;
}

/** Estado de la orden tal como lo devuelve el servidor (texto libre en el contrato). */
export type EstadoPedido = string;

/** Plato de la carta; el precio lo fija el servidor y el navegador solo lo muestra. */
export interface Plato {
  productId: string;
  nombre: string;
  precio: number;
}

/** Línea de una orden ya persistida, con la misma forma que OrderItemView. */
export type LineaPedido = OrderItemView;

/**
 * Orden vista como snapshot de interfaz. Su forma es compatible con
 * OrderResponse para poder combinarla con él sin conflictos de tipo.
 */
export interface Pedido {
  orderId: string;
  customerId: string;
  items: LineaPedido[];
  total: number;
  currency: string;
  status: EstadoPedido;
  version: number;
  createdAt: string;
  updatedAt: string;
}

/** Alias del cuerpo de registro usado por los adaptadores de transporte. */
export type cuerpo = RegisterOrderRequest;

/**
 * Exclusión solicitada para una línea, por ejemplo "sin cebolla". Es estado
 * de edición de la interfaz: el contrato HTTP actual solo transporta
 * productId y quantity, por lo que las exclusiones no se envían al servidor.
 */
export type OrderExclusion = string;

export interface OrderLineDraft {
  productId: string;
  quantity: number;
  exclusions: OrderExclusion[];
}

export interface OrderDraft {
  orderId: string;
  customerId: string;
  currency: string;
  items: OrderLineDraft[];
}

/** Alias de lectura frecuente en componentes y pruebas. */
export type Order = OrderResponse;
export type OrderPage = OrderPageResponse;
export type CreateOrderBody = RegisterOrderRequest;

export const DEFAULT_ORDERS_LIMIT = 20;
export const DEFAULT_CURRENCY = 'USD';

export function createOrderLineDraft(productId = '', quantity = 1): OrderLineDraft {
  return {
    productId: productId.trim(),
    quantity: Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 1,
    exclusions: [],
  };
}

export function createEmptyOrderDraft(orderId = ''): OrderDraft {
  return {
    orderId,
    customerId: '',
    currency: DEFAULT_CURRENCY,
    items: [createOrderLineDraft()],
  };
}

export function normalizeExclusions(exclusions: readonly OrderExclusion[]): OrderExclusion[] {
  const seen = new Set<string>();
  const normalized: OrderExclusion[] = [];

  for (const rawExclusion of exclusions) {
    const exclusion = rawExclusion.trim().replace(/\s+/g, ' ');
    const key = exclusion.toLocaleLowerCase();
    if (exclusion.length > 0 && !seen.has(key)) {
      seen.add(key);
      normalized.push(exclusion);
    }
  }

  return normalized;
}

/**
 * Convierte las líneas editables al cuerpo que acepta la API. Descarta
 * espacios, agrupa productos repetidos y conserva únicamente cantidades
 * enteras positivas; no calcula precios ni totales en el navegador.
 */
export function toOrderItemInputs(lines: readonly OrderLineDraft[]): OrderItemInput[] {
  const quantities = new Map<string, number>();

  for (const line of lines) {
    const productId = line.productId.trim();
    if (productId.length === 0 || !Number.isFinite(line.quantity)) {
      continue;
    }
    const quantity = Math.floor(line.quantity);
    if (quantity <= 0) {
      continue;
    }
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }

  return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
}

export function toRegisterOrderRequest(draft: OrderDraft): RegisterOrderRequest {
  const currency = draft.currency.trim().toUpperCase();
  return {
    orderId: draft.orderId.trim(),
    customerId: draft.customerId.trim(),
    items: toOrderItemInputs(draft.items),
    ...(currency.length > 0 ? { currency } : {}),
  };
}

export function formatMoney(amount: number, currency: string): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const normalizedCurrency = currency.trim().toUpperCase() || DEFAULT_CURRENCY;

  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: normalizedCurrency,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${normalizedCurrency} ${safeAmount.toFixed(2)}`;
  }
}

export function hasNextPage(page: OrderPageResponse | null | undefined): boolean {
  return typeof page?.nextCursor === 'string' && page.nextCursor.length > 0;
}

// === ARCHIVO: client/src/features/orders/model/api-error.ts ===
import type { ErrorBody } from './orders';

export interface ApiErrorInit {
  code: string;
  message: string;
  status?: number;
  details?: string[];
}

export const UNKNOWN_API_ERROR_CODE = 'UNKNOWN_ERROR';
export const UNEXPECTED_ERROR_CODE = 'UNEXPECTED_ERROR';

/**
 * Error normalizado que cruza el adaptador HTTP y el estado de la interfaz.
 * Los componentes nunca necesitan inspeccionar Response ni conocer el formato
 * interno de un fallo de red para decidir qué mensaje mostrar.
 */
export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details: string[];

  constructor(init: ApiErrorInit);
  constructor(status: number, body: ErrorBody);
  constructor(code: string, message: string, status?: number, details?: string[]);
  constructor(
    initOrStatusOrCode: ApiErrorInit | number | string,
    bodyOrMessage?: ErrorBody | string,
    status = 0,
    details: string[] = [],
  ) {
    const normalized = normalizeApiErrorInit(initOrStatusOrCode, bodyOrMessage, status, details);
    super(normalized.message);

    this.name = 'ApiError';
    this.code = normalized.code;
    this.status = normalized.status;
    this.details = normalized.details;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  get isVersionConflict(): boolean {
    return this.status === 409;
  }

  get isValidationError(): boolean {
    return this.status === 400 || this.status === 422;
  }

  toBody(): ErrorBody {
    return {
      code: this.code,
      message: this.message,
      ...(this.details.length > 0 ? { details: [...this.details] } : {}),
    };
  }

  static fromBody(body: Partial<ErrorBody> | null | undefined, status = 0): ApiError {
    return new ApiError({
      code: typeof body?.code === 'string' && body.code.length > 0
        ? body.code
        : UNKNOWN_API_ERROR_CODE,
      message: typeof body?.message === 'string' && body.message.length > 0
        ? body.message
        : 'La solicitud no pudo completarse.',
      status,
      details: Array.isArray(body?.details)
        ? body.details.filter((detail): detail is string => typeof detail === 'string')
        : [],
    });
  }

  static fromUnknown(error: unknown, fallbackMessage = 'Ocurrió un error inesperado.'): ApiError {
    if (isApiError(error)) {
      return error;
    }
    if (error instanceof Error) {
      return new ApiError({
        code: UNEXPECTED_ERROR_CODE,
        message: error.message || fallbackMessage,
      });
    }
    return new ApiError({
      code: UNEXPECTED_ERROR_CODE,
      message: fallbackMessage,
    });
  }
}

function normalizeApiErrorInit(
  initOrStatusOrCode: ApiErrorInit | number | string,
  bodyOrMessage?: ErrorBody | string,
  status = 0,
  details: string[] = [],
): Required<ApiErrorInit> {
  if (typeof initOrStatusOrCode === 'number') {
    const body = typeof bodyOrMessage === 'object' && bodyOrMessage !== null
      ? bodyOrMessage
      : undefined;
    return {
      code: body?.code ?? UNKNOWN_API_ERROR_CODE,
      message: body?.message ?? 'La solicitud no pudo completarse.',
      status: initOrStatusOrCode,
      details: [...(body?.details ?? [])],
    };
  }

  if (typeof initOrStatusOrCode === 'string') {
    return {
      code: initOrStatusOrCode,
      message: typeof bodyOrMessage === 'string' ? bodyOrMessage : 'La solicitud no pudo completarse.',
      status,
      details: [...details],
    };
  }

  return {
    code: initOrStatusOrCode.code,
    message: initOrStatusOrCode.message,
    status: initOrStatusOrCode.status ?? 0,
    details: [...(initOrStatusOrCode.details ?? [])],
  };
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isVersionConflict(error: unknown): boolean {
  return isApiError(error) && error.status === 409;
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.details.length > 0
      ? `${error.message} ${error.details.join(' ')}`
      : error.message;
  }
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

// === ARCHIVO: client/src/features/orders/api/orders-api.port.ts ===
import type {
  DeleteOrderRequest,
  OrderPageResponse,
  OrderResponse,
  OrdersQuery,
  RegisterOrderRequest,
  UpdateOrderRequest,
} from '../model/orders';

/**
 * Puerto de aplicación de la feature de órdenes.
 *
 * El formulario, el panel y el hook de estado dependen de esta abstracción y
 * no de fetch ni de una URL concreta. Un adaptador HTTP la implementa en
 * producción y las pruebas pueden sustituirla por un doble en memoria sin
 * cambiar la lógica de presentación.
 */
export interface OrdersApi {
  /**
   * Obtiene una página de órdenes. La ausencia de query solicita la primera
   * página con los valores por defecto del servidor.
   */
  listOrders(query?: OrdersQuery): Promise<OrderPageResponse>;

  /**
   * Registra una orden completa y devuelve la representación persistida,
   * incluidos precios, total, estado y versión inicial calculados por el API.
   */
  createOrder(request: RegisterOrderRequest): Promise<OrderResponse>;

  /**
   * Reemplaza los datos editables de una orden usando expectedVersion como
   * control optimista de concurrencia. Un conflicto de versión se propaga
   * como ApiError con estado HTTP 409.
   */
  updateOrder(orderId: string, request: UpdateOrderRequest): Promise<OrderResponse>;

  /**
   * Elimina una orden únicamente si la versión esperada sigue siendo la
   * vigente. La respuesta exitosa no contiene cuerpo.
   */
  deleteOrder(orderId: string, request: DeleteOrderRequest): Promise<void>;
}

/** Alias explícito para quienes prefieren nombrar el puerto por su rol. */
export type OrdersApiPort = OrdersApi;

/** Dependencias necesarias para construir el adaptador de la feature. */
export interface OrdersApiFactoryOptions {
  baseUrl: string;
  fetcher?: typeof fetch;
  timeoutMs?: number;
}

export type OrdersApiFactory = (options: OrdersApiFactoryOptions) => OrdersApi;

/**
 * Clave estable para composición o inyección manual en pruebas. No se usa un
 * contenedor global: la implementación concreta se entrega por propiedades a
 * los componentes que la consumen.
 */
export const ORDERS_API_PORT = Symbol('OrdersApi');

// === ARCHIVO: client/src/features/orders/components/OrderRegistrationForm.tsx ===
import { createContext, useContext, useId, useRef, useState } from 'react';
import type { FormEvent, ReactElement } from 'react';

import { ApiError } from '../model/api-error';
import type { OrdersApi } from '../api/orders-api.port';
import {
  cuerpo,
  sin,
  type CreateOrderBody,
  type EstadoPedido,
  type LineaPedido,
  type OrderExclusion,
  type OrderItemInput,
  type OrderLineDraft,
  type OrderResponse,
  type Pedido,
  type Plato,
} from '../model/orders';
import * as ordersApiConfig from '../orders-api.config';

export type PlatoFormulario = Plato;
export type LineaPedidoFormulario = LineaPedido;
export type PedidoFormulario = Pedido;
export type EstadoPedidoFormulario = EstadoPedido;

export interface OrderRegistrationFormProps {
  api?: OrdersApi;
  ordersApi?: OrdersApi;
  onCreated?: (order: OrderResponse) => void;
}

interface ProductoDisponible {
  productId: string;
  nombre: string;
  referencia?: Plato;
}

interface LineaFormulario {
  id: string;
  productId: string;
  quantity: string;
  exclusions: string;
  referencia?: LineaPedido;
}

interface SubmissionError {
  title: string;
  message: string;
  details: string[];
  retryable: boolean;
}

type OrdersApiAlias = {
  listOrders?: OrdersApi['listOrders'];
  createOrder?: OrdersApi['createOrder'];
  updateOrder?: OrdersApi['updateOrder'];
  deleteOrder?: OrdersApi['deleteOrder'];
  list?: OrdersApi['listOrders'];
  create?: OrdersApi['createOrder'];
  update?: OrdersApi['updateOrder'];
  remove?: OrdersApi['deleteOrder'];
  delete?: OrdersApi['deleteOrder'];
};

const PRODUCTOS_SUGERIDOS: readonly ProductoDisponible[] = [
  { productId: 'PLATO-001', nombre: 'Plato del día' },
  { productId: 'PLATO-002', nombre: 'Plato vegetariano' },
  { productId: 'BEBIDA-001', nombre: 'Bebida natural' },
];

export const OrderRegistrationFormApiContext = createContext<OrdersApi | null>(null);

let secuenciaLineas = 0;

function nuevaLinea(): LineaFormulario {
  secuenciaLineas += 1;
  return {
    id: `linea-${secuenciaLineas}`,
    productId: '',
    quantity: '1',
    exclusions: '',
  };
}

function isOrdersApi(value: unknown): value is OrdersApi {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return [
    'listOrders',
    'createOrder',
    'updateOrder',
    'deleteOrder',
    'list',
    'create',
    'update',
    'remove',
    'delete',
  ].some((method) => typeof candidate[method] === 'function');
}

function readConfiguredOrdersApi(): OrdersApi | null {
  const moduleExports = ordersApiConfig as unknown as Record<string, unknown>;
  for (const key of ['ordersApi', 'api', 'default']) {
    const candidate = moduleExports[key];
    if (isOrdersApi(candidate)) {
      return candidate;
    }
  }
  return null;
}

function readGlobalOrdersApi(): OrdersApi | null {
  const runtime = globalThis as typeof globalThis & { __ORDERS_API__?: unknown };
  return isOrdersApi(runtime.__ORDERS_API__) ? runtime.__ORDERS_API__ : null;
}

function methodUnavailable<T>(methodName: string): Promise<T> {
  return Promise.reject(
    new ApiError(
      'ORDERS_API_METHOD_UNAVAILABLE',
      `El servicio de órdenes no implementa la operación ${methodName}.`,
      0,
    ),
  );
}

function adaptOrdersApi(service: OrdersApi): OrdersApi {
  const candidate = service as unknown as OrdersApiAlias;
  const listOrders = candidate.listOrders ?? candidate.list;
  const createOrder = candidate.createOrder ?? candidate.create;
  const updateOrder = candidate.updateOrder ?? candidate.update;
  const deleteOrder = candidate.deleteOrder ?? candidate.delete ?? candidate.remove;

  return {
    listOrders: listOrders
      ? (query) => listOrders.call(service, query)
      : () => methodUnavailable('listOrders'),
    createOrder: createOrder
      ? (request) => createOrder.call(service, request)
      : () => methodUnavailable('createOrder'),
    updateOrder: updateOrder
      ? (orderId, request) => updateOrder.call(service, orderId, request)
      : () => methodUnavailable('updateOrder'),
    deleteOrder: deleteOrder
      ? (orderId, request) => deleteOrder.call(service, orderId, request)
      : () => methodUnavailable('deleteOrder'),
  };
}

function normalizarExclusiones(rawValue: string): OrderExclusion[] {
  const values = rawValue
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (values.length === 0) {
    return [];
  }

  try {
    const normalizador = sin as unknown as (
      exclusions: readonly OrderExclusion[],
    ) => OrderExclusion[];
    const normalized = normalizador(values);
    return Array.isArray(normalized)
      ? normalized.filter((value): value is string => typeof value === 'string' && value.length > 0)
      : values;
  } catch {
    return Array.from(new Set(values));
  }
}

function agruparItems(lines: readonly OrderLineDraft[]): OrderItemInput[] {
  const quantities = new Map<string, number>();
  for (const line of lines) {
    quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + line.quantity);
  }
  return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
}

function construirItems(lines: readonly OrderLineDraft[]): OrderItemInput[] {
  try {
    const constructorCuerpo = cuerpo as unknown as (
      lineas: readonly OrderLineDraft[],
    ) => unknown;
    const built = constructorCuerpo(lines);

    if (Array.isArray(built)) {
      return built as OrderItemInput[];
    }

    if (built && typeof built === 'object') {
      const possibleItems = (built as { items?: unknown }).items;
      if (Array.isArray(possibleItems)) {
        return possibleItems as OrderItemInput[];
      }
    }
  } catch {
    // La validación local conserva un cuerpo mínimo válido si el adaptador de dominio falla.
  }

  return agruparItems(lines);
}

function formatearTotal(amount: number, currency: string): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `${currency || 'USD'} ${safeAmount.toFixed(2)}`;
}

export function OrderRegistrationForm({
  api,
  ordersApi,
  onCreated,
}: OrderRegistrationFormProps = {}): ReactElement {
  const baseId = useId();
  const contextApi = useContext(OrderRegistrationFormApiContext);
  const service = api ?? ordersApi ?? contextApi ?? readGlobalOrdersApi() ?? readConfiguredOrdersApi();

  const [orderId, setOrderId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [lineas, setLineas] = useState<LineaFormulario[]>(() => [nuevaLinea()]);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [submissionError, setSubmissionError] = useState<SubmissionError | null>(null);
  const [confirmation, setConfirmation] = useState<OrderResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const limpiarMensajes = (): void => {
    setSubmissionError(null);
    setConfirmation(null);
  };

  const actualizarLinea = (
    lineId: string,
    field: keyof Pick<LineaFormulario, 'productId' | 'quantity' | 'exclusions'>,
    value: string,
  ): void => {
    setLineas((current) =>
      current.map((linea) => (linea.id === lineId ? { ...linea, [field]: value } : linea)),
    );
    limpiarMensajes();
  };

  const agregarLinea = (): void => {
    setLineas((current) => [...current, nuevaLinea()]);
    limpiarMensajes();
  };

  const eliminarLinea = (lineId: string): void => {
    setLineas((current) =>
      current.length === 1 ? current : current.filter((linea) => linea.id !== lineId),\n    );
    limpiarMensajes();
  };

  const validar = (): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!orderId.trim()) {
      errors.orderId = 'Ingresa el identificador de la orden.';
    }\n    if (!customerId.trim()) {
      errors.customerId = 'Ingresa el identificador del cliente.';
    }\n\n    const normalizedCurrency = currency.trim().toUpperCase();
    if (normalizedCurrency && !/^[A-Z]{3}$/.test(normalizedCurrency)) {
      errors.currency = 'La moneda debe tener tres letras, por ejemplo USD o COP.';
    }\n\n    if (lineas.length === 0) {
      errors.items = 'Agrega al menos un producto a la orden.';
    }\n\n    for (const linea of lineas) {
      if (!linea.productId.trim()) {
        errors[`${linea.id}.productId`] = 'Indica el producto de esta línea.';
      }\n\n      const quantity = Number(linea.quantity);\n      if (!linea.quantity.trim() || !Number.isInteger(quantity) || quantity <= 0) {
        errors[`${linea.id}.quantity`] = 'La cantidad debe ser un entero mayor que cero.';
      }\n    }\n\n    return errors;\n  };\n\n  const procesarEnvio = async (): Promise<void> => {\n    if (submittingRef.current) {\n      return;\n    }\n\n    const errors = validar();\n    setValidationErrors(errors);\n    setSubmissionError(null);\n    setConfirmation(null);\n\n    if (Object.keys(errors).length > 0) {\n      return;\n    }\n\n    if (!service) {\n      setSubmissionError({\n        title: 'Servicio no disponible',\n        message: 'No se configuró el servicio de órdenes para registrar el pedido.',\n        details: [],\n        retryable: false,\n      });\n      return;\n    }\n\n    const lineasBorrador: OrderLineDraft[] = lineas.map((linea) => ({\n      productId: linea.productId.trim(),\n      quantity: Number(linea.quantity),\n      exclusions: normalizarExclusiones(linea.exclusions),\n    }));\n\n    const normalizedCurrency = currency.trim().toUpperCase();\n    const request: CreateOrderBody = {\n      orderId: orderId.trim(),\n      customerId: customerId.trim(),\n      items: construirItems(lineasBorrador),\n    };\n\n    if (normalizedCurrency) {\n      request.currency = normalizedCurrency;\n    }\n\n    submittingRef.current = true;\n    setIsSubmitting(true);\n\n    try {\n      const created = await adaptOrdersApi(service).createOrder(request);\n      setConfirmation(created);\n      onCreated?.(created);\n    } catch (error) {\n      const apiError = ApiError.fromUnknown(error, 'No se pudo registrar la orden.');\n      const isDuplicate = apiError.status === 409;\n      const isNetworkFailure = apiError.status === 0;\n\n      setSubmissionError({\n        title: isDuplicate\n          ? 'La orden no se puede registrar'\n          : isNetworkFailure\n            ? 'No hay comunicación con el servicio'\n            : 'No se pudo registrar la orden',\n        message: isDuplicate\n          ? 'Ya existe una orden con ese identificador o la operación entra en conflicto con el estado actual. Conservamos los datos para que puedas corregirlos.'\n          : isNetworkFailure\n            ? 'La solicitud no llegó al servidor. Puedes reintentar explícitamente sin perder lo capturado.'\n            : apiError.message,\n        details: apiError.details,\n        retryable: isNetworkFailure || apiError.status >= 500,\n      });\n    } finally {\n      submittingRef.current = false;\n      setIsSubmitting(false);\n    }\n  };\n\n  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {\n    event.preventDefault();\n    void procesarEnvio();\n  };\n\n  const summaryId = `${baseId}-validation-summary`;\n\n  return (\n    <section aria-labelledby={`${baseId}-title`}>\n      <h2 id={`${baseId}-title`}>Registrar orden</h2>\n      <p>Completa los datos del cliente y configura una o más líneas de productos.</p>\n\n      <form onSubmit={handleSubmit} noValidate aria-describedby={summaryId}>\n        {Object.keys(validationErrors).length > 0 && (\n          <div id={summaryId} role=\"alert\">\n            Revisa los campos marcados antes de registrar la orden.\n          </div>\n        )}\n\n        <div>\n          <label htmlFor={`${baseId}-order-id`}>ID de la orden</label>\n          <input\n            id={`${baseId}-order-id`}\n            name=\"orderId\"\n            value={orderId}\n            onChange={(event) => {\n              setOrderId(event.target.value);\n              limpiarMensajes();\n            }}\n            aria-invalid={Boolean(validationErrors.orderId)}\n            aria-describedby={validationErrors.orderId ? `${baseId}-order-id-error` : undefined}\n            autoComplete=\"off\"\n          />\n          {validationErrors.orderId && (\n            <p id={`${baseId}-order-id-error`}>{validationErrors.orderId}</p>\n          )}\n        </div>\n\n        <div>\n          <label htmlFor={`${baseId}-customer-id`}>ID del cliente</label>\n          <input\n            id={`${baseId}-customer-id`}\n            name=\"customerId\"\n            value={customerId}\n            onChange={(event) => {\n              setCustomerId(event.target.value);\n              limpiarMensajes();\n            }}\n            aria-invalid={Boolean(validationErrors.customerId)}\n            aria-describedby={\n              validationErrors.customerId ? `${baseId}-customer-id-error` : undefined\n            }\n            autoComplete=\"off\"\n          />\n          {validationErrors.customerId && (\n            <p id={`${baseId}-customer-id-error`}>{validationErrors.customerId}</p>\n          )}\n        </div>\n\n        <div>\n          <label htmlFor={`${baseId}-currency`}>Moneda (opcional)</label>\n          <input\n            id={`${baseId}-currency`}\n            name=\"currency\"\n            value={currency}\n            maxLength={3}\n            onChange={(event) => {\n              setCurrency(event.target.value.toUpperCase());\n              limpiarMensajes();\n            }}\n            aria-invalid={Boolean(validationErrors.currency)}\n            aria-describedby={validationErrors.currency ? `${baseId}-currency-error` : undefined}\n            autoComplete=\"off\"\n          />\n          {validationErrors.currency && (\n            <p id={`${baseId}-currency-error`}>{validationErrors.currency}</p>\n          )}\n        </div>\n\n        <fieldset>\n          <legend>Productos de la orden</legend>\n          {validationErrors.items && <p role=\"alert\">{validationErrors.items}</p>}\n\n          {lineas.map((linea, index) => {\n            const productError = validationErrors[`${linea.id}.productId`];\n            const quantityError = validationErrors[`${linea.id}.quantity`];\n            const productId = `${baseId}-${linea.id}-product`;\n            const quantityId = `${baseId}-${linea.id}-quantity`;\n            const exclusionsId = `${baseId}-${linea.id}-exclusions`;\n\n            return (\n              <div key={linea.id} role=\"group\" aria-label={`Línea ${index + 1}`}>\n                <div>\n                  <label htmlFor={productId}>{`Producto de la línea ${index + 1}`}</label>\n                  <input\n                    id={productId}\n                    name={`items.${index}.productId`}\n                    list={`${baseId}-productos`}\n                    value={linea.productId}\n                    onChange={(event) =>\n                      actualizarLinea(linea.id, 'productId', event.target.value)\n                    }\n                    aria-invalid={Boolean(productError)}\n                    autoComplete=\"off\"\n                  />\n                  {productError && <p>{productError}</p>}\n                </div>\n\n                <div>\n                  <label htmlFor={quantityId}>{`Cantidad de la línea ${index + 1}`}</label>\n                  <input\n                    id={quantityId}\n                    name={`items.${index}.quantity`}\n                    type=\"number\"\n                    min={1}\n                    step={1}\n                    inputMode=\"numeric\"\n                    value={linea.quantity}\n                    onChange={(event) =>\n                      actualizarLinea(linea.id, 'quantity', event.target.value)\n                    }\n                    aria-invalid={Boolean(quantityError)}\n                  />\n                  {quantityError && <p>{quantityError}</p>}\n                </div>\n\n                <div>\n                  <label htmlFor={exclusionsId}>\n                    {`Exclusiones de la línea ${index + 1} (separadas por coma)`}\n                  </label>\n                  <input\n                    id={exclusionsId}\n                    name={`items.${index}.exclusions`}\n                    value={linea.exclusions}\n                    onChange={(event) =>\n                      actualizarLinea(linea.id, 'exclusions', event.target.value)\n                    }\n                    placeholder=\"sin cebolla, sin picante\"\n                    autoComplete=\"off\"\n                  />\n                </div>\n\n                <button\n                  type=\"button\"\n                  onClick={() => eliminarLinea(linea.id)}\n                  disabled={lineas.length === 1 || isSubmitting}\n                  aria-label={`Quitar línea ${index + 1}`}\n                >\n                  Quitar línea\n                </button>\n              </div>\n            );\n          })}\n\n          <datalist id={`${baseId}-productos`}>\n            {PRODUCTOS_SUGERIDOS.map((producto) => (\n              <option key={producto.productId} value={producto.productId}>\n                {producto.nombre}\n              </option>\n            ))}\n          </datalist>\n\n          <button type=\"button\" onClick={agregarLinea} disabled={isSubmitting}>\n            Agregar línea\n          </button>\n        </fieldset>\n\n        {submissionError && (\n          <div role=\"alert\">\n            <strong>{submissionError.title}</strong>\n            <p>{submissionError.message}</p>\n            {submissionError.details.length > 0 && (\n              <ul>\n                {submissionError.details.map((detail, index) => (\n                  <li key={`${index}-${detail}`}>{detail}</li>\n                ))}\n              </ul>\n            )}\n            {submissionError.retryable && (\n              <button\n                type=\"button\"\n                onClick={() => void procesarEnvio()}\n                disabled={isSubmitting}\n              >\n                Reintentar registro\n              </button>\n            )}\n          </div>\n        )}\n\n        {confirmation && (\n          <div role=\"status\">\n            <strong>Orden registrada correctamente.</strong>\n            <p>\n              Orden {confirmation.orderId} en estado {confirmation.status}. Total:{' '}\n              {formatearTotal(confirmation.total, confirmation.currency)}.\n            </p>\n          </div>\n        )}\n\n        <button type=\"submit\" disabled={isSubmitting} aria-busy={isSubmitting}>\n          {isSubmitting ? 'Registrando…' : 'Registrar orden'}\n        </button>\n      </form>\n    </section>\n  );\n}\n\nexport default OrderRegistrationForm;"}}}}

// === ARCHIVO: client/src/features/orders/components/OrderManagementPanel.tsx ===
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';\nimport type { ReactElement } from 'react';

import { ApiError } from '../model/api-error';
import type { OrdersApi } from '../api/orders-api.port';
import type {\n  DeleteOrderRequest,\n  EstadoPedido,\n  LineaPedido,\n  OrderResponse,\n  Pedido,\n  UpdateOrderRequest,\n} from '../model/orders';\nimport * as ordersApiConfig from '../orders-api.config';

export type EstadoPedidoPanel = EstadoPedido;\nexport type LineaPedidoPanel = LineaPedido;\nexport type PedidoPanel = Pedido;\n\nexport interface OrderManagementPanelProps {\n  api?: OrdersApi;\n  ordersApi?: OrdersApi;\n  pageSize?: number;\n  onOrderUpdated?: (order: OrderResponse) => void;\n  onOrderDeleted?: (orderId: string) => void;\n}\n\ninterface EditableItem {\n  productId: string;\n  quantity: string;\n  unitPrice: number;\n  lineTotal: number;\n}\n\ninterface EditFormState {\n  orderId: string;\n  customerId: string;\n  status: string;\n  items: EditableItem[];\n}\n\ninterface ErrorDetail {\n  title: string;\n  message: string;\n  details: string[];\n  status: number;\n  retryable: boolean;\n}\n\ninterface ConflictState {\n  orderId: string;\n  message: string;\n}\n\ntype OrdersApiAlias = {\n  listOrders?: OrdersApi['listOrders'];\n  createOrder?: OrdersApi['createOrder'];\n  updateOrder?: OrdersApi['updateOrder'];\n  deleteOrder?: OrdersApi['deleteOrder'];\n  list?: OrdersApi['listOrders'];\n  create?: OrdersApi['createOrder'];\n  update?: OrdersApi['updateOrder'];\n  remove?: OrdersApi['deleteOrder'];\n  delete?: OrdersApi['deleteOrder'];\n};\n\nexport const OrderManagementPanelApiContext = createContext<OrdersApi | null>(null);\n\nfunction isOrdersApi(value: unknown): value is OrdersApi {\n  if (typeof value !== 'object' || value === null) {\n    return false;\n  }\n  const candidate = value as Record<string, unknown>;\n  return [\n    'listOrders',\n    'createOrder',\n    'updateOrder',\n    'deleteOrder',\n    'list',\n    'create',\n    'update',\n    'remove',\n    'delete',\n  ].some((method) => typeof candidate[method] === 'function');\n}\n\nfunction readConfiguredOrdersApi(): OrdersApi | null {\n  const moduleExports = ordersApiConfig as unknown as Record<string, unknown>;\n  for (const key of ['ordersApi', 'api', 'default']) {\n    const candidate = moduleExports[key];\n    if (isOrdersApi(candidate)) {\n      return candidate;\n    }\n  }\n  return null;\n}\n\nfunction readGlobalOrdersApi(): OrdersApi | null {\n  const runtime = globalThis as typeof globalThis & { __ORDERS_API__?: unknown };\n  return isOrdersApi(runtime.__ORDERS_API__) ? runtime.__ORDERS_API__ : null;\n}\n\nfunction methodUnavailable<T>(methodName: string): Promise<T> {\n  return Promise.reject(\n    new ApiError(\n      'ORDERS_API_METHOD_UNAVAILABLE',\n      `El servicio de órdenes no implementa la operación ${methodName}.`,\n      0,\n    ),\n  );\n}\n\nfunction adaptOrdersApi(service: OrdersApi): OrdersApi {\n  const candidate = service as unknown as OrdersApiAlias;\n  const listOrders = candidate.listOrders ?? candidate.list;\n  const createOrder = candidate.createOrder ?? candidate.create;\n  const updateOrder = candidate.updateOrder ?? candidate.update;\n  const deleteOrder = candidate.deleteOrder ?? candidate.delete ?? candidate.remove;\n\n  return {\n    listOrders: listOrders\n      ? (query) => listOrders.call(service, query)\n      : () => methodUnavailable('listOrders'),\n    createOrder: createOrder\n      ? (request) => createOrder.call(service, request)\n      : () => methodUnavailable('createOrder'),\n    updateOrder: updateOrder\n      ? (orderId, request) => updateOrder.call(service, orderId, request)\n      : () => methodUnavailable('updateOrder'),\n    deleteOrder: deleteOrder\n      ? (orderId, request) => deleteOrder.call(service, orderId, request)\n      : () => methodUnavailable('deleteOrder'),\n  };\n}\n\nfunction describirError(error: unknown, fallback: string): ErrorDetail {\n  const apiError = ApiError.fromUnknown(error, fallback);\n  const isNetworkFailure = apiError.status === 0;\n\n  return {\n    title: fallback,\n    message: isNetworkFailure\n      ? 'No fue posible comunicarse con el servicio de órdenes.'\n      : apiError.message || fallback,\n    details: apiError.details,\n    status: apiError.status,\n    retryable: isNetworkFailure || apiError.status >= 500,\n  };\n}\n\nfunction formatearTotal(amount: number, currency: string): string {\n  const safeAmount = Number.isFinite(amount) ? amount : 0;\n  return `${currency || 'USD'} ${safeAmount.toFixed(2)}`;\n}\n\nexport function OrderManagementPanel({\n  api,\n  ordersApi,\n  pageSize = 10,\n  onOrderUpdated,\n  onOrderDeleted,\n}: OrderManagementPanelProps = {}): ReactElement {\n  const baseId = useId();\n  const contextApi = useContext(OrderManagementPanelApiContext);\n  const service = api ?? ordersApi ?? contextApi ?? readGlobalOrdersApi() ?? readConfiguredOrdersApi();\n  const limite = Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 10;\n\n  const [orders, setOrders] = useState<OrderResponse[]>([]);\n  const [nextCursor, setNextCursor] = useState<string | null>(null);\n  const [isInitialLoading, setIsInitialLoading] = useState(true);\n  const [isRefreshing, setIsRefreshing] = useState(false);\n  const [isLoadingMore, setIsLoadingMore] = useState(false);\n  const [listError, setListError] = useState<ErrorDetail | null>(null);\n  const [notice, setNotice] = useState<string | null>(null);\n\n  const [editing, setEditing] = useState<EditFormState | null>(null);\n  const [editValidationErrors, setEditValidationErrors] = useState<Record<string, string>>({});\n  const [editError, setEditError] = useState<ErrorDetail | null>(null);\n  const [conflict, setConflict] = useState<ConflictState | null>(null);\n  const [isUpdating, setIsUpdating] = useState(false);\n  const updatingRef = useRef(false);\n\n  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);\n  const [deleteError, setDeleteError] = useState<(ErrorDetail & { orderId: string }) | null>(null);\n  const [deletingId, setDeletingId] = useState<string | null>(null);\n  const deletingRef = useRef(false);\n\n  const listRequestRef = useRef(0);\n  const mountedRef = useRef(true);\n\n  async function cargarPrimeraPagina(modo: 'inicial' | 'recarga' = 'inicial'): Promise<boolean> {\n    if (!service) {\n      if (mountedRef.current) {\n        setListError({\n          title: 'Servicio no disponible',\n          message: 'No se configuró el servicio para consultar las órdenes.',\n          details: [],\n          status: 0,\n          retryable: false,\n        });\n        setIsInitialLoading(false);\n        setIsRefreshing(false);\n      }\n      return false;\n    }\n\n    const requestId = listRequestRef.current + 1;\n    listRequestRef.current = requestId;\n\n    if (modo === 'inicial') {\n      setIsInitialLoading(true);\n    } else {\n      setIsRefreshing(true);\n    }\n    setListError(null);\n\n    try {\n      const page = await adaptOrdersApi(service).listOrders({ limit: limite });\n      if (!mountedRef.current || listRequestRef.current !== requestId) {\n        return false;\n      }\n\n      setOrders(Array.isArray(page.items) ? page.items : []);\n      setNextCursor(typeof page.nextCursor === 'string' ? page.nextCursor : null);\n      return true;\n    } catch (error) {\n      if (!mountedRef.current || listRequestRef.current !== requestId) {\n        return false;\n      }\n\n      const detail = describirError(error, 'No se pudieron cargar las órdenes');\n      setListError(detail);\n      return false;\n    } finally {\n      if (mountedRef.current && listRequestRef.current === requestId) {\n        setIsInitialLoading(false);\n        setIsRefreshing(false);\n      }\n    }\n  }\n\n  useEffect(() => {\n    mountedRef.current = true;\n    void cargarPrimeraPagina('inicial');\n\n    return () => {\n      mountedRef.current = false;\n      listRequestRef.current += 1;\n    };\n  }, [service, limite]);\n\n  const cargarMas = async (): Promise<void> => {\n    if (!nextCursor || isLoadingMore) {\n      return;\n    }\n\n    if (!service) {\n      setListError({\n        title: 'Servicio no disponible',\n        message: 'No se configuró el servicio para consultar las órdenes.',\n        details: [],\n        status: 0,\n        retryable: false,\n      });\n      return;\n    }\n\n    setIsLoadingMore(true);\n    setListError(null);\n\n    try {\n      const page = await adaptOrdersApi(service).listOrders({\n        limit: limite,\n        cursor: nextCursor,\n      });\n\n      setOrders((current) => {\n        const knownIds = new Set(current.map((order) => order.orderId));\n        const newOrders = (Array.isArray(page.items) ? page.items : []).filter(\n          (order) => !knownIds.has(order.orderId),\n        );\n        return [...current, ...newOrders];\n      });\n      setNextCursor(typeof page.nextCursor === 'string' ? page.nextCursor : null);\n    } catch (error) {\n      setListError(describirError(error, 'No se pudo cargar la siguiente página'));\n    } finally {\n      setIsLoadingMore(false);\n    }\n  };\n\n  const iniciarEdicion = (order: OrderResponse): void => {\n    if (updatingRef.current || deletingRef.current) {\n      return;\n    }\n\n    setEditing({\n      orderId: order.orderId,\n      customerId: order.customerId,\n      status: order.status,\n      items: order.items.map((item) => ({\n        productId: item.productId,\n        quantity: String(item.quantity),\n        unitPrice: item.unitPrice,\n        lineTotal: item.lineTotal,\n      })),\n    });\n    setEditValidationErrors({});\n    setEditError(null);\n    setConflict(null);\n    setNotice(null);\n  };\n\n  const actualizarCantidad = (index: number, quantity: string): void => {\n    setEditing((current) =>\n      current\n        ? {\n            ...current,\n            items: current.items.map((item, itemIndex) =>\n              itemIndex === index ? { ...item, quantity } : item,\n            ),\n          }\n        : current,\n    );\n    setEditError(null);\n  };\n\n  const validarEdicion = (form: EditFormState): Record<string, string> => {\n    const errors: Record<string, string> = {};\n\n    if (!form.customerId.trim()) {\n      errors.customerId = 'Indica el cliente de la orden.';\n    }\n    if (!form.status.trim()) {\n      errors.status = 'Indica el estado de la orden.';\n    }\n    if (form.items.length === 0) {\n      errors.items = 'La orden debe conservar al menos un producto.';\n    }\n\n    form.items.forEach((item, index) => {\n      if (!item.productId.trim()) {\n        errors[`item-${index}-productId`] = 'El producto no puede estar vacío.';\n      }\n      const quantity = Number(item.quantity);\n      if (!item.quantity.trim() || !Number.isInteger(quantity) || quantity <= 0) {\n        errors[`item-${index}-quantity`] = 'La cantidad debe ser un entero mayor que cero.';\n      }\n    });\n\n    return errors;\n  };\n\n  const guardarEdicion = async (): Promise<void> => {\n    if (!editing || updatingRef.current) {\n      return;\n    }\n\n    if (conflict?.orderId === editing.orderId) {\n      return;\n    }\n\n    const validationErrors = validarEdicion(editing);\n    setEditValidationErrors(validationErrors);\n    setEditError(null);\n\n    if (Object.keys(validationErrors).length > 0) {\n      return;\n    }\n\n    const visibleOrder = orders.find((order) => order.orderId === editing.orderId);\n    if (!visibleOrder) {\n      setEditError({\n        title: 'La orden ya no está disponible',\n        message: 'Recarga la lista antes de intentar una nueva actualización.',\n        details: [],\n        status: 0,\n        retryable: false,\n      });\n      return;\n    }\n\n    if (!service) {\n      setEditError({\n        title: 'Servicio no disponible',\n        message: 'No se configuró el servicio para actualizar la orden.',\n        details: [],\n        status: 0,\n        retryable: false,\n      });\n      return;\n    }\n\n    const request: UpdateOrderRequest = {\n      customerId: editing.customerId.trim(),\n      status: editing.status.trim(),\n      items: editing.items.map((item) => ({\n        productId: item.productId.trim(),\n        quantity: Number(item.quantity),\n      })),\n      expectedVersion: visibleOrder.version,\n    };\n\n    updatingRef.current = true;\n    setIsUpdating(true);\n    setNotice(null);\n\n    try {\n      const updated = await adaptOrdersApi(service).updateOrder(visibleOrder.orderId, request);\n\n      setOrders((current) =>\n        current.map((order) => (order.orderId === visibleOrder.orderId ? updated : order)),\n      );\n      setEditing(null);\n      setEditValidationErrors({});\n      setConflict(null);\n      setNotice(`Orden ${updated.orderId} actualizada. Versión vigente: ${updated.version}.`);\n      onOrderUpdated?.(updated);\n    } catch (error) {\n      const detail = describirError(error, 'No se pudo actualizar la orden');\n\n      if (detail.status === 409) {\n        const conflictMessage =\n          'La orden cambió en el servidor. Se conserva el estado conocido y debes recargar antes de reintentar.';\n        setConflict({ orderId: visibleOrder.orderId, message: conflictMessage });\n        setEditError({\n          title: 'Conflicto de versión',\n          message: conflictMessage,\n          details: detail.details,\n          status: 409,\n          retryable: false,\n        });\n      } else {\n        setEditError({\n          ...detail,\n          title: 'No se pudo actualizar la orden',\n        });\n      }\n    } finally {\n      updatingRef.current = false;\n      setIsUpdating(false);\n    }\n  };\n\n  const recargarTrasConflicto = async (): Promise<void> => {\n    const loaded = await cargarPrimeraPagina('recarga');\n    if (loaded) {\n      setEditing(null);\n      setEditValidationErrors({});\n      setEditError(null);\n      setConflict(null);\n      setNotice('Las órdenes se recargaron con el estado vigente del servidor.');\n    }\n  };\n\n  const solicitarEliminacion = (order: OrderResponse): void => {\n    if (deletingRef.current || updatingRef.current) {\n      return;\n    }\n    setPendingDeleteId(order.orderId);\n    setDeleteError(null);\n    setNotice(null);\n  };\n\n  const cancelarEliminacion = (): void => {\n    if (deletingRef.current) {\n      return;\n    }\n    setPendingDeleteId(null);\n    setDeleteError(null);\n  };\n\n  const eliminarOrden = async (order: OrderResponse): Promise<void> => {\n    if (deletingRef.current) {\n      return;\n    }\n\n    if (!service) {\n      setDeleteError({\n        orderId: order.orderId,\n        title: 'Servicio no disponible',\n        message: 'No se configuró el servicio para eliminar la orden.',\n        details: [],\n        status: 0,\n        retryable: false,\n      });\n      return;\n    }\n\n    const request: DeleteOrderRequest = { expectedVersion: order.version };\n\n    deletingRef.current = true;\n    setDeletingId(order.orderId);\n    setDeleteError(null);\n    setNotice(null);\n\n    try {\n      await adaptOrdersApi(service).deleteOrder(order.orderId, request);\n\n      setOrders((current) => current.filter((item) => item.orderId !== order.orderId));\n      setPendingDeleteId(null);\n      if (editing?.orderId === order.orderId) {\n        setEditing(null);\n        setEditError(null);\n        setConflict(null);\n      }\n      setNotice(`Orden ${order.orderId} eliminada.`);\n      onOrderDeleted?.(order.orderId);\n    } catch (error) {\n      const detail = describirError(error, 'No se pudo eliminar la orden');\n      setDeleteError({\n        ...detail,\n        orderId: order.orderId,\n        title:\n          detail.status === 409 ? 'Conflicto de versión al eliminar' : 'No se pudo eliminar la orden',\n        message:\n          detail.status === 409\n            ? 'La orden cambió en el servidor. Recarga el estado antes de volver a intentar la eliminación.'\n            : detail.message,\n      });\n    } finally {\n      deletingRef.current = false;\n      setDeletingId(null);\n    }\n  };\n\n  const conflictForEditing = Boolean(editing && conflict?.orderId === editing.orderId);\n  const orderForDeleteRetry = deleteError\n    ? orders.find((order) => order.orderId === deleteError.orderId)\n    : undefined;\n\n  return (\n    <section aria-labelledby={`${baseId}-title`} aria-busy={isInitialLoading || isRefreshing}>\n      <div>\n        <h2 id={`${baseId}-title`}>Gestión de órdenes</h2>\n        <button\n          type=\"button\"\n          onClick={() => void cargarPrimeraPagina('recarga')}\n          disabled={isInitialLoading || isRefreshing}\n        >\n          {isRefreshing ? 'Recargando…' : 'Recargar órdenes'}\n        </button>\n      </div>\n\n      {notice && <p role=\"status\">{notice}</p>}\n\n      {listError && (\n        <div role=\"alert\">\n          <strong>{listError.title}</strong>\n          <p>{listError.message}</p>\n          {listError.details.length > 0 && (\n            <ul>\n              {listError.details.map((detail, index) => (\n                <li key={`${index}-${detail}`}>{detail}</li>\n              ))}\n            </ul>\n          )}\n          <button\n            type=\"button\"\n            onClick={() => void cargarPrimeraPagina(orders.length > 0 ? 'recarga' : 'inicial')}\n            disabled={isInitialLoading || isRefreshing}\n          >\n            Reintentar carga\n          </button>\n        </div>\n      )}\n\n      {isInitialLoading ? (\n        <p role=\"status\">Cargando órdenes…</p>\n      ) : orders.length === 0 ? (\n        !listError && <p>No hay órdenes registradas.</p>\n      ) : (\n        <table>\n          <caption>Órdenes registradas</caption>\n          <thead>\n            <tr>\n              <th scope=\"col\">Orden</th>\n              <th scope=\"col\">Cliente</th>\n              <th scope=\"col\">Estado</th>\n              <th scope=\"col\">Total</th>\n              <th scope=\"col\">Versión</th>\n              <th scope=\"col\">Acciones</th>\n            </tr>\n          </thead>\n          <tbody>\n            {orders.map((order) => (\n              <tr key={order.orderId} data-order-id={order.orderId}>\n                <td>\n                  <strong>{order.orderId}</strong>\n                  <ul aria-label={`Productos de la orden ${order.orderId}`}>\n                    {order.items.map((item, index) => (\n                      <li key={`${order.orderId}-${item.productId}-${index}`}>\n                        {item.productId} × {item.quantity}\n                      </li>\n                    ))}\n                  </ul>\n                </td>\n                <td>{order.customerId}</td>\n                <td>{order.status}</td>\n                <td>{formatearTotal(order.total, order.currency)}</td>\n                <td>\n                  <span>Versión {order.version}</span>\n                </td>\n                <td>\n                  <button\n                    type=\"button\"\n                    onClick={() => iniciarEdicion(order)}\n                    disabled={isUpdating || deletingId !== null}\n                    aria-label={`Editar orden ${order.orderId}`}\n                  >\n                    Editar\n                  </button>\n\n                  {pendingDeleteId === order.orderId ? (\n                    <span role=\"group\" aria-label={`Confirmar eliminación de ${order.orderId}`}>\n                      <span>¿Eliminar esta orden?</span>\n                      <button\n                        type=\"button\"\n                        onClick={() => void eliminarOrden(order)}\n                        disabled={deletingId !== null}\n                      >\n                        {deletingId === order.orderId\n                          ? 'Eliminando…'\n                          : 'Confirmar eliminación'}\n                      </button>\n                      <button\n                        type=\"button\"\n                        onClick={cancelarEliminacion}\n                        disabled={deletingId !== null}\n                      >\n                        Cancelar\n                      </button>\n                    </span>\n                  ) : (\n                    <button\n                      type=\"button\"\n                      onClick={() => solicitarEliminacion(order)}\n                      disabled={isUpdating || deletingId !== null}\n                      aria-label={`Eliminar orden ${order.orderId}`}\n                    >\n                      Eliminar\n                    </button>\n                  )}\n                </td>\n              </tr>\n            ))}\n          </tbody>\n        </table>\n      )}\n\n      {nextCursor && !isInitialLoading && (\n        <button type=\"button\" onClick={() => void cargarMas()} disabled={isLoadingMore}>\n          {isLoadingMore ? 'Cargando más…' : 'Cargar más órdenes'}\n        </button>\n      )}\n\n      {deleteError && (\n        <div role=\"alert\">\n          <strong>{deleteError.title}</strong>\n          <p>\n            Orden {deleteError.orderId}: {deleteError.message}\n          </p>\n          {deleteError.details.length > 0 && (\n            <ul>\n              {deleteError.details.map((detail, index) => (\n                <li key={`${index}-${detail}`}>{detail}</li>\n              ))}\n            </ul>\n          )}\n          {deleteError.status === 409 ? (\n            <button\n              type=\"button\"\n              onClick={() => void recargarTrasConflicto()}\n              disabled={isRefreshing}\n            >\n              Recargar órdenes\n            </button>\n          ) : (\n            deleteError.retryable &&\n            orderForDeleteRetry && (\n              <button\n                type=\"button\"\n                onClick={() => void eliminarOrden(orderForDeleteRetry)}\n                disabled={deletingId !== null}\n              >\n                Reintentar eliminación\n              </button>\n            )\n          )}\n        </div>\n      )}\n\n      {editing && (\n        <section aria-labelledby={`${baseId}-edit-title`}>\n          <h3 id={`${baseId}-edit-title`}>Editar orden {editing.orderId}</h3>\n          <p>\n            Versión visible:{' '}\n            {orders.find((order) => order.orderId === editing.orderId)?.version ?? 'no disponible'}\n          </p>\n\n          <form\n            noValidate\n            onSubmit={(event) => {\n              event.preventDefault();\n              void guardarEdicion();\n            }}\n          >\n            <div>\n              <label htmlFor={`${baseId}-edit-customer`}>Cliente</label>\n              <input\n                id={`${baseId}-edit-customer`}\n                value={editing.customerId}\n                onChange={(event) => {\n                  setEditing((current) =>\n                    current ? { ...current, customerId: event.target.value } : current,\n                  );\n                  setEditError(null);\n                }}\n                aria-invalid={Boolean(editValidationErrors.customerId)}\n              />\n              {editValidationErrors.customerId && <p>{editValidationErrors.customerId}</p>}\n            </div>\n\n            <div>\n              <label htmlFor={`${baseId}-edit-status`}>Estado</label>\n              <input\n                id={`${baseId}-edit-status`}\n                value={editing.status}\n                onChange={(event) => {\n                  setEditing((current) =>\n                    current ? { ...current, status: event.target.value } : current,\n                  );\n                  setEditError(null);\n                }}\n                aria-invalid={Boolean(editValidationErrors.status)}\n              />\n              {editValidationErrors.status && <p>{editValidationErrors.status}</p>}\n            </div>\n\n            <fieldset>\n              <legend>Productos</legend>\n              {editValidationErrors.items && <p>{editValidationErrors.items}</p>}\n              {editing.items.map((item, index) => {\n                const quantityError = editValidationErrors[`item-${index}-quantity`];\n                const quantityId = `${baseId}-edit-item-${index}-quantity`;\n                return (\n                  <div key={`${item.productId}-${index}`}>\n                    <span>{item.productId}</span>\n                    <label htmlFor={quantityId}>{`Cantidad de ${item.productId}`}</label>\n                    <input\n                      id={quantityId}\n                      type=\"number\"\n                      min={1}\n                      step={1}\n                      inputMode=\"numeric\"\n                      value={item.quantity}\n                      onChange={(event) => actualizarCantidad(index, event.target.value)}\n                      aria-invalid={Boolean(quantityError)}\n                    />\n                    {quantityError && <p>{quantityError}</p>}\n                  </div>\n                );\n              })}\n            </fieldset>\n\n            {editError && (\n              <div role=\"alert\">\n                <strong>{editError.title}</strong>\n                <p>{editError.message}</p>\n                {editError.details.length > 0 && (\n                  <ul>\n                    {editError.details.map((detail, index) => (\n                      <li key={`${index}-${detail}`}>{detail}</li>\n                    ))}\n                  </ul>\n                )}\n                {conflictForEditing ? (\n                  <button\n                    type=\"button\"\n                    onClick={() => void recargarTrasConflicto()}\n                    disabled={isRefreshing}\n                  >\n                    Recargar orden\n                  </button>\n                ) : (\n                  editError.retryable && (\n                    <button\n                      type=\"button\"\n                      onClick={() => void guardarEdicion()}\n                      disabled={isUpdating}\n                    >\n                      Reintentar actualización\n                    </button>\n                  )\n                )}\n              </div>\n            )}\n\n            <button\n              type=\"submit\"\n              disabled={isUpdating || conflictForEditing}\n              aria-busy={isUpdating}\n            >\n              {isUpdating\n                ? 'Guardando…'\n                : conflictForEditing\n                  ? 'Recarga para reintentar'\n                  : 'Guardar cambios'}\n            </button>\n            <button\n              type=\"button\"\n              onClick={() => {\n                if (!isUpdating) {\n                  setEditing(null);\n                  setEditValidationErrors({});\n                  setEditError(null);\n                  setConflict(null);\n                }\n              }}\n              disabled={isUpdating}\n            >\n              Cancelar edición\n            </button>\n          </form>\n        </section>\n      )}\n    </section>\n  );\n}\n\nexport default OrderManagementPanel;"}}

// === ARCHIVO: client/src/features/orders/api/http-orders-api.ts ===
import { ApiError } from '../model/api-error';
import type {
  DeleteOrderRequest,
  ErrorBody,
  OrderItemView,
  OrderPageResponse,
  OrderResponse,
  OrdersQuery,
  RegisterOrderRequest,
  UpdateOrderRequest,
} from '../model/orders';
import { ordersApiConfig } from '../orders-api.config';
import type { OrdersApiConfig } from '../orders-api.config';
import type { OrdersApiFactory, OrdersApiFactoryOptions, OrdersApiPort } from './orders-api.port';

const DEFAULT_BASE_URL = 'http://localhost:3000';
const DEFAULT_TIMEOUT_MS = 15000;

export interface HttpOrdersApiOptions {
  baseUrl?: string;
  fetcher?: typeof fetch;
  timeoutMs?: number;
  config?: OrdersApiConfig;
}

interface ResolvedHttpSettings {
  baseUrl: string;
  fetcher: typeof fetch;
  timeoutMs: number;
}

interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  query?: OrdersQuery;
  body?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function readFiniteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readFirstString(source: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = readNonEmptyString(source[key]);
    if (value) {
      return value;
    }
  }
  return null;
}

function readFirstNumber(source: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const value = readFiniteNumber(source[key]);
    if (value !== null) {
      return value;
    }
  }
  return null;
}

function invalidResponse(message: string, status = 0): ApiError {
  return new ApiError('INVALID_RESPONSE', message, status);
}

/** Serializa el cuerpo de la solicitud en JSON; falla con error tipado si no es posible. */
function serializeBody(payload: unknown): string {
  const serialized = JSON.stringify(payload);
  if (serialized === undefined) {
    throw new ApiError('SERIALIZATION_ERROR', 'No se pudo serializar el cuerpo de la solicitud.', 0);
  }
  return serialized;
}

function buildUrl(baseUrl: string, path: string, query?: OrdersQuery): string {
  const normalizedBase = baseUrl.trim().replace(/\/+$/, '') || DEFAULT_BASE_URL;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const params: string[] = [];

  if (query) {
    const limit = readFiniteNumber(query.limit);
    if (limit !== null) {
      params.push(`limit=${encodeURIComponent(String(Math.max(0, Math.trunc(limit))))}`);
    }

    const cursor = readNonEmptyString(query.cursor);
    if (cursor) {
      params.push(`cursor=${encodeURIComponent(cursor)}`);
    }
  }

  const queryString = params.length > 0 ? `?${params.join('&')}` : '';
  return `${normalizedBase}${normalizedPath}${queryString}`;
}

function parseOrderItem(payload: unknown, index: number, status: number): OrderItemView {
  if (!isRecord(payload)) {
    throw invalidResponse(`El producto ${index + 1} de la respuesta no es un objeto válido.`, status);
  }

  const productId = readNonEmptyString(payload.productId);
  const quantity = readFiniteNumber(payload.quantity);
  const unitPrice = readFiniteNumber(payload.unitPrice);
  const lineTotal = readFiniteNumber(payload.lineTotal);

  if (!productId || quantity === null || unitPrice === null || lineTotal === null) {
    throw invalidResponse(`El producto ${index + 1} de la respuesta no cumple el contrato.`, status);
  }

  return { productId, quantity, unitPrice, lineTotal };
}

function parseOrder(payload: unknown, status: number): OrderResponse {
  if (!isRecord(payload)) {
    throw invalidResponse('La respuesta de la orden no es un objeto JSON.', status);
  }

  const orderId = readNonEmptyString(payload.orderId);
  const customerId = readNonEmptyString(payload.customerId);
  const currency = readNonEmptyString(payload.currency);
  const orderStatus = readNonEmptyString(payload.status);
  const total = readFiniteNumber(payload.total);
  const version = readFiniteNumber(payload.version);
  const createdAt = readNonEmptyString(payload.createdAt);
  const updatedAt = readNonEmptyString(payload.updatedAt);
  const items = payload.items;

  if (
    !orderId ||
    !customerId ||
    !currency ||
    !orderStatus ||
    total === null ||
    version === null ||
    !createdAt ||
    !updatedAt ||
    !Array.isArray(items)
  ) {
    throw invalidResponse('La respuesta de la orden no cumple el contrato esperado.', status);
  }

  return {
    orderId,
    customerId,
    items: items.map((item, index) => parseOrderItem(item, index, status)),
    total,
    currency,
    status: orderStatus,
    version,
    createdAt,
    updatedAt,
  };
}

function parseOrderPage(payload: unknown, status: number): OrderPageResponse {
  if (!isRecord(payload) || !Array.isArray(payload.items)) {
    throw invalidResponse('La respuesta paginada de órdenes no cumple el contrato esperado.', status);
  }

  const nextCursor = payload.nextCursor;

  return {
    items: payload.items.map((item) => parseOrder(item, status)),
    nextCursor: typeof nextCursor === 'string' && nextCursor.length > 0 ? nextCursor : null,
  };
}

function parseErrorBody(payload: unknown, status: number, statusText: string): ErrorBody {
  const fallbackMessage =
    statusText.trim() || `La solicitud al servicio de órdenes falló con estado HTTP ${status}.`;

  if (!isRecord(payload)) {
    return { code: `HTTP_${status}`, message: fallbackMessage };
  }

  const code = readNonEmptyString(payload.code) ?? `HTTP_${status}`;
  const message = readNonEmptyString(payload.message) ?? fallbackMessage;
  const details = Array.isArray(payload.details)
    ? payload.details.filter((detail): detail is string => typeof detail === 'string')
    : [];

  return details.length > 0 ? { code, message, details } : { code, message };
}

function parseJsonPayload(rawBody: string, status: number): unknown {
  if (!rawBody.trim()) {
    return undefined;
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    throw invalidResponse('La respuesta del servicio de órdenes no es JSON válido.', status);
  }
}

function resolveSettings(options: HttpOrdersApiOptions): ResolvedHttpSettings {
  const configured: Record<string, unknown> = isRecord(options.config ?? ordersApiConfig)
    ? ((options.config ?? ordersApiConfig) as unknown as Record<string, unknown>)
    : {};

  const baseUrl =
    readNonEmptyString(options.baseUrl) ??
    readFirstString(configured, ['baseUrl', 'baseURL', 'apiUrl', 'apiBaseUrl', 'url', 'endpoint']) ??
    DEFAULT_BASE_URL;

  const timeoutCandidate =
    readFiniteNumber(options.timeoutMs) ??
    readFirstNumber(configured, ['timeoutMs', 'timeout']) ??
    DEFAULT_TIMEOUT_MS;

  const fetcher = options.fetcher ?? globalThis.fetch.bind(globalThis);

  return {
    baseUrl,
    fetcher,
    timeoutMs: timeoutCandidate > 0 ? timeoutCandidate : DEFAULT_TIMEOUT_MS,
  };
}

async function requestJson<T>(
  settings: ResolvedHttpSettings,
  request: HttpRequest,
  parse: (payload: unknown, status: number) => T,
): Promise<T> {
  const url = buildUrl(settings.baseUrl, request.path, request.query);
  const init: RequestInit = {
    method: request.method,
    headers: { Accept: 'application/json' },
  };

  if (request.body !== undefined) {
    (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
    init.body = serializeBody(request.body);
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  if (controller && settings.timeoutMs > 0) {
    timeoutId = setTimeout(() => controller.abort(), settings.timeoutMs);
    init.signal = controller.signal;
  }

  let response: Response;

  try {
    response = await settings.fetcher(url, init);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (controller?.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      throw new ApiError('TIMEOUT', 'La solicitud al servicio de órdenes excedió el tiempo de espera.', 0);
    }
    throw new ApiError('NETWORK_ERROR', 'No fue posible comunicarse con el servicio de órdenes.', 0);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let rawBody: string;

  try {
    rawBody = await response.text();
  } catch {
    throw new ApiError('NETWORK_ERROR', 'No se pudo leer la respuesta del servicio de órdenes.', response.status);
  }

  const payload = parseJsonPayload(rawBody, response.status);

  if (!response.ok) {
    const body = parseErrorBody(payload, response.status, response.statusText);
    throw new ApiError(response.status, body);
  }

  return parse(payload, response.status);
}

/** Crea el adaptador HTTP del puerto de órdenes con fetch inyectable. */
export function createHttpOrdersApi(options: HttpOrdersApiOptions = {}): OrdersApiPort {
  const settings = resolveSettings(options);

  return {
    listOrders: (query?: OrdersQuery) =>
      requestJson(settings, { method: 'GET', path: '/orders', query }, parseOrderPage),

    createOrder: (request: RegisterOrderRequest) =>
      requestJson(
        settings,
        { method: 'POST', path: '/orders', body: request },
        (payload, status) => parseOrder(payload, status),
      ),

    updateOrder: (orderId: string, request: UpdateOrderRequest) =>
      requestJson(
        settings,
        { method: 'PUT', path: `/orders/${encodeURIComponent(orderId)}`, body: request },
        (payload, status) => parseOrder(payload, status),
      ),

    deleteOrder: async (orderId: string, request: DeleteOrderRequest) => {
      await requestJson(
        settings,
        { method: 'DELETE', path: `/orders/${encodeURIComponent(orderId)}`, body: request },
        () => undefined,
      );
    },
  };
}

let defaultOrdersApi: OrdersApiPort | null = null;

function getDefaultOrdersApi(): OrdersApiPort {
  if (!defaultOrdersApi) {
    defaultOrdersApi = createHttpOrdersApi({ config: ordersApiConfig });
  }
  return defaultOrdersApi;
}

export function getOrdersApi(): OrdersApiPort {
  return getDefaultOrdersApi();
}

/**
 * Instancia perezosa: la configuración se resuelve en la primera llamada para
 * no romper el ciclo de imports entre la configuración y el adaptador.
 */
export const httpOrdersApi: OrdersApiPort = {
  listOrders: (query?: OrdersQuery) => getDefaultOrdersApi().listOrders(query),
  createOrder: (request: RegisterOrderRequest) => getDefaultOrdersApi().createOrder(request),
  updateOrder: (orderId: string, request: UpdateOrderRequest) =>
    getDefaultOrdersApi().updateOrder(orderId, request),
  deleteOrder: (orderId: string, request: DeleteOrderRequest) =>
    getDefaultOrdersApi().deleteOrder(orderId, request),
};

export const ordersApi: OrdersApiPort = httpOrdersApi;
export const ordersApiAdapter: OrdersApiPort = httpOrdersApi;
export const createOrdersApiAdapter = createHttpOrdersApi;

export const createOrdersApi: OrdersApiFactory = (options: OrdersApiFactoryOptions) =>
  createHttpOrdersApi({
    baseUrl: options.baseUrl,
    fetcher: options.fetcher,
    timeoutMs: options.timeoutMs,
  });

export default httpOrdersApi;

// === ARCHIVO: client/src/features/orders/orders-api.config.ts ===
export interface OrdersApiRoutes {
  readonly carta: string;
  readonly menu: string;
  readonly orders: string;
  readonly listOrders: string;
  readonly alta: string;
  readonly createOrder: string;
  readonly consulta: string;
  readonly retrieveOrder: string;
  readonly orderById: string;
  readonly updateOrder: string;
  readonly deleteOrder: string;
  readonly orderStatus: string;
  readonly changeOrderStatus: string;
  readonly cambiarEstado: string;
}

export interface OrdersApiEndpoints {
  readonly carta: string;
  readonly menu: string;
  readonly orders: string;
  readonly listOrders: string;
  readonly createOrder: string;
  readonly orderById: (orderId: string) => string;
  readonly retrieveOrder: (orderId: string) => string;
  readonly updateOrder: (orderId: string) => string;
  readonly deleteOrder: (orderId: string) => string;
  readonly orderStatus: (orderId: string) => string;
  readonly changeOrderStatus: (orderId: string) => string;
}

export interface OrdersApiRutas {
  readonly carta: string;
  readonly alta: string;
  readonly consulta: string;
  readonly cambioEstado: string;
  readonly pedido: (orderId: string) => string;
}

export interface OrdersApiConfig {
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly routes: OrdersApiRoutes;
  readonly endpoints: OrdersApiEndpoints;
  readonly rutas: OrdersApiRutas;
  readonly cartaUrl: string;
  readonly ordersUrl: string;
}

export const DEFAULT_ORDERS_API_BASE_URL = 'http://localhost:3000';
export const DEFAULT_ORDERS_API_TIMEOUT_MS = 10_000;

function readText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeBaseUrl(value: string): string {
  const trimmed = value.trim();
  return (trimmed || DEFAULT_ORDERS_API_BASE_URL).replace(/\/+$/, '');
}

function readConfiguredBaseUrl(): string {
  const env = import.meta.env as Record<string, unknown> | undefined;
  const configured =
    readText(env?.VITE_ORDERS_API_BASE_URL) ||
    readText(env?.VITE_API_BASE_URL) ||
    readText(env?.VITE_API_URL);

  return normalizeBaseUrl(configured || DEFAULT_ORDERS_API_BASE_URL);
}

function encodeOrderId(orderId: string): string {
  return encodeURIComponent(String(orderId).trim());
}

export const ORDERS_API_BASE_URL = readConfiguredBaseUrl();

export const ORDERS_API_ROUTES: OrdersApiRoutes = Object.freeze({
  carta: '/carta',
  menu: '/carta',
  orders: '/orders',
  listOrders: '/orders',
  alta: '/orders',
  createOrder: '/orders',
  consulta: '/orders',
  retrieveOrder: '/orders/{orderId}',
  orderById: '/orders/{orderId}',
  updateOrder: '/orders/{orderId}',
  deleteOrder: '/orders/{orderId}',
  orderStatus: '/orders/{orderId}',
  changeOrderStatus: '/orders/{orderId}',
  cambiarEstado: '/orders/{orderId}',
});

export function buildOrderPath(orderId: string): string {
  return `/orders/${encodeOrderId(orderId)}`;
}

export function buildOrderStatusPath(orderId: string): string {
  return buildOrderPath(orderId);
}

export function buildOrdersApiUrl(
  path: string,
  baseUrl: string = ORDERS_API_BASE_URL,
): string {
  const normalizedBase = normalizeBaseUrl(baseUrl);
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export const ORDERS_API_ENDPOINTS: OrdersApiEndpoints = Object.freeze({
  carta: ORDERS_API_ROUTES.carta,
  menu: ORDERS_API_ROUTES.menu,
  orders: ORDERS_API_ROUTES.orders,
  listOrders: ORDERS_API_ROUTES.listOrders,
  createOrder: ORDERS_API_ROUTES.createOrder,
  orderById: buildOrderPath,
  retrieveOrder: buildOrderPath,
  updateOrder: buildOrderPath,
  deleteOrder: buildOrderPath,
  orderStatus: buildOrderStatusPath,
  changeOrderStatus: buildOrderStatusPath,
});

const ordersApiRutas: OrdersApiRutas = Object.freeze({
  carta: ORDERS_API_ROUTES.carta,
  alta: ORDERS_API_ROUTES.createOrder,
  consulta: ORDERS_API_ROUTES.listOrders,
  cambioEstado: ORDERS_API_ROUTES.changeOrderStatus,
  pedido: buildOrderPath,
});

export const ordersApiConfig = {
  baseUrl: ORDERS_API_BASE_URL,
  timeoutMs: DEFAULT_ORDERS_API_TIMEOUT_MS,
  routes: ORDERS_API_ROUTES,
  endpoints: ORDERS_API_ENDPOINTS,
  rutas: ordersApiRutas,
  cartaUrl: buildOrdersApiUrl(ORDERS_API_ROUTES.carta),
  ordersUrl: buildOrdersApiUrl(ORDERS_API_ROUTES.orders),
} satisfies OrdersApiConfig;

export const ordersApiRoutes = ORDERS_API_ROUTES;
export const ordersApiEndpoints = ORDERS_API_ENDPOINTS;
export const ORDERS_API_CONFIG = ordersApiConfig;
export const API_BASE_URL = ORDERS_API_BASE_URL;
export const ORDERS_API_URL = ORDERS_API_BASE_URL;
export const API_ROUTES = ORDERS_API_ROUTES;
export const API_ENDPOINTS = ORDERS_API_ENDPOINTS;
export const apiConfig = ordersApiConfig;

export default ordersApiConfig;

// === ARCHIVO: client/src/features/orders/useOrders.ts ===
import { useCallback, useEffect, useRef, useState } from 'react';
import type { OrdersApiPort } from './api/orders-api.port';
import { ApiError } from './model/api-error';
import {
  cuerpo,
  type CreateOrderBody,
  type EstadoPedido,
  type OrderDraft,
  type OrderItemInput,
  type OrderLineDraft,
  type OrderPageResponse,
  type OrderResponse,
  type OrdersQuery,
  type Pedido,
  type Plato,
  type RegisterOrderRequest,
  type UpdateOrderRequest,
} from './model/orders';
import { ordersApiConfig } from './orders-api.config';

export type PedidoVista = Pedido & OrderResponse;
export type OrdersRequestStatus = 'idle' | 'loading' | 'ready' | 'error';
export type OrderReference = string | PedidoVista;
export type RegistrarPedidoInput =
  | OrderDraft
  | RegisterOrderRequest
  | Pedido
  | Record<string, unknown>
  | string;

export interface UseOrdersOptions {
  api?: OrdersApiPort | null;
  ordersApi?: OrdersApiPort | null;
  client?: OrdersApiPort | null;
  service?: OrdersApiPort | null;
  carta?: readonly Plato[];
  platos?: readonly Plato[];
  cartaInicial?: readonly Plato[];
  initialCarta?: readonly Plato[];
  pageSize?: number;
  limit?: number;
  autoLoad?: boolean;
  initialQuery?: OrdersQuery;
  onOrderCreated?: (order: OrderResponse) => void;
  onOrderUpdated?: (order: OrderResponse) => void;
  onOrderDeleted?: (orderId: string) => void;
  onError?: (error: ApiError) => void;
}

export interface UseOrdersResult {
  api: OrdersApiPort | null;
  config: typeof ordersApiConfig;
  rutas: typeof ordersApiConfig.routes;
  carta: Plato[];
  platos: Plato[];
  menu: Plato[];
  pedidos: PedidoVista[];
  orders: PedidoVista[];
  pagina: OrderPageResponse | null;
  page: OrderPageResponse | null;
  nextCursor: string | null;
  cursor: string | null;
  hasMore: boolean;
  hayMas: boolean;
  pedidoSeleccionado: PedidoVista | null;
  selectedOrder: PedidoVista | null;
  ultimoPedidoCreado: PedidoVista | null;
  lastCreatedOrder: PedidoVista | null;
  ultimoPedidoActualizado: PedidoVista | null;
  error: ApiError | null;
  listError: ApiError | null;
  errorListado: ApiError | null;
  mutationError: ApiError | null;
  errorMutacion: ApiError | null;
  cartaError: ApiError | null;
  status: OrdersRequestStatus;
  requestStatus: OrdersRequestStatus;
  isLoading: boolean;
  loading: boolean;
  cargando: boolean;
  isLoadingOrders: boolean;
  isLoadingMore: boolean;
  isCartaLoading: boolean;
  isLoadingCarta: boolean;
  isSubmitting: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  isMutating: boolean;
  notice: string | null;
  mensaje: string | null;
  cargarCarta: (
    source?: readonly Plato[] | (() => Promise<readonly Plato[]>),
  ) => Promise<Plato[]>;
  loadMenu: (
    source?: readonly Plato[] | (() => Promise<readonly Plato[]>),
  ) => Promise<Plato[]>;
  actualizarCarta: (platos: readonly Plato[]) => Plato[];
  cargarPedidos: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  listarPedidos: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  loadOrders: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  cargarPrimeraPagina: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  refrescarPedidos: (query?: OrdersQuery | number) => Promise<OrderPageResponse>;
  cargarMasPedidos: () => Promise<OrderPageResponse | null>;
  loadMoreOrders: () => Promise<OrderPageResponse | null>;
  registrarPedido: (
    input: RegistrarPedidoInput,
    customerId?: string,
    items?: OrderItemInput[],
    currency?: string,
  ) => Promise<PedidoVista>;
  crearPedido: (
    input: RegistrarPedidoInput,
    customerId?: string,
    items?: OrderItemInput[],
    currency?: string,
  ) => Promise<PedidoVista>;
  createOrder: (
    input: RegistrarPedidoInput,
    customerId?: string,
    items?: OrderItemInput[],
    currency?: string,
  ) => Promise<PedidoVista>;
  actualizarPedido: (
    reference: OrderReference,
    request: UpdateOrderRequest,
  ) => Promise<PedidoVista>;
  updateOrder: (
    reference: OrderReference,
    request: UpdateOrderRequest,
  ) => Promise<PedidoVista>;
  cambiarEstado: (
    reference: OrderReference,
    estado: EstadoPedido | string,
    expectedVersion?: number,
  ) => Promise<PedidoVista>;
  cambiarEstadoPedido: (
    reference: OrderReference,
    estado: EstadoPedido | string,
    expectedVersion?: number,
  ) => Promise<PedidoVista>;
  updateOrderStatus: (
    reference: OrderReference,
    estado: EstadoPedido | string,
    expectedVersion?: number,
  ) => Promise<PedidoVista>;
  eliminarPedido: (reference: OrderReference, expectedVersion?: number) => Promise<void>;
  deleteOrder: (reference: OrderReference, expectedVersion?: number) => Promise<void>;
  seleccionarPedido: (reference: OrderReference | null) => void;
  selectOrder: (reference: OrderReference | null) => void;
  limpiarError: () => void;
  clearError: () => void;
  limpiarAviso: () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOrdersApiPort(value: unknown): value is OrdersApiPort {
  return isRecord(value) && typeof value.listOrders === 'function';
}

function firstValue(
  source: Record<string, unknown>,
  keys: readonly string[],
): unknown {
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null) {
      return value;
    }
  }
  return undefined;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function normalizeExclusions(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function normalizeDraftLine(value: unknown): OrderLineDraft | null {
  if (!isRecord(value)) {
    return null;
  }

  return {
    productId: asText(firstValue(value, ['productId', 'productoId', 'platoId', 'id'])),
    quantity:
      asFiniteNumber(firstValue(value, ['quantity', 'cantidad', 'units'])) ?? 0,
    exclusions: normalizeExclusions(
      firstValue(value, ['exclusions', 'exclusiones', 'excludedIngredients']),
    ),
  };
}

function normalizeDraft(input: unknown): OrderDraft {
  const source = isRecord(input) ? input : {};
  const rawItems = firstValue(source, ['items', 'productos', 'lineas', 'lines']);
  const items = Array.isArray(rawItems)
    ? rawItems
        .map((line) => normalizeDraftLine(line))
        .filter((line): line is OrderLineDraft => line !== null)
    : [];

  return {
    orderId: asText(firstValue(source, ['orderId', 'id', 'idPedido', 'pedidoId'])),
    customerId: asText(
      firstValue(source, ['customerId', 'clienteId', 'cliente', 'clientId']),
    ),
    currency:
      asText(firstValue(source, ['currency', 'moneda'])) || 'USD',
    items,
  };
}

function validateDraft(draft: OrderDraft): string[] {
  const details: string[] = [];

  if (!draft.orderId) {
    details.push('Indica el identificador de la orden.');
  }
  if (!draft.customerId) {
    details.push('Indica el cliente de la orden.');
  }
  if (draft.items.length === 0) {
    details.push('Agrega al menos un producto a la orden.');
  }

  draft.items.forEach((line, index) => {
    if (!line.productId.trim()) {
      details.push(`La línea ${index + 1} no tiene producto.`);
    }
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      details.push(`La cantidad de la línea ${index + 1} debe ser un entero mayor que cero.`);
    }
  });

  return details;
}

function toItemInputs(value: unknown): OrderItemInput[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const items: OrderItemInput[] = [];
  for (const rawItem of value) {
    if (!isRecord(rawItem)) {
      continue;
    }
    const productId = asText(
      firstValue(rawItem, ['productId', 'productoId', 'platoId', 'id']),
    );
    if (!productId) {
      continue;
    }
    items.push({
      productId,
      quantity:
        asFiniteNumber(firstValue(rawItem, ['quantity', 'cantidad', 'units'])) ?? 0,
    });
  }
  return items;
}

function invokeCuerpo(draft: OrderDraft): unknown {
  const builder = cuerpo as unknown as (...args: unknown[]) => unknown;

  if (builder.length >= 3) {
    return builder(draft.orderId, draft.customerId, draft.items, draft.currency);
  }
  if (builder.length === 2) {
    return builder(draft, draft.currency);
  }
  return builder(draft);
}

function buildRequestBody(draft: OrderDraft): RegisterOrderRequest {
  let built: unknown = null;
  try {
    built = invokeCuerpo(draft);
  } catch {
    built = null;
  }

  const source = isRecord(built) ? built : {};
  const builtItems = toItemInputs(
    firstValue(source, ['items', 'productos', 'lineas']),
  );
  const fallbackItems = draft.items.map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
  }));

  return {
    orderId:
      asText(firstValue(source, ['orderId', 'id', 'idPedido'])) || draft.orderId,
    customerId:
      asText(firstValue(source, ['customerId', 'clienteId', 'cliente'])) ||
      draft.customerId,
    items: builtItems.length > 0 ? builtItems : fallbackItems,
    currency:
      asText(firstValue(source, ['currency', 'moneda'])) || draft.currency || 'USD',
  };
}

function toPedidoVista(order: OrderResponse): PedidoVista {
  return order as PedidoVista;
}

function normalizePage(page: OrderPageResponse): OrderPageResponse {
  const source = isRecord(page) ? page : {};
  const rawItems = source.items;
  const items: OrderResponse[] = [];

  if (Array.isArray(rawItems)) {
    for (const rawOrder of rawItems) {
      if (isRecord(rawOrder)) {
        items.push(rawOrder as unknown as OrderResponse);
      }
    }
  }

  const rawCursor = source.nextCursor;
  const nextCursor =
    typeof rawCursor === 'string' && rawCursor.trim() ? rawCursor : null;

  return { items, nextCursor };
}

function normalizeQuery(query?: OrdersQuery | number): OrdersQuery {
  if (typeof query === 'number' && Number.isFinite(query)) {
    return { limit: Math.max(1, Math.floor(query)) };
  }
  return query ? { ...query } : {};
}

function normalizePageSize(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 10;
}

function orderKey(order: PedidoVista): string {
  const source = order as unknown as Record<string, unknown>;
  return asText(firstValue(source, ['orderId', 'id', 'idPedido']));
}

function orderReferenceId(reference: OrderReference): string {
  if (typeof reference === 'string') {
    return reference.trim();
  }
  return orderKey(reference);
}

function findPedido(
  pedidos: readonly PedidoVista[],
  reference: OrderReference,
): PedidoVista | null {
  if (typeof reference !== 'string') {
    return reference;
  }

  const id = reference.trim();
  return pedidos.find((pedido) => orderKey(pedido) === id) ?? null;
}

function estadoToText(estado: EstadoPedido | string): string {
  if (typeof estado === 'string') {
    return estado.trim();
  }
  if (isRecord(estado)) {
    return asText(firstValue(estado, ['value', 'status', 'estado', 'nombre', 'code']));
  }
  return String(estado);
}

function buildUpdateRequest(
  order: PedidoVista,
  estado: EstadoPedido | string,
  expectedVersion?: number,
): UpdateOrderRequest {
  const source = order as unknown as Record<string, unknown>;
  const customerId = asText(
    firstValue(source, ['customerId', 'clienteId', 'cliente']),
  );
  const items = toItemInputs(firstValue(source, ['items', 'productos', 'lineas']));
  const status =
    estadoToText(estado) ||
    asText(firstValue(source, ['status', 'estado', 'orderStatus']));
  const version =
    expectedVersion !== undefined
      ? expectedVersion
      : asFiniteNumber(firstValue(source, ['version', 'versionNumber']));

  if (!customerId) {
    throw new ApiError(
      'INVALID_ORDER',
      'La orden no contiene el cliente necesario para actualizarla.',
      422,
    );
  }
  if (!status) {
    throw new ApiError(
      'INVALID_ORDER_STATUS',
      'Indica el estado que debe tener la orden.',
      422,
    );
  }
  if (
    items.length === 0 ||
    items.some((item) => !Number.isInteger(item.quantity) || item.quantity <= 0)
  ) {
    throw new ApiError(
      'INVALID_ORDER_ITEMS',
      'La orden debe conservar productos con cantidades válidas.',
      422,
    );
  }
  if (version === null || !Number.isInteger(version) || version < 0) {
    throw new ApiError(
      'INVALID_ORDER_VERSION',
      'No se pudo determinar la versión de la orden que estás modificando.',
      422,
    );
  }

  return {
    customerId,
    items,
    status,
    expectedVersion: version,
  };
}

export function useOrders(
  apiOrOptions: OrdersApiPort | UseOrdersOptions | null = {},
  maybeOptions: Omit<UseOrdersOptions, 'api' | 'ordersApi'> = {},
): UseOrdersResult {
  const directApi = isOrdersApiPort(apiOrOptions) ? apiOrOptions : null;
  const optionBag: UseOrdersOptions = directApi
    ? maybeOptions
    : (apiOrOptions ?? {});

  const service =
    directApi ??
    optionBag.api ??
    optionBag.ordersApi ??
    optionBag.client ??
    optionBag.service ??
    null;

  const initialCarta =
    optionBag.cartaInicial ??
    optionBag.initialCarta ??
    optionBag.carta ??
    optionBag.platos ??
    [];
  const pageSize = normalizePageSize(optionBag.pageSize ?? optionBag.limit);
  const autoLoad = optionBag.autoLoad ?? true;

  const [carta, setCarta] = useState<Plato[]>(() => [...initialCarta]);
  const [pedidos, setPedidos] = useState<PedidoVista[]>([]);
  const [pagina, setPagina] = useState<OrderPageResponse | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState<PedidoVista | null>(
    null,
  );
  const [ultimoPedidoCreado, setUltimoPedidoCreado] =
    useState<PedidoVista | null>(null);
  const [ultimoPedidoActualizado, setUltimoPedidoActualizado] =
    useState<PedidoVista | null>(null);

  const [requestStatus, setRequestStatus] = useState<OrdersRequestStatus>('idle');
  const [error, setError] = useState<ApiError | null>(null);
  const [listError, setListError] = useState<ApiError | null>(null);
  const [mutationError, setMutationError] = useState<ApiError | null>(null);
  const [cartaError, setCartaError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isCartaLoading, setIsCartaLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const mountedRef = useRef(true);
  const listRequestRef = useRef(0);

  const onError = optionBag.onError;
  const onOrderCreated = optionBag.onOrderCreated;
  const onOrderUpdated = optionBag.onOrderUpdated;
  const onOrderDeleted = optionBag.onOrderDeleted;
  const initialQueryLimit = optionBag.initialQuery?.limit;
  const initialQueryCursor = optionBag.initialQuery?.cursor;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      listRequestRef.current += 1;
    };
  }, []);

  const notifyError = useCallback(
    (cause: unknown, fallback: string): ApiError => {
      const apiError = ApiError.fromUnknown(cause, fallback);
      if (mountedRef.current) {
        setError(apiError);
        onError?.(apiError);
      }
      return apiError;
    },
    [onError],
  );

  const requireApi = useCallback((): OrdersApiPort => {
    if (!service) {
      throw new ApiError(
        'ORDERS_API_UNAVAILABLE',
        'No se configuró el servicio de órdenes.',
        0,
      );
    }
    return service;
  }, [service]);

  const cargarPedidos = useCallback(
    async (query?: OrdersQuery | number): Promise<OrderPageResponse> => {
      const requestId = listRequestRef.current + 1;
      listRequestRef.current = requestId;

      if (mountedRef.current) {
        setIsLoading(true);
        setListError(null);
        setError(null);
        setRequestStatus('loading');
      }

      try {
        const api = requireApi();
        const request: OrdersQuery = {
          limit: pageSize,
          ...normalizeQuery(query),
        };
        const page = normalizePage(await api.listOrders(request));

        if (mountedRef.current && listRequestRef.current === requestId) {
          setPedidos(page.items.map(toPedidoVista));
          setPagina(page);
          setNextCursor(page.nextCursor);
          setRequestStatus('ready');
        }

        return page;
      } catch (cause) {
        const apiError = notifyError(
          cause,
          'No se pudieron cargar los pedidos.',
        );
        if (mountedRef.current && listRequestRef.current === requestId) {
          setListError(apiError);
          setRequestStatus('error');
        }
        throw apiError;
      } finally {
        if (mountedRef.current && listRequestRef.current === requestId) {
          setIsLoading(false);
        }
      }
    },
    [pageSize, requireApi, notifyError],
  );

  const cargarMasPedidos = useCallback(async (): Promise<OrderPageResponse | null> => {
    if (!nextCursor) {
      return pagina;
    }

    setIsLoadingMore(true);
    setListError(null);

    try {
      const api = requireApi();
      const page = normalizePage(
        await api.listOrders({ limit: pageSize, cursor: nextCursor }),
      );
      const incoming = page.items.map(toPedidoVista);

      if (mountedRef.current) {
        setPedidos((current) => {
          const known = new Set(current.map(orderKey));
          const nuevos = incoming.filter((order) => !known.has(orderKey(order)));
          return [...current, ...nuevos];
        });
        setPagina(page);
        setNextCursor(page.nextCursor);
      }

      return page;
    } catch (cause) {
      const apiError = notifyError(
        cause,
        'No se pudo cargar la siguiente página de pedidos.',
      );
      if (mountedRef.current) {
        setListError(apiError);
      }
      throw apiError;
    } finally {
      if (mountedRef.current) {
        setIsLoadingMore(false);
      }
    }
  }, [nextCursor, pagina, pageSize, requireApi, notifyError]);

  const cargarCarta = useCallback(
    async (
      source?: readonly Plato[] | (() => Promise<readonly Plato[]>),
    ): Promise<Plato[]> => {
      setIsCartaLoading(true);
      setCartaError(null);

      try {
        let next: readonly Plato[];
        if (typeof source === 'function') {
          next = await source();
        } else if (Array.isArray(source)) {
          next = source;
        } else {
          next = carta.length > 0 ? carta : initialCarta;
        }

        const snapshot = Array.isArray(next) ? [...next] : [];
        if (mountedRef.current) {
          setCarta(snapshot);
        }
        return snapshot;
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo cargar la carta.');
        if (mountedRef.current) {
          setCartaError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsCartaLoading(false);
        }
      }
    },
    [carta, initialCarta, notifyError],
  );

  const actualizarCarta = useCallback((platos: readonly Plato[]): Plato[] => {
    const snapshot = Array.isArray(platos) ? [...platos] : [];
    if (mountedRef.current) {
      setCarta(snapshot);
    }
    return snapshot;
  }, []);

  const registrarPedido = useCallback(
    async (
      input: RegistrarPedidoInput,
      customerId?: string,
      items?: OrderItemInput[],
      currency?: string,
    ): Promise<PedidoVista> => {
      setIsSubmitting(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        const draft = normalizeDraft(
          typeof input === 'string'
            ? {
                orderId: input,
                customerId: customerId ?? '',
                items: items ?? [],
                currency: currency ?? 'USD',
              }
            : input,
        );
        const details = validateDraft(draft);

        if (details.length > 0) {
          throw new ApiError(
            'VALIDATION_ERROR',
            'Revisa los datos del pedido antes de enviarlo.',
            400,
            details,
          );
        }

        const request: CreateOrderBody = buildRequestBody(draft);
        const created = await api.createOrder(request);
        const vista = toPedidoVista(created);

        if (mountedRef.current) {
          setPedidos((current) => [
            vista,
            ...current.filter((order) => orderKey(order) !== orderKey(vista)),
          ]);
          setUltimoPedidoCreado(vista);
          setNotice(`Pedido ${created.orderId} registrado correctamente.`);
          setRequestStatus('ready');
        }

        onOrderCreated?.(created);
        return vista;
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo registrar el pedido.');
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsSubmitting(false);
        }
      }
    },
    [requireApi, notifyError, onOrderCreated],
  );

  const applyUpdatedOrder = useCallback((updated: OrderResponse): PedidoVista => {
    const vista = toPedidoVista(updated);

    if (mountedRef.current) {
      setPedidos((current) => {
        const id = orderKey(vista);
        const exists = current.some((order) => orderKey(order) === id);
        return exists
          ? current.map((order) => (orderKey(order) === id ? vista : order))
          : [vista, ...current];
      });
      setUltimoPedidoActualizado(vista);
      setPedidoSeleccionado((current) =>
        current && orderKey(current) === orderKey(vista) ? vista : current,
      );
      setNotice(`Pedido ${updated.orderId} actualizado. Versión ${updated.version}.`);
      setRequestStatus('ready');
    }

    return vista;
  }, []);

  const actualizarPedido = useCallback(
    async (
      reference: OrderReference,
      request: UpdateOrderRequest,
    ): Promise<PedidoVista> => {
      const orderId = orderReferenceId(reference);
      setIsUpdating(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        if (!orderId) {
          throw new ApiError(
            'INVALID_ORDER_ID',
            'Indica la orden que deseas actualizar.',
            400,
          );
        }

        const updated = await api.updateOrder(orderId, request);
        const vista = applyUpdatedOrder(updated);
        onOrderUpdated?.(updated);
        return vista;
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo actualizar el pedido.');
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsUpdating(false);
        }
      }
    },
    [requireApi, notifyError, applyUpdatedOrder, onOrderUpdated],
  );

  const cambiarEstado = useCallback(
    async (
      reference: OrderReference,
      estado: EstadoPedido | string,
      expectedVersion?: number,
    ): Promise<PedidoVista> => {
      setIsUpdating(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        const order =
          findPedido(pedidos, reference) ??
          (ultimoPedidoActualizado &&
          orderKey(ultimoPedidoActualizado) === orderReferenceId(reference)
            ? ultimoPedidoActualizado
            : null);

        if (!order) {
          throw new ApiError(
            'ORDER_NOT_FOUND',
            'No se encontró la orden en el estado actual de la vista.',
            404,
          );
        }

        const orderId = orderReferenceId(reference);
        const request = buildUpdateRequest(order, estado, expectedVersion);
        const updated = await api.updateOrder(orderId, request);
        const vista = applyUpdatedOrder(updated);
        onOrderUpdated?.(updated);
        return vista;
      } catch (cause) {
        const apiError = notifyError(
          cause,
          'No se pudo cambiar el estado del pedido.',
        );
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsUpdating(false);
        }
      }
    },
    [
      pedidos,
      ultimoPedidoActualizado,
      requireApi,
      notifyError,
      applyUpdatedOrder,
      onOrderUpdated,
    ],
  );

  const eliminarPedido = useCallback(
    async (reference: OrderReference, expectedVersion?: number): Promise<void> => {
      setIsDeleting(true);
      setMutationError(null);
      setError(null);
      setNotice(null);

      try {
        const api = requireApi();
        const orderId = orderReferenceId(reference);
        const order = findPedido(pedidos, reference);
        const source = order
          ? (order as unknown as Record<string, unknown>)
          : null;
        const version =
          expectedVersion !== undefined
            ? expectedVersion
            : source
              ? asFiniteNumber(firstValue(source, ['version', 'versionNumber']))
              : null;

        if (!orderId) {
          throw new ApiError(
            'INVALID_ORDER_ID',
            'Indica la orden que deseas eliminar.',
            400,
          );
        }
        if (version === null || !Number.isInteger(version) || version < 0) {
          throw new ApiError(
            'INVALID_ORDER_VERSION',
            'No se pudo determinar la versión de la orden que deseas eliminar.',
            422,
          );
        }

        await api.deleteOrder(orderId, { expectedVersion: version });

        if (mountedRef.current) {
          setPedidos((current) =>
            current.filter((item) => orderKey(item) !== orderId),
          );
          setPedidoSeleccionado((current) =>
            current && orderKey(current) === orderId ? null : current,
          );
          setUltimoPedidoActualizado((current) =>
            current && orderKey(current) === orderId ? null : current,
          );
          setNotice(`Pedido ${orderId} eliminado.`);
        }

        onOrderDeleted?.(orderId);
      } catch (cause) {
        const apiError = notifyError(cause, 'No se pudo eliminar el pedido.');
        if (mountedRef.current) {
          setMutationError(apiError);
        }
        throw apiError;
      } finally {
        if (mountedRef.current) {
          setIsDeleting(false);
        }
      }
    },
    [pedidos, requireApi, notifyError, onOrderDeleted],
  );

  const seleccionarPedido = useCallback(
    (reference: OrderReference | null): void => {
      if (reference === null) {
        setPedidoSeleccionado(null);
        return;
      }
      setPedidoSeleccionado(findPedido(pedidos, reference));
    },
    [pedidos],
  );

  const limpiarError = useCallback((): void => {
    setError(null);
    setListError(null);
    setMutationError(null);
    setCartaError(null);
  }, []);

  const limpiarAviso = useCallback((): void => {
    setNotice(null);
  }, []);

  useEffect(() => {
    if (!autoLoad || !service) {
      return;
    }

    const query: OrdersQuery = {};
    if (typeof initialQueryLimit === 'number') {
      query.limit = initialQueryLimit;
    }
    if (typeof initialQueryCursor === 'string') {
      query.cursor = initialQueryCursor;
    }

    void cargarPedidos(query).catch(() => undefined);
  }, [
    autoLoad,
    service,
    cargarPedidos,
    initialQueryLimit,
    initialQueryCursor,
  ]);

  const isLoadingAny = isLoading || isLoadingMore;
  const hasMore = nextCursor !== null;

  return {
    api: service,
    config: ordersApiConfig,
    rutas: ordersApiConfig.routes,
    carta,
    platos: carta,
    menu: carta,
    pedidos,
    orders: pedidos,
    pagina,
    page: pagina,
    nextCursor,
    cursor: nextCursor,
    hasMore,
    hayMas: hasMore,
    pedidoSeleccionado,
    selectedOrder: pedidoSeleccionado,
    ultimoPedidoCreado,
    lastCreatedOrder: ultimoPedidoCreado,
    ultimoPedidoActualizado,
    error,
    listError,
    errorListado: listError,
    mutationError,
    errorMutacion: mutationError,
    cartaError,
    status: requestStatus,
    requestStatus,
    isLoading: isLoadingAny,
    loading: isLoadingAny,
    cargando: isLoadingAny,
    isLoadingOrders: isLoading,
    isLoadingMore,
    isCartaLoading,
    isLoadingCarta: isCartaLoading,
    isSubmitting,
    isUpdating,
    isDeleting,
    isMutating: isSubmitting || isUpdating || isDeleting,
    notice,
    mensaje: notice,
    cargarCarta,
    loadMenu: cargarCarta,
    actualizarCarta,
    cargarPedidos,
    listarPedidos: cargarPedidos,
    loadOrders: cargarPedidos,
    cargarPrimeraPagina: cargarPedidos,
    refrescarPedidos: cargarPedidos,
    cargarMasPedidos,
    loadMoreOrders: cargarMasPedidos,
    registrarPedido,
    crearPedido: registrarPedido,
    createOrder: registrarPedido,
    actualizarPedido,
    updateOrder: actualizarPedido,
    cambiarEstado,
    cambiarEstadoPedido: cambiarEstado,
    updateOrderStatus: cambiarEstado,
    eliminarPedido,
    deleteOrder: eliminarPedido,
    seleccionarPedido,
    selectOrder: seleccionarPedido,
    limpiarError,
    clearError: limpiarError,
    limpiarAviso,
  };
}

export default useOrders;

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/variables.tf ===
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

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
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

// === ARCHIVO: infra/terraform.tfvars.example ===
# Copia este archivo como terraform.tfvars para desarrollo local o pásalo de
# forma explícita con -var-file. Nunca confirmes en Git un tfvars que contenga
# secretos. Las credenciales de AWS se resuelven fuera de Terraform.

project_name = "orders-platform"
environment  = "dev"
aws_region   = "us-east-1"
table_name   = "orders-dev"

# Para producción se recomienda conservar ambas protecciones activadas.
enable_point_in_time_recovery = true
deletion_protection_enabled   = false

# El archivo semilla debe ser un arreglo JSON de productos o un objeto con una
# propiedad "products". Los productos pueden usar JSON nativo o JSON DynamoDB.
seed_products_enabled = true
seed_products_path    = null

tags = {
  Project     = "orders-platform"
  Environment = "dev"
  ManagedBy   = "Terraform"
  Owner       = "orders-team"
  CostCenter  = "engineering"
}

# Ejemplo para producción:
# environment                     = "prod"
# table_name                      = "orders-prod"
# deletion_protection_enabled     = true
# enable_point_in_time_recovery   = true
# seed_products_enabled           = false

// === ARCHIVO: infra/modules/orders-storage/main.tf ===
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

// === ARCHIVO: infra/modules/orders-storage/variables.tf ===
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

// === ARCHIVO: infra/modules/orders-storage/iam.tf ===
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

// === ARCHIVO: infra/modules/orders-storage/outputs.tf ===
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

// === ARCHIVO: infra/seed/products.json ===
{
  "catalog": "orders-platform-products",
  "version": 1,
  "description": "Catálogo inicial para validar disponibilidad antes de registrar una orden.",
  "products": [
    {
      "orderId": "PRODUCT#PROD-001",
      "entityType": "PRODUCT",
      "productId": "PROD-001",
      "id": "PROD-001",
      "sku": "COMP-LAP-001",
      "name": "Portátil Aurora 14",
      "description": "Portátil de 14 pulgadas con 16 GB de memoria y almacenamiento SSD de 512 GB.",
      "category": "Computadores",
      "price": 4299000,
      "currency": "COP",
      "stock": 12,
      "active": true,
      "imageUrl": "https://cdn.example.com/catalog/products/prod-001.png"
    },
    {
      "orderId": "PRODUCT#PROD-002",
      "entityType": "PRODUCT",
      "productId": "PROD-002",
      "id": "PROD-002",
      "sku": "PERI-TEC-002",
      "name": "Teclado mecánico Nimbus",
      "description": "Teclado compacto con switches táctiles, conexión inalámbrica y retroiluminación.",
      "category": "Periféricos",
      "price": 389900,
      "currency": "COP",
      "stock": 30,
      "active": true,
      "imageUrl": "https://cdn.example.com/catalog/products/prod-002.png"
    },
    {
      "orderId": "PRODUCT#PROD-003",
      "entityType": "PRODUCT",
      "productId": "PROD-003",
      "id": "PROD-003",
      "sku": "PERI-MOU-003",
      "name": "Mouse inalámbrico Vector",
      "description": "Mouse ergonómico de baja latencia con sensor ajustable y batería recargable.",
      "category": "Periféricos",
      "price": 159900,
      "currency": "COP",
      "stock": 45,
      "active": true,
      "imageUrl": "https://cdn.example.com/catalog/products/prod-003.png"
    },
    {
      "orderId": "PRODUCT#PROD-004",
      "entityType": "PRODUCT",
      "productId": "PROD-004",
      "id": "PROD-004",
      "sku": "MONI-VIS-004",
      "name": "Monitor Vista 27 QHD",
      "description": "Monitor de 27 pulgadas con resolución QHD, panel IPS y frecuencia de 75 Hz.",
      "category": "Monitores",
      "price": 1199000,
      "currency": "COP",
      "stock": 8,
      "active": true,
      "imageUrl": "https://cdn.example.com/catalog/products/prod-004.png"
    },
    {
      "orderId": "PRODUCT#PROD-005",
      "entityType": "PRODUCT",
      "productId": "PROD-005",
      "id": "PROD-005",
      "sku": "AUDI-HPH-005",
      "name": "Audífonos Focus Pro",
      "description": "Audífonos circumaurales con cancelación de ruido y micrófono para llamadas.",
      "category": "Audio",
      "price": 649900,
      "currency": "COP",
      "stock": 0,
      "active": true,
      "imageUrl": "https://cdn.example.com/catalog/products/prod-005.png"
    },
    {
      "orderId": "PRODUCT#PROD-006",
      "entityType": "PRODUCT",
      "productId": "PROD-006",
      "id": "PROD-006",
      "sku": "ACCE-HUB-006",
      "name": "Hub USB-C Essential",
      "description": "Adaptador multipuerto con HDMI, lector de tarjetas y tres puertos USB.",
      "category": "Accesorios",
      "price": 219900,
      "currency": "COP",
      "stock": 20,
      "active": false,
      "imageUrl": "https://cdn.example.com/catalog/products/prod-006.png"
    }
  ]
}

// === ARCHIVO: infra/README.md ===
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

// === ARCHIVO: infra/main.tf ===
# Composición raíz de la infraestructura de órdenes.
#
# Este archivo no crea recursos directamente: delega el almacenamiento en el
# módulo reusable modules/orders-storage para que la tabla, sus elementos
# semilla y el rol de acceso conserven un único contrato en todos los ambientes.
# Las credenciales y la cuenta destino las resuelve el provider AWS del scaffold.

locals {
  name_prefix = "${var.project_name}-${var.environment}"

  common_tags = merge(
    var.tags,
    {
      Project     = var.project_name
      Environment = var.environment
      Component   = "orders-storage"
      ManagedBy   = "terraform"
      NamePrefix  = local.name_prefix
    }
  )
}

module "orders_storage" {
  source = "./modules/orders-storage"

  # Solo se pasan las entradas que el módulo declara en su variables.tf.
  # project_name no es aceptada por el módulo: el prefijo ya viaja en las etiquetas
  # comunes (tags), que incluyen Project y NamePrefix.
  environment  = var.environment
  aws_region   = var.aws_region
  table_name   = var.table_name
  tags         = local.common_tags

  enable_point_in_time_recovery = var.enable_point_in_time_recovery
  deletion_protection_enabled   = var.deletion_protection_enabled
  seed_products_enabled         = var.seed_products_enabled
  seed_products_path            = var.seed_products_path
}

# Verificación continua del contrato que consume la API. Si el nombre físico
# expuesto por el módulo difiere de la variable de entrada, el plan lo reporta
# antes de habilitar tráfico contra una tabla equivocada.
check "orders_table_name_contract" {
  assert {
    condition     = module.orders_storage.orders_table_name == var.table_name
    error_message = "La tabla creada por el módulo no coincide con table_name; revise DYNAMODB_TABLE_NAME en la API antes de aplicar."
  }
}

// === ARCHIVO: infra/outputs.tf ===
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

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders-test` (pk `id`), `products-test` (pk `id`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders-test" "id"
create_table "products-test" "id"

```
