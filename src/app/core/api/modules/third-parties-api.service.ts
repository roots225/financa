import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import {
  PaginatedThirdPartyList,
  PatchedThirdPartyRequest,
  ThirdParty,
  ThirdPartyRequest,
} from '../generated/api-schemas.model';

/**
 * Gestion des Tiers (Clients & Fournisseurs) et numérotation auxiliaire 4111/4011.
 * Module OpenAPI `third-parties` (7 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class ThirdPartiesApiService extends BaseApiService {
  protected override readonly endpoint = 'third-parties';

  /** Lister et rechercher les tiers (Clients & Fournisseurs) (GET /api/third-parties/) */
  list(params?: { readonly is_active?: boolean | null; readonly ordering?: string | null; readonly page?: number | null; readonly party_type?: string | null; readonly search?: string | null } & QueryParams): Observable<PaginatedThirdPartyList> {
    return this.get<PaginatedThirdPartyList>('', { params });
  }

  /** Créer un nouveau tiers (avec génération automatique du compte auxiliaire) (POST /api/third-parties/) */
  create(body: ThirdPartyRequest): Observable<ThirdParty> {
    return this.post<ThirdParty>(body, '');
  }

  /** Consulter la fiche détaillée d'un tiers et son compte auxiliaire (GET /api/third-parties/{id}/) */
  retrieve(id: string, params?: QueryParams): Observable<ThirdParty> {
    return this.get<ThirdParty>(`${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour intégralement la fiche d'un tiers (PUT /api/third-parties/{id}/) */
  update(id: string, body: ThirdPartyRequest): Observable<ThirdParty> {
    return this.put<ThirdParty>(body, `${encodeURIComponent(String(id))}`);
  }

  /** Mettre à jour partiellement les informations d'un tiers (PATCH /api/third-parties/{id}/) */
  partialUpdate(id: string, body: PatchedThirdPartyRequest): Observable<ThirdParty> {
    return this.patch<ThirdParty>(body, `${encodeURIComponent(String(id))}`);
  }

  /** Supprimer ou désactiver un tiers (DELETE /api/third-parties/{id}/) */
  destroy(id: string): Observable<void> {
    return this.delete<void>(`${encodeURIComponent(String(id))}`);
  }

  /** Obtenir le prochain numéro de compte auxiliaire disponible (4011xxxx / 4111xxxx) (GET /api/third-parties/next-code/) */
  nextCodeRetrieve(params?: QueryParams): Observable<ThirdParty> {
    return this.get<ThirdParty>('next-code', { params });
  }

}
