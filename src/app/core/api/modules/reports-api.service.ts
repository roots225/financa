import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import { TrialBalance } from '../../types';

/**
 * États financiers SYSCOHADA, ratios BCEAO, liasse fiscale Excel/PDF et simulateurs fiscaux.
 * Module OpenAPI `reports` (16 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class ReportsApiService extends BaseApiService {
  protected override readonly endpoint = 'reports';

  /** Bilan Normalisé Actif et Passif (SYSCOHADA Révisé — Système Normal) (GET /api/reports/balance-sheet/) */
  balanceSheetRetrieve(
    params?: { readonly fiscal_year?: string | null } & QueryParams,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('balance-sheet', { params });
  }

  /** Tableau des Flux de Trésorerie (TFT / ex-TAFIRE SYSCOHADA Révisé) (GET /api/reports/cash-flow/) */
  cashFlowRetrieve(
    params?: { readonly fiscal_year?: string | null } & QueryParams,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('cash-flow', { params });
  }

  /** Calcul du Résultat Fiscal, Arbitrage IS (891) vs IMF (895) et Échéancier des Acomptes (GET /api/reports/corporate-tax/) */
  corporateTaxRetrieve(
    params?: {
      readonly company_id?: string | null;
      readonly fiscal_year?: string | null;
    } & QueryParams,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('corporate-tax', { params });
  }

  /** États Financiers Enrichis Dynamiques (Bilan Fonctionnel & Ratios BCEAO, Compte de Résultat 12 Mois & 9 SIG, TFT & Cycle Cash) (GET /api/reports/enriched-analysis/) */
  enrichedAnalysisRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('enriched-analysis', { params });
  }

  /** Calculateur des Droits d'enregistrement (646 : Bail, Capital, Cessions) & Taxes d'Assurance (625) — GET (GET /api/reports/event-duties-simulator/) */
  eventDutiesSimulatorRetrieve(
    params?: QueryParams,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('event-duties-simulator', { params });
  }

  /** Simuler les Droits d'enregistrement (646) ou Taxes d'Assurance (625) et obtenir l'écriture SYSCOHADA (POST JSON) (POST /api/reports/event-duties-simulator/) */
  eventDutiesSimulatorCreate(
    body: Readonly<Record<string, unknown>>,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, 'event-duties-simulator');
  }

  /** Calendrier Fiscal annuel personnalisé selon le pays et le régime de la société (TEE, RME, RSI, RNI) (GET /api/reports/fiscal-calendar/) */
  fiscalCalendarRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('fiscal-calendar', { params });
  }

  /** Référentiel Multi-Pays OHADA des paramètres fiscaux datés et profils nationaux (CI, BF, SN, BJ) (GET /api/reports/fiscal-parameters/) */
  fiscalParametersRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('fiscal-parameters', { params });
  }

  /** Grand Livre général et auxiliaire par compte (SYSCOHADA Révisé) (GET /api/reports/general-ledger/) */
  generalLedgerRetrieve(
    params?: {
      readonly account_code?: string | null;
      readonly fiscal_year?: string | null;
    } & QueryParams,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('general-ledger', { params });
  }

  /** Compte de Résultat par nature et cascade des 9 SIG (SYSCOHADA Révisé) (GET /api/reports/income-statement/) */
  incomeStatementRetrieve(
    params?: { readonly fiscal_year?: string | null } & QueryParams,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('income-statement', { params });
  }

  /** Simulateur de Paie Multi-Pays OHADA (GET : ITS/CNPS/CMU/FDFP en CI ou IUTS/CNSS/TPA au BF) (GET /api/reports/payroll-simulator/) */
  payrollSimulatorRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('payroll-simulator', { params });
  }

  /** Simuler un bulletin de paie et générer le schéma d'écriture comptable (POST JSON) (POST /api/reports/payroll-simulator/) */
  payrollSimulatorCreate(
    body: Readonly<Record<string, unknown>>,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, 'payroll-simulator');
  }

  /** Télécharger la Liasse Fiscale officielle multi-onglets au format Excel (.xlsx) (GET /api/reports/tax-package/excel/) */
  taxPackageExcelRetrieve(
    params?: {
      readonly company_id?: string | null;
      readonly fiscal_year?: string | null;
    } & QueryParams,
  ): Observable<Blob> {
    return this.getBlob('tax-package/excel', { params });
  }

  /** Télécharger la Liasse Fiscale officielle certifiée au format PDF (GET /api/reports/tax-package/pdf/) */
  taxPackagePdfRetrieve(
    params?: {
      readonly company_id?: string | null;
      readonly download?: string | null;
      readonly fiscal_year?: string | null;
    } & QueryParams,
  ): Observable<Blob> {
    return this.getBlob('tax-package/pdf', { params });
  }

  /** Balance générale des comptes à 6 colonnes (SYSCOHADA Révisé) (GET /api/reports/trial-balance/) */
  trialBalanceRetrieve(
    params?: {
      readonly company_id?: string | null;
      readonly fiscal_year?: string | null;
      readonly prefix?: string | null;
    } & QueryParams,
  ): Observable<Readonly<TrialBalance>> {
    return this.get<Readonly<TrialBalance>>('trial-balance', { params });
  }

  /** Attestations Individuelles de Retenue à la Source, Déclaration Loyers DGI D-111/RL & État Annuel 2% (GET /api/reports/withholding-declarations/) */
  withholdingDeclarationsRetrieve(
    params?: QueryParams,
  ): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('withholding-declarations', { params });
  }
}
