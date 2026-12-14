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