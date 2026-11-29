import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import {
  JournalEntry,
  JournalEntryRequest,
  Lettering,
  LetteringRequest,
  PaginatedJournalEntryList,
  PaginatedLetteringList,
  PaginatedVatDeclarationList,
  PatchedJournalEntryRequest,
  VatDeclaration,
  VatDeclarationRequest,
} from '../generated/api-schemas.model';

/**
 * Grand Livre, pièces comptables en partie double, lettrage et déclarations de TVA.
 * Module OpenAPI `ledger` (14 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class LedgerApiService extends BaseApiService {
  protected override readonly endpoint = 'ledger';

  /** Lister les pièces comptables du Grand Livre (GET /api/ledger/entries/) */
  entriesList(params?: { readonly fiscal_year?: string | null; readonly is_balanced?: boolean | null; readonly is_locked?: boolean | null; readonly journal?: string | null; readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedJournalEntryList> {
    return this.get<PaginatedJournalEntryList>('entries', { params });
  }

  /** Saisir et comptabiliser une nouvelle pièce comptable en partie double (POST /api/ledger/entries/) */
  entriesCreate(body: JournalEntryRequest): Observable<JournalEntry> {
    return this.post<JournalEntry>(body, 'entries');
  }

  /** Consulter le détail d'une pièce comptable et ses lignes Débit/Crédit (GET /api/ledger/entries/{id}/) */
  entriesRetrieve(id: string, params?: QueryParams): Observable<JournalEntry> {
    return this.get<JournalEntry>(`entries/${encodeURIComponent(String(id))}`, { params });
  }

  /** Modifier une pièce comptable en brouillon (interdit si verrouillée) (PUT /api/ledger/entries/{id}/) */
  entriesUpdate(id: string, body: JournalEntryRequest): Observable<JournalEntry> {
    return this.put<JournalEntry>(body, `entries/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'une pièce comptable en brouillon (PATCH /api/ledger/entries/{id}/) */
  entriesPartialUpdate(id: string, body: PatchedJournalEntryRequest): Observable<JournalEntry> {
    return this.patch<JournalEntry>(body, `entries/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer une pièce comptable en brouillon (interdit si verrouillée) (DELETE /api/ledger/entries/{id}/) */
  entriesDestroy(id: string): Observable<void> {
    return this.delete<void>(`entries/${encodeURIComponent(String(id))}`);
  }

  /** Lister les opérations de lettrage comptable des comptes de tiers (GET /api/ledger/letterings/) */
  letteringsList(params?: { readonly is_partial?: boolean | null; readonly page?: number | null; readonly search?: string | null; readonly third_party?: string | null } & QueryParams): Observable<PaginatedLetteringList> {
    return this.get<PaginatedLetteringList>('letterings', { params });
  }

  /** Consulter le détail d'un groupe de lignes lettrées (GET /api/ledger/letterings/{id}/) */
  letteringsRetrieve(id: string, params?: QueryParams): Observable<Lettering> {
    return this.get<Lettering>(`letterings/${encodeURIComponent(String(id))}`, { params });
  }

  /** Lancer le lettrage automatique 1-to-1 par montant exact pour un tiers (POST /api/ledger/letterings/auto-reconcile/) */
  letteringsAutoReconcileCreate(body: LetteringRequest): Observable<Lettering> {
    return this.post<Lettering>(body, 'letterings/auto-reconcile');
  }

  /** Effectuer un lettrage manuel sur un ensemble de lignes Débit/Crédit (POST /api/ledger/letterings/reconcile/) */
  letteringsReconcileCreate(body: LetteringRequest): Observable<Lettering> {
    return this.post<Lettering>(body, 'letterings/reconcile');
  }

  /** Lister les déclarations mensuelles de TVA OHADA (18% / 9%) (GET /api/ledger/vat-declarations/) */
  vatDeclarationsList(params?: { readonly page?: number | null; readonly period_month?: number | null; readonly period_year?: number | null; readonly status?: string | null } & QueryParams): Observable<PaginatedVatDeclarationList> {
    return this.get<PaginatedVatDeclarationList>('vat-declarations', { params });
  }

  /** Consulter le détail d'une déclaration mensuelle de TVA (GET /api/ledger/vat-declarations/{id}/) */
  vatDeclarationsRetrieve(id: string, params?: QueryParams): Observable<VatDeclaration> {
    return this.get<VatDeclaration>(`vat-declarations/${encodeURIComponent(String(id))}`, { params });
  }

  /** Calculer le prévisionnel de déclaration de TVA pour un mois donné (POST /api/ledger/vat-declarations/calculate/) */
  vatDeclarationsCalculateCreate(body: VatDeclarationRequest): Observable<VatDeclaration> {
    return this.post<VatDeclaration>(body, 'vat-declarations/calculate');
  }

  /** Comptabiliser et verrouiller l'écriture de liquidation de TVA au journal OD (POST /api/ledger/vat-declarations/post-liquidation/) */
  vatDeclarationsPostLiquidationCreate(body: VatDeclarationRequest): Observable<VatDeclaration> {
    return this.post<VatDeclaration>(body, 'vat-declarations/post-liquidation');
  }

}
