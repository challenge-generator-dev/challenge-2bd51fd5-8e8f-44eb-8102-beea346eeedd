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