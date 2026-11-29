import {
  HttpClient,
  HttpContext,
  HttpContextToken,
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  BehaviorSubject,
  Observable,
  catchError,
  filter,
  finalize,
  switchMap,
  take,
  throwError,
} from 'rxjs';
import { AuthTokenResponse } from '../models/api-response.model';
import { API_BASE_URL } from '../services/base-api.service';
import { TokenService } from '../services/token.service';

/**
 * Permet d'exclure une requête publique (login, demo-accounts, token/refresh, token/verify)
 * de l'injection du Bearer token et du mécanisme de retry 401.
 */
export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

/** Marqueur interne empêchant une boucle infinie si la requête rejouée renvoie encore 401. */
const IS_AUTH_RETRY = new HttpContextToken<boolean>(() => false);

type RefreshState =
  | { readonly status: 'pending' }
  | { readonly status: 'success'; readonly token: string }
  | { readonly status: 'failed'; readonly error: unknown };

/**
 * Coordonne le rafraîchissement unique du token (`/api/auth/token/refresh/`)
 * et la mise en file d'attente des requêtes concurrentes ayant reçu une erreur 401.
 */
@Injectable({ providedIn: 'root' })
class TokenRefreshCoordinator {
  private readonly http = inject(HttpClient);
  private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);
  private readonly baseUrl = inject(API_BASE_URL);

  private isRefreshing = false;
  private readonly refreshState$ = new BehaviorSubject<RefreshState>({ status: 'pending' });

  handleUnauthorized(
    request: HttpRequest<unknown>,
    next: HttpHandlerFn,
  ): Observable<HttpEvent<unknown>> {
    if (this.isRefreshing) {
      return this.waitForRefreshAndRetry(request, next);
    }

    const refreshToken = this.tokenService.getRefreshToken();
    if (!refreshToken) {
      this.forceLogout();
      return throwError(
        () => new HttpErrorResponse({ status: 401, statusText: 'Session expirée' }),
      );
    }

    this.isRefreshing = true;
    this.refreshState$.next({ status: 'pending' });

    const refreshUrl = `${this.baseUrl.replace(/\/+$/, '')}/auth/token/refresh/`;

    return this.http
      .post<AuthTokenResponse>(
        refreshUrl,
        { refresh: refreshToken },
        { context: new HttpContext().set(SKIP_AUTH, true) },
      )
      .pipe(
        switchMap((response) => {
          this.tokenService.setSession(response);
          this.refreshState$.next({ status: 'success', token: response.access });
          return next(withAuthRetry(request, response.access));
        }),
        catchError((refreshError: unknown) => {
          this.refreshState$.next({ status: 'failed', error: refreshError });
          this.forceLogout();
          return throwError(() => refreshError);
        }),
        finalize(() => {
          this.isRefreshing = false;
        }),
      );
  }

  private waitForRefreshAndRetry(
    request: HttpRequest<unknown>,
    next: HttpHandlerFn,
  ): Observable<HttpEvent<unknown>> {
    return this.refreshState$.pipe(
      filter((state) => state.status !== 'pending'),
      take(1),
      switchMap((state) => {
        if (state.status === 'success') {
          return next(withAuthRetry(request, state.token));
        }
        return throwError(() => state.error);
      }),
    );
  }

  private forceLogout(): void {
    this.tokenService.clearTokens();
    void this.router.navigate(['/login']);
  }
}

/** Applique les headers par défaut (Accept, Content-Type hors FormData) et le Bearer token. */
function applyDefaultHeaders(
  request: HttpRequest<unknown>,
  token: string | null,
  skipAuth: boolean,
): HttpRequest<unknown> {
  const setHeaders: Record<string, string> = {};

  if (!request.headers.has('Accept')) {
    setHeaders['Accept'] = 'application/json';
  }

  const isFormData = request.body instanceof FormData;
  if (!isFormData && !request.headers.has('Content-Type')) {
    setHeaders['Content-Type'] = 'application/json';
  }

  if (!skipAuth && token && !request.headers.has('Authorization')) {
    setHeaders['Authorization'] = `Bearer ${token}`;
  }

  return Object.keys(setHeaders).length > 0 ? request.clone({ setHeaders }) : request;
}

/** Clone une requête pour la rejouer avec le nouveau token après rafraîchissement. */
function withAuthRetry(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
    context: request.context.set(IS_AUTH_RETRY, true),
  });
}

/**
 * Intercepteur HTTP fonctionnel FINANÇA : headers par défaut, JWT Bearer HS256
 * et rafraîchissement concurrent sur 401.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const refreshCoordinator = inject(TokenRefreshCoordinator);

  const skipAuth = req.context.get(SKIP_AUTH);
  const preparedReq = applyDefaultHeaders(req, tokenService.getAccessToken(), skipAuth);

  return next(preparedReq).pipe(
    catchError((error: unknown) => {
      const isUnauthorized = error instanceof HttpErrorResponse && error.status === 401;
      const isAlreadyRetried = preparedReq.context.get(IS_AUTH_RETRY);

      if (isUnauthorized && !skipAuth && !isAlreadyRetried) {
        return refreshCoordinator.handleUnauthorized(preparedReq, next);
      }

      return throwError(() => error);
    }),
  );
};
