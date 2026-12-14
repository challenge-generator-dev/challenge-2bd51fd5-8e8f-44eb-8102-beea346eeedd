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