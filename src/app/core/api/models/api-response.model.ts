import { HttpContext, HttpHeaders } from '@angular/common/http';

/** Réponse paginée standard Django REST Framework (FINANÇA ERP). */
export interface PaginatedResponse<T> {
  readonly count: number;
  readonly next: string | null;
  readonly previous: string | null;
  readonly results: readonly T[];
}

/** Paire de jetons JWT (RFC 7519 HS256) renvoyée par FINANÇA. */
export interface AuthTokens {
  readonly access: string;
  readonly refresh: string;
}

/** Habilitation organisation/société d'un utilisateur connecté. */
export interface UserMembershipSummary {
  readonly membership_id: string;
  readonly organization_id: string;
  readonly organization_name: string;
  readonly org_type: string;
  readonly company_id: string | null;
  readonly company_name: string | null;
  readonly role: string;
  readonly role_label: string;
}

/** Profil RBAC inclus dans la réponse de connexion / rafraîchissement JWT. */
export interface AuthUserProfile {
  readonly user_id: number;
  readonly username: string;
  readonly email: string;
  readonly full_name: string;
  readonly primary_role: string;
  readonly primary_role_label: string;
  readonly is_read_only_auditor: boolean;
  readonly is_write_allowed: boolean;
  readonly default_company_id: string | null;
  readonly accessible_company_ids: readonly string[];
  readonly memberships?: readonly UserMembershipSummary[];
}

/** Réponse complète des endpoints `/api/auth/login/`, `/api/auth/token/` et `/api/auth/token/refresh/`. */
export interface AuthTokenResponse extends AuthTokens {
  readonly token_type: string;
  readonly algorithm: string;
  readonly user: AuthUserProfile;
}

/** Valeurs autorisées pour les paramètres de requête HTTP. */
export type QueryParamPrimitive = string | number | boolean;
export type QueryParamValue =
  | QueryParamPrimitive
  | readonly QueryParamPrimitive[]
  | null
  | undefined;

export type QueryParams = Readonly<Record<string, QueryParamValue>>;

/** Options communes passées aux méthodes de BaseApiService. */
export interface ApiRequestOptions {
  readonly params?: QueryParams;
  readonly headers?: HttpHeaders | Readonly<Record<string, string | string[]>>;
  readonly context?: HttpContext;
}
