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