import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';

/**
 * Piste d’audit légale AUDCIF, journal des opérations et diagnostic système DRP.
 * Module OpenAPI `audit` (3 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class AuditApiService extends BaseApiService {
  protected override readonly endpoint = 'audit';

  /** Audit d'intégrité comptable (Piste d'Audit Légale AUDCIF) (GET /api/audit/integrity-check/) */
  integrityCheckRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('integrity-check', { params });
  }

  /** Journal d'audit horodaté des pièces comptables et verrouillages (GET /api/audit/logs/) */
  logsRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('logs', { params });
  }

  /** Diagnostic système, Base PostgreSQL & Plan de Reprise d'Activité (DRP) (GET /api/audit/system-status/) */
  systemStatusRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('system-status', { params });
  }

}
