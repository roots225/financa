import { HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { SKIP_AUTH } from '../interceptors/auth.interceptor';
import { QueryParams, AuthTokenResponse } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import { TokenService } from '../services/token.service';
import {
  CurrentUserMeResponse,
  DemoJwtAccountsResponse,
  JwtLoginRequestRequest,
  JwtRefreshRequestRequest,
  JwtTokenPairResponse,
  JwtVerifyRequestRequest,
  JwtVerifyResponse,
} from '../generated/api-schemas.model';

/**
 * Authentification JWT Bearer (HS256), rotation des tokens, profil RBAC et comptes démo.
 * Module OpenAPI `auth` (6 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService extends BaseApiService {
  protected override readonly endpoint = 'auth';
  private readonly tokenService = inject(TokenService);

  /** Liste des comptes RBAC pré-configurés pour tester l'authentification JWT en 1 clic (GET /api/auth/demo-accounts/) */
  demoAccountsRetrieve(params?: QueryParams): Observable<DemoJwtAccountsResponse> {
    return this.get<DemoJwtAccountsResponse>('demo-accounts', { params, context: new HttpContext().set(SKIP_AUTH, true) });
  }

  /** Authentification JWT (Obtenir Access & Refresh Tokens avec Claims Multi-Tenants & RBAC) (POST /api/auth/login/) */
  loginCreate(body: JwtLoginRequestRequest): Observable<JwtTokenPairResponse> {
    return this.post<JwtTokenPairResponse>(body, 'login', { context: new HttpContext().set(SKIP_AUTH, true) }).pipe(
      tap((res) => this.tokenService.setSession(res as unknown as AuthTokenResponse)),
    );
  }

  /** Profil de l'utilisateur authentifié par JWT Bearer et périmètre RBAC autorisé (GET /api/auth/me/) */
  meRetrieve(params?: QueryParams): Observable<CurrentUserMeResponse> {
    return this.get<CurrentUserMeResponse>('me', { params });
  }

  /** Authentification JWT (Obtenir Access & Refresh Tokens avec Claims Multi-Tenants & RBAC) (POST /api/auth/token/) */
  tokenCreate(body: JwtLoginRequestRequest): Observable<JwtTokenPairResponse> {
    return this.post<JwtTokenPairResponse>(body, 'token', { context: new HttpContext().set(SKIP_AUTH, true) }).pipe(
      tap((res) => this.tokenService.setSession(res as unknown as AuthTokenResponse)),
    );
  }

  /** Rafraîchir un Access Token JWT à partir d'un Refresh Token (Rotation RFC 7519 HS256) (POST /api/auth/token/refresh/) */
  tokenRefreshCreate(body: JwtRefreshRequestRequest): Observable<JwtTokenPairResponse> {
    return this.post<JwtTokenPairResponse>(body, 'token/refresh', { context: new HttpContext().set(SKIP_AUTH, true) }).pipe(
      tap((res) => this.tokenService.setSession(res as unknown as AuthTokenResponse)),
    );
  }

  /** Vérifier la signature HS256 et l'expiration d'un jeton JWT (POST /api/auth/token/verify/) */
  tokenVerifyCreate(body: JwtVerifyRequestRequest): Observable<JwtVerifyResponse> {
    return this.post<JwtVerifyResponse>(body, 'token/verify', { context: new HttpContext().set(SKIP_AUTH, true) });
  }

  /** Purge les jetons JWT et le contexte utilisateur local. */
  logout(): void {
    this.tokenService.clearTokens();
  }

}
