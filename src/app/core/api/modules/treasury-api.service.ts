import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import {
  BankAccount,
  BankAccountRequest,
  BankReconciliation,
  BankReconciliationRequest,
  BankStatement,
  BankStatementDetail,
  BankStatementRequest,
  BankStatementUploadRequest,
  ManualReconcileRequest,
  PaginatedBankAccountList,
  PaginatedBankReconciliationList,
  PaginatedBankStatementList,
  PatchedBankAccountRequest,
  PatchedBankReconciliationRequest,
  PatchedBankStatementRequest,
} from '../generated/api-schemas.model';

/**
 * Trésorerie multi-comptes (Banques, Mobile Money, Caisses), relevés et rapprochement bancaire.
 * Module OpenAPI `treasury` (24 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class TreasuryApiService extends BaseApiService {
  protected override readonly endpoint = 'treasury';

  /** Lister les comptes de trésorerie (Banques 521, Mobile Money 5521/5522, Caisses 5711) (GET /api/treasury/bank-accounts/) */
  bankAccountsList(params?: { readonly account_type?: string | null; readonly company?: string | null; readonly is_active?: boolean | null; readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedBankAccountList> {
    return this.get<PaginatedBankAccountList>('bank-accounts', { params });
  }

  /** Créer un nouveau compte de trésorerie (Banque, Mobile Money ou Caisse) (POST /api/treasury/bank-accounts/) */
  bankAccountsCreate(body: BankAccountRequest): Observable<BankAccount> {
    return this.post<BankAccount>(body, 'bank-accounts');
  }

  /** Consulter le détail d'un compte de trésorerie (GET /api/treasury/bank-accounts/{id}/) */
  bankAccountsRetrieve(id: string, params?: QueryParams): Observable<BankAccount> {
    return this.get<BankAccount>(`bank-accounts/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour intégralement un compte de trésorerie (PUT /api/treasury/bank-accounts/{id}/) */
  bankAccountsUpdate(id: string, body: BankAccountRequest): Observable<BankAccount> {
    return this.put<BankAccount>(body, `bank-accounts/${encodeURIComponent(String(id))}`);
  }

  /** Mettre à jour partiellement un compte de trésorerie (PATCH /api/treasury/bank-accounts/{id}/) */
  bankAccountsPartialUpdate(id: string, body: PatchedBankAccountRequest): Observable<BankAccount> {
    return this.patch<BankAccount>(body, `bank-accounts/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un compte de trésorerie non mouvementé (DELETE /api/treasury/bank-accounts/{id}/) */
  bankAccountsDestroy(id: string): Observable<void> {
    return this.delete<void>(`bank-accounts/${encodeURIComponent(String(id))}`);
  }

  /** Recalculer et synchroniser le solde du compte de trésorerie depuis le Grand Livre (POST /api/treasury/bank-accounts/{id}/refresh-balance/) */
  bankAccountsRefreshBalanceCreate(id: string, body: BankAccountRequest): Observable<BankAccount> {
    return this.post<BankAccount>(body, `bank-accounts/${encodeURIComponent(String(id))}/refresh-balance`);
  }

  /** Lister les états de rapprochement bancaire générés (GET /api/treasury/reconciliations/) */
  reconciliationsList(params?: { readonly bank_account?: string | null; readonly company?: string | null; readonly is_balanced?: boolean | null; readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null; readonly status?: string | null } & QueryParams): Observable<PaginatedBankReconciliationList> {
    return this.get<PaginatedBankReconciliationList>('reconciliations', { params });
  }

  /** Créer un enregistrement d'état de rapprochement bancaire (POST /api/treasury/reconciliations/) */
  reconciliationsCreate(body: BankReconciliationRequest): Observable<BankReconciliation> {
    return this.post<BankReconciliation>(body, 'reconciliations');
  }

  /** Consulter le détail d'un état de rapprochement bancaire (GET /api/treasury/reconciliations/{id}/) */
  reconciliationsRetrieve(id: string, params?: QueryParams): Observable<BankReconciliation> {
    return this.get<BankReconciliation>(`reconciliations/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour un état de rapprochement bancaire (PUT /api/treasury/reconciliations/{id}/) */
  reconciliationsUpdate(id: string, body: BankReconciliationRequest): Observable<BankReconciliation> {
    return this.put<BankReconciliation>(body, `reconciliations/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un état de rapprochement bancaire (PATCH /api/treasury/reconciliations/{id}/) */
  reconciliationsPartialUpdate(id: string, body: PatchedBankReconciliationRequest): Observable<BankReconciliation> {
    return this.patch<BankReconciliation>(body, `reconciliations/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un état de rapprochement bancaire en brouillon (DELETE /api/treasury/reconciliations/{id}/) */
  reconciliationsDestroy(id: string): Observable<void> {
    return this.delete<void>(`reconciliations/${encodeURIComponent(String(id))}`);
  }

  /** Simuler le calcul d'un état de rapprochement bancaire (sans enregistrement) (POST /api/treasury/reconciliations/calculate/) */
  reconciliationsCalculateCreate(body: Readonly<Record<string, unknown>>): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, 'reconciliations/calculate');
  }

  /** Générer et sceller officiellement l'état de rapprochement bancaire (POST /api/treasury/reconciliations/generate/) */
  reconciliationsGenerateCreate(body: Readonly<Record<string, unknown>>): Observable<BankReconciliation> {
    return this.post<BankReconciliation>(body, 'reconciliations/generate');
  }

  /** Lister les relevés bancaires et Mobile Money importés (GET /api/treasury/statements/) */
  statementsList(params?: { readonly bank_account?: string | null; readonly company?: string | null; readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null; readonly source_format?: string | null; readonly status?: string | null } & QueryParams): Observable<PaginatedBankStatementList> {
    return this.get<PaginatedBankStatementList>('statements', { params });
  }

  /** Créer manuellement un en-tête de relevé bancaire (POST /api/treasury/statements/) */
  statementsCreate(body: BankStatementRequest): Observable<BankStatement> {
    return this.post<BankStatement>(body, 'statements');
  }

  /** Consulter un relevé bancaire et l'intégralité de ses lignes d'opérations (GET /api/treasury/statements/{id}/) */
  statementsRetrieve(id: string, params?: QueryParams): Observable<BankStatementDetail> {
    return this.get<BankStatementDetail>(`statements/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour les métadonnées d'un relevé bancaire (PUT /api/treasury/statements/{id}/) */
  statementsUpdate(id: string, body: BankStatementRequest): Observable<BankStatement> {
    return this.put<BankStatement>(body, `statements/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un relevé bancaire (PATCH /api/treasury/statements/{id}/) */
  statementsPartialUpdate(id: string, body: PatchedBankStatementRequest): Observable<BankStatement> {
    return this.patch<BankStatement>(body, `statements/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un relevé bancaire importé (DELETE /api/treasury/statements/{id}/) */
  statementsDestroy(id: string): Observable<void> {
    return this.delete<void>(`statements/${encodeURIComponent(String(id))}`);
  }

  /** Lancer ou relancer le moteur de rapprochement bancaire automatique sur un relevé (POST /api/treasury/statements/{id}/auto-reconcile/) */
  statementsAutoReconcileCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, `statements/${encodeURIComponent(String(id))}/auto-reconcile`);
  }

  /** Apparier manuellement une ligne de relevé bancaire avec une ligne d'écriture du Grand Livre (POST /api/treasury/statements/manual-match/) */
  statementsManualMatchCreate(body: ManualReconcileRequest): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, 'statements/manual-match');
  }

  /** Importer un relevé bancaire ou Mobile Money (MT940, CSV, Excel, OFX, Wave, Orange) et lancer le pointage automatique (POST /api/treasury/statements/upload/) */
  statementsUploadCreate(body: BankStatementUploadRequest): Observable<BankStatementDetail> {
    return this.post<BankStatementDetail>(body, 'statements/upload');
  }

}
