import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import {
  AccountClass,
  PaginatedSyscohadaAccountList,
  SyscohadaAccount,
} from '../generated/api-schemas.model';

/**
 * Plan Comptable SYSCOHADA Révisé (classes 1 à 9 et comptes).
 * Module OpenAPI `syscohada` (4 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class SyscohadaApiService extends BaseApiService {
  protected override readonly endpoint = 'syscohada';

  /** Rechercher et filtrer les comptes du Plan Comptable SYSCOHADA Révisé (GET /api/syscohada/accounts/) */
  accountsList(params?: { readonly account_class?: number | null; readonly category?: string | null; readonly is_reconcilable?: boolean | null; readonly level?: number | null; readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedSyscohadaAccountList> {
    return this.get<PaginatedSyscohadaAccountList>('accounts', { params });
  }

  /** Consulter le détail d'un compte comptable SYSCOHADA (GET /api/syscohada/accounts/{id}/) */
  accountsRetrieve(id: number | string, params?: QueryParams): Observable<SyscohadaAccount> {
    return this.get<SyscohadaAccount>(`accounts/${encodeURIComponent(String(id))}`, { params });
  }

  /** Lister les 9 classes de comptes SYSCOHADA Révisé (Classes 1 à 9) (GET /api/syscohada/classes/) */
  classesList(params?: { readonly ordering?: string | null; readonly search?: string | null } & QueryParams): Observable<readonly (AccountClass)[]> {
    return this.get<readonly (AccountClass)[]>('classes', { params });
  }

  /** Consulter le détail d'une classe de comptes SYSCOHADA (GET /api/syscohada/classes/{code}/) */
  classesRetrieve(code: number | string, params?: QueryParams): Observable<AccountClass> {
    return this.get<AccountClass>(`classes/${encodeURIComponent(String(code))}`, { params });
  }

}
