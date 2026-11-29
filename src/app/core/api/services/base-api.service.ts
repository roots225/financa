import { HttpClient, HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';
import { InjectionToken, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { ApiError } from '../models/api-error.model';
import {
  ApiRequestOptions,
  PaginatedResponse,
  QueryParams,
} from '../models/api-response.model';

/** Jeton d'injection fournissant l'URL racine de l'API (ex: https://.../api). */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');

interface InternalHttpOptions {
  readonly params?: HttpParams;
  readonly headers?: HttpHeaders | Record<string, string | string[]>;
  readonly context?: HttpContext;
}

/**
 * Classe abstraite socle pour tous les services métier REST FINANÇA (Django REST Framework).
 * Garantit les slashs finaux Django (`/`), la construction propre des `HttpParams`
 * et la normalisation systématique des erreurs vers `ApiError`.
 */
export abstract class BaseApiService {
  protected readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Segment de ressource propre au service enfant (ex: 'sales/products', 'tenants/companies'). */
  protected abstract readonly endpoint: string;

  /** Effectue une requête GET retournant directement la ressource typée. */
  protected get<T>(path = '', options?: ApiRequestOptions): Observable<T> {
    return this.http
      .get<T>(this.buildUrl(path), this.buildHttpOptions(options))
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  /** Effectue une requête GET paginée au format DRF `{ count, next, previous, results }`. */
  protected getPaginated<T>(
    path = '',
    options?: ApiRequestOptions,
  ): Observable<PaginatedResponse<T>> {
    return this.http
      .get<PaginatedResponse<T>>(this.buildUrl(path), this.buildHttpOptions(options))
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  /** Effectue une requête GET retournant un flux binaire (PDF, Excel `.xlsx`). */
  protected getBlob(path = '', options?: ApiRequestOptions): Observable<Blob> {
    return this.http
      .get(this.buildUrl(path), {
        ...this.buildHttpOptions(options),
        responseType: 'blob',
      })
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  /** Effectue une requête POST. */
  protected post<T, D = unknown>(
    body: D,
    path = '',
    options?: ApiRequestOptions,
  ): Observable<T> {
    return this.http
      .post<T>(this.buildUrl(path), body, this.buildHttpOptions(options))
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  /** Effectue une requête PUT. */
  protected put<T, D = unknown>(
    body: D,
    path = '',
    options?: ApiRequestOptions,
  ): Observable<T> {
    return this.http
      .put<T>(this.buildUrl(path), body, this.buildHttpOptions(options))
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  /** Effectue une requête PATCH. */
  protected patch<T, D = unknown>(
    body: D,
    path = '',
    options?: ApiRequestOptions,
  ): Observable<T> {
    return this.http
      .patch<T>(this.buildUrl(path), body, this.buildHttpOptions(options))
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  /** Effectue une requête DELETE. */
  protected delete<T = void>(path = '', options?: ApiRequestOptions): Observable<T> {
    return this.http
      .delete<T>(this.buildUrl(path), this.buildHttpOptions(options))
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  /**
   * Construit les HttpParams en ignorant automatiquement `null`, `undefined`
   * et les chaînes vides ou uniquement composées d'espaces.
   */
  protected buildParams(params?: QueryParams): HttpParams {
    let httpParams = new HttpParams();
    if (!params) {
      return httpParams;
    }

    for (const [key, value] of Object.entries(params)) {
      if (value === null || value === undefined) {
        continue;
      }

      if (Array.isArray(value)) {
        for (const item of value) {
          const serialized = String(item).trim();
          if (serialized.length > 0) {
            httpParams = httpParams.append(key, serialized);
          }
        }
        continue;
      }

      const serialized = String(value).trim();
      if (serialized.length > 0) {
        httpParams = httpParams.set(key, serialized);
      }
    }

    return httpParams;
  }

  /**
   * Assemble l'URL complète sans doubles slashs et garantit le slash final
   * obligatoire sur Django REST Framework.
   */
  protected buildUrl(path = ''): string {
    const cleanBase = this.baseUrl.replace(/\/+$/, '');
    const cleanEndpoint = this.endpoint.replace(/^\/+|\/+$/g, '');
    const cleanPath = path.replace(/^\/+|\/+$/g, '');

    const segments = [cleanBase, cleanEndpoint, cleanPath].filter((s) => s.length > 0);
    return `${segments.join('/')}/`;
  }

  private buildHttpOptions(options?: ApiRequestOptions): InternalHttpOptions {
    if (!options) {
      return {};
    }

    return {
      params: options.params ? this.buildParams(options.params) : undefined,
      headers: options.headers
        ? options.headers instanceof HttpHeaders
          ? options.headers
          : { ...options.headers }
        : undefined,
      context: options.context,
    };
  }

  private handleError(error: unknown): Observable<never> {
    return throwError(() => ApiError.fromHttpError(error));
  }
}
