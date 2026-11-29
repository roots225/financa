import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { AuthTokenResponse, AuthTokens, AuthUserProfile } from '../models/api-response.model';

const ACCESS_TOKEN_KEY = 'financa_access_token';
const REFRESH_TOKEN_KEY = 'financa_refresh_token';
const USER_PROFILE_KEY = 'financa_user_profile';
const ACTIVE_COMPANY_KEY = 'financa_active_company_id';

/**
 * Gère le stockage SSR-safe des jetons JWT, du profil RBAC et de la société active.
 */
@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly accessTokenSignal = signal<string | null>(
    this.readStorage(ACCESS_TOKEN_KEY),
  );
  private readonly userSignal = signal<AuthUserProfile | null>(this.readUserProfile());
  private readonly activeCompanyIdSignal = signal<string | null>(
    this.readStorage(ACTIVE_COMPANY_KEY) ?? this.userSignal()?.default_company_id ?? null,
  );

  /** Signal réactif indiquant si un jeton d'accès est présent. */
  readonly isAuthenticated = computed(() => this.accessTokenSignal() !== null);

  /** Profil RBAC de l'utilisateur connecté. */
  readonly currentUser = this.userSignal.asReadonly();

  /** Identifiant UUID de la société active sélectionnée. */
  readonly activeCompanyId = this.activeCompanyIdSignal.asReadonly();

  getAccessToken(): string | null {
    return this.accessTokenSignal();
  }

  getRefreshToken(): string | null {
    return this.readStorage(REFRESH_TOKEN_KEY);
  }

  /** Enregistre la session complète issue de `/api/auth/login/` ou `/api/auth/token/refresh/`. */
  setSession(response: AuthTokenResponse): void {
    this.setTokens({ access: response.access, refresh: response.refresh });
    if (response.user) {
      this.userSignal.set(response.user);
      this.writeStorage(USER_PROFILE_KEY, JSON.stringify(response.user));
      if (!this.activeCompanyIdSignal() && response.user.default_company_id) {
        this.setActiveCompanyId(response.user.default_company_id);
      }
    }
  }

  setTokens(tokens: AuthTokens): void {
    this.accessTokenSignal.set(tokens.access);
    this.writeStorage(ACCESS_TOKEN_KEY, tokens.access);
    this.writeStorage(REFRESH_TOKEN_KEY, tokens.refresh);
  }

  setActiveCompanyId(companyId: string | null): void {
    this.activeCompanyIdSignal.set(companyId);
    if (companyId) {
      this.writeStorage(ACTIVE_COMPANY_KEY, companyId);
    } else {
      this.removeStorage(ACTIVE_COMPANY_KEY);
    }
  }

  clearTokens(): void {
    this.accessTokenSignal.set(null);
    this.userSignal.set(null);
    this.activeCompanyIdSignal.set(null);
    this.removeStorage(ACCESS_TOKEN_KEY);
    this.removeStorage(REFRESH_TOKEN_KEY);
    this.removeStorage(USER_PROFILE_KEY);
    this.removeStorage(ACTIVE_COMPANY_KEY);
  }

  private readUserProfile(): AuthUserProfile | null {
    const raw = this.readStorage(USER_PROFILE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUserProfile;
    } catch {
      return null;
    }
  }

  private readStorage(key: string): string | null {
    if (!this.isBrowser) {
      return null;
    }
    return localStorage.getItem(key);
  }

  private writeStorage(key: string, value: string): void {
    if (this.isBrowser) {
      localStorage.setItem(key, value);
    }
  }

  private removeStorage(key: string): void {
    if (this.isBrowser) {
      localStorage.removeItem(key);
    }
  }
}
