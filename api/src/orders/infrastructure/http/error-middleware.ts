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