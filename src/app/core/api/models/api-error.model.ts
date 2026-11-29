import { HttpErrorResponse } from '@angular/common/http';

const RESERVED_ERROR_KEYS = new Set(['detail', 'error', 'message', 'code', 'non_field_errors']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractDrfValidationErrors(
  body: Record<string, unknown>,
): Readonly<Record<string, readonly string[]>> {
  const source = isRecord(body['errors']) ? body['errors'] : body;
  const normalized: Record<string, readonly string[]> = {};

  for (const [field, value] of Object.entries(source)) {
    if (RESERVED_ERROR_KEYS.has(field) && source === body) {
      continue;
    }
    if (Array.isArray(value)) {
      const strings = value.filter((item): item is string => typeof item === 'string');
      if (strings.length > 0) {
        normalized[field] = strings;
      }
    } else if (typeof value === 'string' && source !== body) {
      normalized[field] = [value];
    }
  }
  return normalized;
}

function extractDrfMessage(body: Record<string, unknown>, fallback: string): string {
  for (const key of ['detail', 'error', 'message']) {
    const val = body[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val;
    }
  }

  const nonField = body['non_field_errors'];
  if (Array.isArray(nonField) && typeof nonField[0] === 'string') {
    return nonField[0];
  }

  for (const [field, val] of Object.entries(body)) {
    if (Array.isArray(val) && typeof val[0] === 'string') {
      return `${field}: ${val[0]}`;
    }
  }

  return fallback;
}

/**
 * Erreur métier normalisée produite par BaseApiService pour toute défaillance HTTP (DRF).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors: Readonly<Record<string, readonly string[]>>;
  readonly url: string | null;
  readonly timestamp: string;
  readonly originalError?: unknown;

  constructor(params: {
    message: string;
    status: number;
    code?: string;
    errors?: Readonly<Record<string, readonly string[]>>;
    url?: string | null;
    originalError?: unknown;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code ?? `HTTP_${params.status}`;
    this.errors = params.errors ?? {};
    this.url = params.url ?? null;
    this.timestamp = new Date().toISOString();
    this.originalError = params.originalError;

    Object.setPrototypeOf(this, ApiError.prototype);
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidationError(): boolean {
    return this.status === 400 || this.status === 422 || Object.keys(this.errors).length > 0;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }

  /** Retourne les messages de validation associés à un champ donné. */
  getFieldErrors(field: string): readonly string[] {
    return this.errors[field] ?? [];
  }

  /** Normalise n'importe quelle erreur (HttpErrorResponse DRF ou autre) en ApiError. */
  static fromHttpError(error: unknown): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return new ApiError({
          message: 'Impossible de joindre le serveur. Vérifiez votre connexion réseau.',
          status: 0,
          code: 'NETWORK_ERROR',
          url: error.url,
          originalError: error,
        });
      }

      const body = isRecord(error.error) ? error.error : {};
      const message = extractDrfMessage(
        body,
        error.message || 'Une erreur serveur est survenue.',
      );
      const code =
        typeof body['code'] === 'string' && body['code'].trim().length > 0
          ? body['code']
          : `HTTP_${error.status}`;

      return new ApiError({
        message,
        status: error.status,
        code,
        errors: extractDrfValidationErrors(body),
        url: error.url,
        originalError: error,
      });
    }

    return new ApiError({
      message: error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      status: -1,
      code: 'UNKNOWN_ERROR',
      originalError: error,
    });
  }
}
