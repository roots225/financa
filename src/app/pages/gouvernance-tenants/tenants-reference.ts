import {
  BillingCycleEnum,
  BusinessSectorEnum,
  CompanyTaxRegimeEnum,
  MandateTypeEnum,
  OrgTypeEnum,
  RniSubCategoryEnum,
  RoleEnum,
  SubscriptionStatusEnum,
} from '../../core/api';
import { SelectOption } from '../../core/ui';

export const ORG_TYPE_SELECT_OPTIONS: readonly SelectOption<OrgTypeEnum>[] = [
  { value: 'SINGLE_COMPANY', label: 'Entreprise Individuelle / PME Autonome', badge: 'PME' },
  { value: 'CORPORATE_GROUP', label: 'Holding / Groupe Multi-Sociétés', badge: 'GROUPE' },
  { value: 'CGA', label: 'Centre de Gestion Agréé (CGA)', badge: 'CGA' },
  { value: 'ACCOUNTING_FIRM', label: "Cabinet d'Expertise Comptable", badge: 'CABINET' },
  { value: 'NGO_INSTITUTION', label: 'ONG / Institution / Association', badge: 'ONG' },
];

export const TAX_REGIME_SELECT_OPTIONS: readonly SelectOption<CompanyTaxRegimeEnum>[] = [
  { value: 'TCE', label: 'Taxe Communale de l’Entreprenant (TCE)', badge: 'TCE' },
  { value: 'TEE', label: "Taxe d'État de l'Entreprenant (TEE)", badge: 'TEE' },
  { value: 'RME', label: 'Régime des Microentreprises (RME)', badge: 'RME' },
  { value: 'RSI', label: 'Régime Réel Simplifié d’Imposition (RSI)', badge: 'RSI' },
  { value: 'RNI', label: 'Régime Réel Normal d’Imposition (RNI)', badge: 'RNI' },
];

export const BUSINESS_SECTOR_SELECT_OPTIONS: readonly SelectOption<BusinessSectorEnum>[] = [
  { value: 'STANDARD', label: 'Commerce général & Activités standards', badge: 'STD' },
  { value: 'BTP', label: 'Bâtiment, Travaux Publics & Génie Civil', badge: 'BTP' },
  { value: 'TOURISME_HOTELLERIE', label: 'Tourisme, Hôtellerie & Restauration', badge: 'TOUR' },
  { value: 'TELECOM_TIC', label: 'Télécoms, Numérique & TIC', badge: 'TIC' },
  { value: 'BANQUE_ASSURANCE', label: 'Banque, Microfinance & Assurance', badge: 'FIN' },
  { value: 'HYDROCARBURES_ENERGIE', label: 'Hydrocarbures & Énergie', badge: 'NRJ' },
  { value: 'AGRICULTURE', label: 'Agriculture & Agro-industrie', badge: 'AGRI' },
  { value: 'CAFE_CACAO', label: 'Filière Café-Cacao & Export', badge: 'EXPORT' },
  { value: 'TRANSPORT', label: 'Transport, Logistique & Transit', badge: 'LOG' },
  { value: 'MINES_FORETS', label: 'Mines, Carrières & Forêts', badge: 'MINE' },
  { value: 'SANTE', label: 'Santé, Pharmacies & Cliniques', badge: 'SANTE' },
  { value: 'ENSEIGNEMENT', label: 'Enseignement & Formation', badge: 'EDUC' },
  { value: 'PROFESSION_LIBERALE', label: 'Profession Libérale, Conseil & Expertise', badge: 'LIB' },
];

export const RNI_SUB_CATEGORY_OPTIONS: readonly SelectOption<RniSubCategoryEnum>[] = [
  { value: 'SERVICES', label: 'Prestations de Services', badge: 'SVC' },
  { value: 'COMMERCE', label: 'Commerce & Négoce', badge: 'COM' },
  { value: 'INDUSTRIEL_MINIER', label: 'Secteur Industriel & Minier', badge: 'IND' },
];

export const MANDATE_TYPE_OPTIONS: readonly SelectOption<MandateTypeEnum>[] = [
  { value: 'MANDAT_CGA', label: 'Adhésion & Supervision CGA', badge: 'CGA' },
  { value: 'TENUE_REVISION_CABINET', label: 'Tenue & Révision Cabinet Comptable', badge: 'CABINET' },
  { value: 'COMMISSARIAT_COMPTES', label: 'Commissariat aux Comptes (Audit Légal CAC)', badge: 'CAC' },
];

export const ROLE_SELECT_OPTIONS: readonly SelectOption<RoleEnum>[] = [
  { value: 'DIRIGEANT_PROPRIETAIRE', label: 'Gérant / Dirigeant Propriétaire', badge: 'OWNER' },
  { value: 'DAF_GROUPE_DIRECTEUR', label: 'DAF Groupe / Directeur Financier', badge: 'DAF' },
  { value: 'CONSEILLER_CGA_COLLABORATEUR', label: 'Conseiller CGA / Collaborateur Cabinet', badge: 'CGA' },
  { value: 'CHEF_COMPTABLE', label: 'Chef Comptable', badge: 'CHEF' },
  { value: 'COMPTABLE_SAISIE', label: 'Comptable de Saisie', badge: 'COMPTA' },
  { value: 'CAISSIER_FACTURIER', label: 'Caissier / Facturier', badge: 'CAISSE' },
  { value: 'COMMISSAIRE_AUX_COMPTES', label: 'Commissaire aux Comptes (Lecture seule)', badge: 'CAC' },
];

export const BILLING_CYCLE_OPTIONS: readonly SelectOption<BillingCycleEnum>[] = [
  { value: 'MENSUEL', label: 'Mensuel (sans engagement)', badge: '1M' },
  { value: 'TRIMESTRIEL', label: 'Trimestriel (-5%)', badge: '3M' },
  { value: 'ANNUEL', label: 'Annuel (2 mois offerts / -16,7%)', badge: '12M' },
];

export const SUBSCRIPTION_STATUS_OPTIONS: readonly SelectOption<SubscriptionStatusEnum>[] = [
  { value: 'ACTIF', label: 'Actif et à jour', badge: 'ACTIF' },
  { value: 'ESSAI', label: "Période d'essai", badge: 'ESSAI' },
  { value: 'PERIODE_GRACE', label: 'Période de grâce', badge: 'GRÂCE' },
  { value: 'LECTURE_SEULE', label: 'Lecture seule', badge: 'RO' },
  { value: 'SUSPENDU', label: 'Suspendu', badge: 'STOP' },
];

export const PAYMENT_METHOD_OPTIONS: readonly SelectOption<string>[] = [
  { value: 'WAVE', label: 'Wave Mobile Money', badge: 'WAVE' },
  { value: 'ORANGE_MONEY', label: 'Orange Money', badge: 'OM' },
  { value: 'MTN_MOMO', label: 'MTN Mobile Money', badge: 'MOMO' },
  { value: 'BANK_TRANSFER', label: 'Virement Bancaire UEMOA', badge: 'VIR' },
  { value: 'CARD', label: 'Carte Bancaire Visa / Mastercard', badge: 'CB' },
];

export interface FeatureCatalogItem {
  readonly key: string;
  readonly label: string;
  readonly category: string;
  readonly description: string;
}

export const TENANT_FEATURE_CATALOG: readonly FeatureCatalogItem[] = [
  { key: 'SALES_INVOICING', label: 'Facturation & Devis', category: 'Commercial', description: 'Émission factures normalisées, devis et catalogue articles' },
  { key: 'TREASURY_BASIC', label: 'Trésorerie & Caisse', category: 'Trésorerie', description: 'Suivi caisse, banques et Mobile Money' },
  { key: 'BANK_RECONCILIATION', label: 'Rapprochement Bancaire', category: 'Trésorerie', description: 'Import relevés CSV/MT940/OFX et lettrage auto' },
  { key: 'OCR_SMART_INGEST', label: 'OCR & Ingestion IA', category: 'Automatisation', description: 'Lecture automatique factures fournisseurs et pré-imputation' },
  { key: 'DOUBLE_ENTRY_LEDGER', label: 'Comptabilité SYSCOHADA', category: 'Comptabilité', description: 'Grand-Livre, Balance, Journaux et saisie partie double' },
  { key: 'VAT_DECLARATION', label: 'Liquidation TVA', category: 'Fiscalité', description: 'Calcul mensuel TVA collectée / déductible et crédit' },
  { key: 'WITHHOLDING_TAX_4478', label: 'Retenues à la source (4478)', category: 'Fiscalité', description: 'Suivi AIRSI, BNC et retenues prestataires' },
  { key: 'PAYROLL_ITS_CNPS', label: 'Paie, ITS & CNPS', category: 'Social', description: 'Bulletins, charges patronales et déclarations sociales' },
  { key: 'FINANCIAL_STATEMENTS', label: 'États Financiers OHADA', category: 'Reporting', description: 'Bilan, Compte de Résultat, TFT et SIG normalisés' },
  { key: 'TAX_PACKAGE_EXPORT', label: 'Liasse Fiscale DGI', category: 'Fiscalité', description: 'Export liasse fiscale SYSCOHADA et tableaux annexes' },
  { key: 'CORPORATE_TAX_IS_IMF', label: 'Simulation IS / IMF', category: 'Fiscalité', description: 'Calcul impôt sur les sociétés, minimum forfaitaire et acomptes' },
  { key: 'MULTI_BRANCH', label: 'Multi-Établissements', category: 'Gouvernance', description: 'Gestion des agences, boutiques et succursales' },
  { key: 'MULTI_COMPANY_PORTFOLIO', label: 'Portail Multi-Dossiers', category: 'Gouvernance', description: 'Consolidation Holding, CGA et Cabinet comptable' },
  { key: 'B2B_MIRROR_INVOICING', label: 'Facturation Miroir B2B', category: 'Automatisation', description: 'Échange direct de pièces comptables entre entités' },
  { key: 'BANKING_RISK_COMMITTEE', label: 'Scoring & Comité Crédit', category: 'Financement', description: 'Dossier bancaire, stress-tests et notation BCEAO' },
];

export interface QuotaGauge {
  readonly used: number;
  readonly limit: number;
  readonly label?: string;
}

export interface EntitlementFeatureItem {
  readonly key: string;
  readonly label?: string;
  readonly enabled: boolean;
  readonly source?: string;
  readonly is_addon?: boolean;
}

export interface EntitlementsData {
  readonly company?: {
    readonly id?: string;
    readonly name?: string;
    readonly tax_regime?: string;
    readonly business_sector?: string;
    readonly is_cga_member?: boolean;
  };
  readonly organization?: {
    readonly id?: string;
    readonly name?: string;
    readonly org_type?: string;
    readonly org_type_label?: string;
  };
  readonly subscription?: {
    readonly id?: string;
    readonly plan_code?: string;
    readonly plan_name?: string;
    readonly billing_cycle?: string;
    readonly billing_cycle_label?: string;
    readonly status?: string;
    readonly status_label?: string;
    readonly is_write_allowed?: boolean;
    readonly start_date?: string;
    readonly current_period_end?: string;
  };
  readonly quotas?: Readonly<Record<string, unknown>>;
  readonly features_map?: Readonly<Record<string, boolean>>;
  readonly features_list?: readonly EntitlementFeatureItem[];
  readonly external_mandates?: readonly Record<string, unknown>[];
  readonly team_members?: readonly Record<string, unknown>[];
  readonly branches_list?: readonly Record<string, unknown>[];
}

export interface OrganizationPortfolioData {
  readonly organization?: {
    readonly id?: string;
    readonly name?: string;
    readonly org_type?: string;
    readonly org_type_label?: string;
    readonly registration_number?: string;
    readonly country_code?: string;
  };
  readonly subscription?: {
    readonly id?: string;
    readonly plan_code?: string;
    readonly plan_name?: string;
    readonly status?: string;
    readonly companies_used?: number;
    readonly companies_limit?: number;
    readonly extra_companies_purchased?: number;
    readonly users_used?: number;
    readonly users_limit?: number;
    readonly extra_users_purchased?: number;
  };
  readonly consolidated_kpis?: {
    readonly total_managed_companies?: number;
    readonly total_consolidated_turnover_ht?: number;
    readonly total_consolidated_treasury?: number;
  };
  readonly companies_portfolio?: readonly Record<string, unknown>[];
  readonly team_members?: readonly Record<string, unknown>[];
}

export function orgTypeBadgeClass(type?: string | null): string {
  switch (type) {
    case 'CORPORATE_GROUP':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'CGA':
      return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'ACCOUNTING_FIRM':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'NGO_INSTITUTION':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function subscriptionStatusClass(status?: string | null): string {
  switch (status) {
    case 'ACTIF':
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'ESSAI':
    case 'TRIAL':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'PERIODE_GRACE':
    case 'PAST_DUE':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'LECTURE_SEULE':
    case 'SUSPENDU':
    case 'EXPIRED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const rec = err as Record<string, unknown>;
    if (typeof rec['message'] === 'string' && rec['message'].trim()) {
      return rec['message'];
    }
    const detail = rec['detail'];
    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }
  }
  return fallback;
}
