import {
  BillingCycleEnum,
  CompanyTaxRegimeEnum,
  OrgTypeEnum,
  SubscriptionPlan,
} from '../../core/api';

export interface OrgTypeOption {
  readonly id: OrgTypeEnum;
  readonly title: string;
  readonly description: string;
  readonly badge: string;
  readonly icon: string;
  readonly defaultPlanCode: string;
}

export interface FeatureModuleDef {
  readonly key: string;
  readonly label: string;
  readonly addonMonthlyXof: number;
}

export interface OhadaCountryProfile {
  readonly code: 'CI' | 'BF' | 'SN' | 'BJ';
  readonly name: string;
  readonly flag: string;
  readonly vatRate: number;
  readonly certifiedInvoicing: string;
  readonly corporateTaxSummary: string;
  readonly payrollSummary: string;
  readonly taxIdLabel: string;
  readonly taxIdPlaceholder: string;
  readonly rccmPlaceholder: string;
  readonly phonePlaceholder: string;
}

export interface PaymentMethodOption {
  readonly id: 'WAVE' | 'ORANGE_MONEY' | 'BANK_TRANSFER' | 'CARD';
  readonly label: string;
  readonly accountCode?: string;
}

export interface TaxRegimeOption {
  readonly code: CompanyTaxRegimeEnum;
  readonly label: string;
}

export const ORG_TYPE_OPTIONS: readonly OrgTypeOption[] = [
  {
    id: 'SINGLE_COMPANY',
    title: 'Entreprise Individuelle / PME',
    description: '1 dossier société (Monosite ou Multi-boutiques)',
    badge: 'TCE • TEE • RME • RSI • RNI',
    icon: 'building',
    defaultPlanCode: 'PACK_PME_RSI',
  },
  {
    id: 'CORPORATE_GROUP',
    title: 'Groupe de Sociétés & Holding',
    description: 'Société mère + plusieurs filiales autonomes consolidées',
    badge: 'Multi-Filiales & Flux Intra-Groupe',
    icon: 'building-2',
    defaultPlanCode: 'PACK_HOLDING_GROUPE',
  },
  {
    id: 'CGA',
    title: 'Centre de Gestion Agréé (CGA)',
    description: 'Supervision de 50 à 500 dossiers adhérents (TEE / RME / RSI)',
    badge: 'Réduction Impôt Adhérents CGA',
    icon: 'landmark',
    defaultPlanCode: 'PACK_CGA_50',
  },
  {
    id: 'ACCOUNTING_FIRM',
    title: "Cabinet d'Expertise Comptable & CAC",
    description: 'Tenue, révision multi-clients & Commissariat aux Comptes (OECCI)',
    badge: 'Mandats Clients Gratuits',
    icon: 'scale',
    defaultPlanCode: 'PACK_CABINET_EXPERTISE',
  },
  {
    id: 'NGO_INSTITUTION',
    title: 'ONG, Association & Projet Bailleur',
    description: 'Exonération IS/TVA, suivi budgétaire & retenues BNC/ITS',
    badge: 'Suivi Bailleurs & Retenues',
    icon: 'shield-check',
    defaultPlanCode: 'PACK_PME_RSI',
  },
];

export const FEATURE_MODULES: readonly FeatureModuleDef[] = [
  {
    key: 'SALES_INVOICING',
    label: 'Devis, Proforma, Facturation & Avoirs Clients',
    addonMonthlyXof: 10000,
  },
  {
    key: 'TREASURY_BASIC',
    label: 'Trésorerie Caisse Espèces & Mobile Money (Wave / OM)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'BANK_RECONCILIATION',
    label: 'Rapprochement Bancaire Automatisé (CSV & MT940)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'OCR_SMART_INGEST',
    label: 'Scan IA Factures Fournisseurs & Découpage PDF',
    addonMonthlyXof: 10000,
  },
  {
    key: 'DOUBLE_ENTRY_LEDGER',
    label: 'Comptabilité Partie Double, Grand Livre, Balance & Lettrage',
    addonMonthlyXof: 10000,
  },
  {
    key: 'VAT_DECLARATION',
    label: 'Liquidation & Déclaration Mensuelle de TVA (443x/445x)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'WITHHOLDING_TAX_4478',
    label: 'Retenues à la Source Prestataires (20%, 7,5%, 2% — 4478)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'PAYROLL_ITS_CNPS',
    label: 'Moteur de Paie Ivoirien (Barème ITS 2026, CNPS & FDFP)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'FINANCIAL_STATEMENTS',
    label: 'États Financiers SYSCOHADA (Bilan, SIG, TFT/TAFIRE)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'TAX_PACKAGE_EXPORT',
    label: 'Export Liasse Fiscale Officielle (Excel & PDF Certifié)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'CORPORATE_TAX_IS_IMF',
    label: 'Résultat Fiscal & Arbitrage IS (891) vs IMF (895)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'MULTI_BRANCH',
    label: 'Gestion Multi-Établissements / Boutiques (Branch)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'B2B_INTERCOMPANY',
    label: 'Facturation Miroir B2B & Flux Intra-Groupe',
    addonMonthlyXof: 10000,
  },
  {
    key: 'GROUP_CONSOLIDATION',
    label: 'Portail Consolidé Multi-Sociétés (Groupe / CGA / Cabinet)',
    addonMonthlyXof: 10000,
  },
  {
    key: 'AUDCIF_AUDIT_TRAIL',
    label: "Portail Commissaire aux Comptes (CAC) & Piste d'Audit AUDCIF",
    addonMonthlyXof: 10000,
  },
];

export const OHADA_COUNTRIES: readonly OhadaCountryProfile[] = [
  {
    code: 'CI',
    name: "Côte d'Ivoire",
    flag: '🇨🇮',
    vatRate: 0.18,
    certifiedInvoicing: 'Facture Normalisée Électronique (FNE / RNE)',
    corporateTaxSummary: 'IS 25% (30% Télécoms) • IMF 0,5% (min 3M F)',
    payrollSummary: 'CNPS & Barème ITS (0 à 32%) + FDFP (2,8%)',
    taxIdLabel: 'N° Compte Contribuable (NCC / DGI CI)',
    taxIdPlaceholder: 'Ex: CI-2026-0048921-A',
    rccmPlaceholder: 'Ex: CI-ABJ-03-2026-B12-00145',
    phonePlaceholder: '+225 07 00 00 00 00',
  },
  {
    code: 'BF',
    name: 'Burkina Faso',
    flag: '🇧🇫',
    vatRate: 0.18,
    certifiedInvoicing: 'Facture Normalisée DGI Burkina (FEC)',
    corporateTaxSummary: 'IS 27,5% • Minimum Forfaitaire 0,5% (min 1M F)',
    payrollSummary: 'CNSS & IUTS Progressif + TPA (3%)',
    taxIdLabel: 'N° Identifiant Financier Unique (IFU)',
    taxIdPlaceholder: 'Ex: 00184920A',
    rccmPlaceholder: 'Ex: BF-OUA-01-2026-B12-00412',
    phonePlaceholder: '+226 70 00 00 00',
  },
  {
    code: 'SN',
    name: 'Sénégal',
    flag: '🇸🇳',
    vatRate: 0.18,
    certifiedInvoicing: 'Facturation Normalisée DGID Sénégal',
    corporateTaxSummary: 'IS 30% • IMF 0,5% (plafond 5M F)',
    payrollSummary: 'IPRES, CSS & IR / TRIMF + CFCE (3%)',
    taxIdLabel: 'N° NINEA (DGID Sénégal)',
    taxIdPlaceholder: 'Ex: 009841254 2G3',
    rccmPlaceholder: 'Ex: SN-DKR-2026-B-14209',
    phonePlaceholder: '+221 77 000 00 00',
  },
  {
    code: 'BJ',
    name: 'Bénin',
    flag: '🇧🇯',
    vatRate: 0.18,
    certifiedInvoicing: 'MECeF / Facture Normalisée DGI Bénin',
    corporateTaxSummary: 'IS 30% (25% Industrie) • Minimum 1% CA',
    payrollSummary: 'CNSS & ITS Bénin + VPS (4%)',
    taxIdLabel: 'N° IFU (DGI Bénin)',
    taxIdPlaceholder: 'Ex: 3202610948215',
    rccmPlaceholder: 'Ex: RB/COT/26 B 38102',
    phonePlaceholder: '+229 01 97 00 00 00',
  },
];

export const TAX_REGIMES: readonly TaxRegimeOption[] = [
  { code: 'TCE', label: "TCE — Taxe Communale de l'Entreprenant (CA ≤ 5M FCFA)" },
  { code: 'TEE', label: "TEE — Taxe d'État de l'Entreprenant (5M à 50M FCFA)" },
  { code: 'RME', label: 'RME — Régime des Microentreprises (50M à 200M FCFA)' },
  { code: 'RSI', label: 'RSI — Régime Réel Simplifié (200M à 500M FCFA • TVA)' },
  { code: 'RNI', label: "RNI — Régime Réel Normal d'Imposition (> 500M FCFA • TVA)" },
];

export const FISCAL_SECTORS: readonly string[] = [
  'Commerce & Services Généraux',
  'Industrie & Agro-industrie',
  'BTP, Immobilier & Infrastructures',
  'Technologies, SaaS & Télécommunications',
  'Transport, Logistique & Transit',
  'Santé, Pharmacie & Cliniques',
  "Cabinet d'Expertise Comptable / CGA / Conseil",
  'ONG, Association & Projet Bailleur',
];

export const PAYMENT_METHODS: readonly PaymentMethodOption[] = [
  { id: 'WAVE', label: 'Wave Business (5521)', accountCode: '5521' },
  { id: 'ORANGE_MONEY', label: 'Orange Money (5522)', accountCode: '5522' },
  { id: 'BANK_TRANSFER', label: 'Virement Bancaire (5211)', accountCode: '5211' },
  { id: 'CARD', label: 'Carte Visa / Mastercard' },
];

export const EXTRA_OCR_PACK_MONTHLY_XOF = 5000;

export function billingMultiplier(cycle: BillingCycleEnum): number {
  switch (cycle) {
    case 'MENSUEL':
      return 1;
    case 'TRIMESTRIEL':
      return 2.85; // 3 mois avec -5%
    case 'ANNUEL':
      return 10; // 12 mois dont 2 mois offerts
  }
}

export function billingPeriodLabel(cycle: BillingCycleEnum): string {
  switch (cycle) {
    case 'MENSUEL':
      return 'mensuel';
    case 'TRIMESTRIEL':
      return 'trimestriel';
    case 'ANNUEL':
      return 'annuel';
  }
}

export function billingCycleBadge(cycle: BillingCycleEnum): string {
  switch (cycle) {
    case 'MENSUEL':
      return 'MENSUEL';
    case 'TRIMESTRIEL':
      return 'TRIMESTRIEL';
    case 'ANNUEL':
      return 'ANNUEL';
  }
}

export const FALLBACK_PLANS: readonly SubscriptionPlan[] = [
  {
    id: 1,
    code: 'PACK_ENTREPRENANT_TEE',
    name: 'Pack Entreprenant (TCE / TEE)',
    target_org_type: 'SINGLE_COMPANY',
    target_org_type_label: 'Entreprise Individuelle / PME Autonome',
    recommended_tax_regimes: 'TCE,TEE',
    description:
      'Idéal pour les commerçants, artisans et TPE (CA <= 50M FCFA) non assujettis à la TVA. Facturation simple, suivi Caisse & Mobile Money (Wave/OM), et calcul de la taxe TEE (4% ou 3% CGA).',
    price_monthly_xof: '15000.00',
    price_quarterly_xof: '42750.00',
    price_annual_xof: '150000.00',
    extra_company_monthly_xof: '12000.00',
    max_companies: 1,
    max_branches_per_company: 1,
    max_users: 2,
    monthly_ocr_quota: 30,
    monthly_invoices_quota: 60,
    features: {
      MULTI_BRANCH: false,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: false,
      B2B_INTERCOMPANY: false,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: false,
      AUDCIF_AUDIT_TRAIL: false,
      TAX_PACKAGE_EXPORT: false,
      BANK_RECONCILIATION: false,
      DOUBLE_ENTRY_LEDGER: false,
      GROUP_CONSOLIDATION: false,
      CORPORATE_TAX_IS_IMF: false,
      FINANCIAL_STATEMENTS: false,
      WITHHOLDING_TAX_4478: false,
    },
    display_order: 1,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
  {
    id: 2,
    code: 'PACK_MICRO_RME',
    name: 'Pack Microentreprise (RME)',
    target_org_type: 'SINGLE_COMPANY',
    target_org_type_label: 'Entreprise Individuelle / PME Autonome',
    recommended_tax_regimes: 'RME',
    description:
      'Conçu pour les microentreprises (CA de 50M à 200M FCFA). Comptabilité SYSCOHADA, rapprochement bancaire, retenues à la source (4478), états financiers et suivi taxe RME (6% ou 4% CGA).',
    price_monthly_xof: '30000.00',
    price_quarterly_xof: '85500.00',
    price_annual_xof: '300000.00',
    extra_company_monthly_xof: '22000.00',
    max_companies: 1,
    max_branches_per_company: 1,
    max_users: 3,
    monthly_ocr_quota: 80,
    monthly_invoices_quota: 150,
    features: {
      MULTI_BRANCH: false,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: false,
      B2B_INTERCOMPANY: false,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: false,
      AUDCIF_AUDIT_TRAIL: false,
      TAX_PACKAGE_EXPORT: true,
      BANK_RECONCILIATION: true,
      DOUBLE_ENTRY_LEDGER: true,
      GROUP_CONSOLIDATION: false,
      CORPORATE_TAX_IS_IMF: false,
      FINANCIAL_STATEMENTS: true,
      WITHHOLDING_TAX_4478: true,
    },
    display_order: 2,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
  {
    id: 3,
    code: 'PACK_PME_RSI',
    name: 'Pack PME Croissance (Réel Simplifié RSI)',
    target_org_type: 'SINGLE_COMPANY',
    target_org_type_label: 'Entreprise Individuelle / PME Autonome',
    recommended_tax_regimes: 'RSI',
    description:
      "Pour les PME au Réel Simplifié (CA de 200M à 500M FCFA). Inclut la liquidation mensuelle de TVA, le moteur de Paie (ITS/CNPS), l'arbitrage IS vs IMF, la Liasse Fiscale Excel/PDF et 1 accès Expert-Comptable/CGA.",
    price_monthly_xof: '55000.00',
    price_quarterly_xof: '156750.00',
    price_annual_xof: '550000.00',
    extra_company_monthly_xof: '40000.00',
    max_companies: 1,
    max_branches_per_company: 2,
    max_users: 6,
    monthly_ocr_quota: 200,
    monthly_invoices_quota: 500,
    features: {
      MULTI_BRANCH: false,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: true,
      B2B_INTERCOMPANY: false,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: true,
      AUDCIF_AUDIT_TRAIL: true,
      TAX_PACKAGE_EXPORT: true,
      BANK_RECONCILIATION: true,
      DOUBLE_ENTRY_LEDGER: true,
      GROUP_CONSOLIDATION: false,
      CORPORATE_TAX_IS_IMF: true,
      FINANCIAL_STATEMENTS: true,
      WITHHOLDING_TAX_4478: true,
    },
    display_order: 3,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
  {
    id: 4,
    code: 'PACK_BUSINESS_RNI',
    name: 'Pack Business & Multi-Sites (Réel Normal RNI)',
    target_org_type: 'SINGLE_COMPANY',
    target_org_type_label: 'Entreprise Individuelle / PME Autonome',
    recommended_tax_regimes: 'RNI,RSI',
    description:
      "Pour les entreprises au Réel Normal (CA > 500M FCFA) et PME structurées multi-établissements. Débloque toutes les fonctionnalités unitaires, jusqu'à 10 sites (Branch), facturation miroir B2B et piste d'audit AUDCIF.",
    price_monthly_xof: '95000.00',
    price_quarterly_xof: '270750.00',
    price_annual_xof: '950000.00',
    extra_company_monthly_xof: '65000.00',
    max_companies: 1,
    max_branches_per_company: 10,
    max_users: 15,
    monthly_ocr_quota: 500,
    monthly_invoices_quota: 5000,
    features: {
      MULTI_BRANCH: true,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: true,
      B2B_INTERCOMPANY: true,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: true,
      AUDCIF_AUDIT_TRAIL: true,
      TAX_PACKAGE_EXPORT: true,
      BANK_RECONCILIATION: true,
      DOUBLE_ENTRY_LEDGER: true,
      GROUP_CONSOLIDATION: false,
      CORPORATE_TAX_IS_IMF: true,
      FINANCIAL_STATEMENTS: true,
      WITHHOLDING_TAX_4478: true,
    },
    display_order: 4,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
  {
    id: 5,
    code: 'PACK_HOLDING_GROUPE',
    name: 'Pack Groupe & Holding Multi-Filiales',
    target_org_type: 'CORPORATE_GROUP',
    target_org_type_label: 'Groupe de Sociétés / Holding & Filiales',
    recommended_tax_regimes: 'RNI,RSI,RME',
    description:
      "Conçu pour les Holdings et Groupes de sociétés. Inclut 5 filiales (Company), la supervision consolidée Groupe, l'automatisation des factures miroirs inter-filiales et un pool partagé de 1 500 scans OCR/mois.",
    price_monthly_xof: '195000.00',
    price_quarterly_xof: '555750.00',
    price_annual_xof: '1950000.00',
    extra_company_monthly_xof: '35000.00',
    max_companies: 5,
    max_branches_per_company: 25,
    max_users: 35,
    monthly_ocr_quota: 1500,
    monthly_invoices_quota: 20000,
    features: {
      MULTI_BRANCH: true,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: true,
      B2B_INTERCOMPANY: true,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: true,
      AUDCIF_AUDIT_TRAIL: true,
      TAX_PACKAGE_EXPORT: true,
      BANK_RECONCILIATION: true,
      DOUBLE_ENTRY_LEDGER: true,
      GROUP_CONSOLIDATION: true,
      CORPORATE_TAX_IS_IMF: true,
      FINANCIAL_STATEMENTS: true,
      WITHHOLDING_TAX_4478: true,
    },
    display_order: 5,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
  {
    id: 6,
    code: 'PACK_CGA_50',
    name: 'Pack Partenaire CGA — 50 Dossiers Adhérents',
    target_org_type: 'CGA',
    target_org_type_label: 'Centre de Gestion Agréé (Portail Multi-Adhérents TEE/RME/RSI)',
    recommended_tax_regimes: 'TEE,RME,RSI',
    description:
      "Formule grossiste pour Centres de Gestion Agréés (CGA) : 50 dossiers d'entreprises adhérentes (soit 5 000 FCFA/dossier/mois), portail de supervision des échéances (10 et 15 du mois), réduction d'impôt CGA automatique et pool de 2 500 scans OCR/mois.",
    price_monthly_xof: '250000.00',
    price_quarterly_xof: '712500.00',
    price_annual_xof: '2500000.00',
    extra_company_monthly_xof: '4500.00',
    max_companies: 50,
    max_branches_per_company: 3,
    max_users: 25,
    monthly_ocr_quota: 2500,
    monthly_invoices_quota: 25000,
    features: {
      MULTI_BRANCH: true,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: true,
      B2B_INTERCOMPANY: true,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: true,
      AUDCIF_AUDIT_TRAIL: true,
      TAX_PACKAGE_EXPORT: true,
      BANK_RECONCILIATION: true,
      DOUBLE_ENTRY_LEDGER: true,
      GROUP_CONSOLIDATION: true,
      CORPORATE_TAX_IS_IMF: true,
      FINANCIAL_STATEMENTS: true,
      WITHHOLDING_TAX_4478: true,
    },
    display_order: 6,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
  {
    id: 7,
    code: 'PACK_CGA_150',
    name: 'Pack Grand CGA — 150 Dossiers Adhérents',
    target_org_type: 'CGA',
    target_org_type_label: 'Centre de Gestion Agréé (Portail Multi-Adhérents TEE/RME/RSI)',
    recommended_tax_regimes: 'TEE,RME,RSI',
    description:
      'Formule haute capacité pour grands Centres de Gestion Agréés : 150 dossiers adhérents (soit 4 000 FCFA/dossier/mois), 50 collaborateurs CGA et pool mutualisé de 6 000 scans OCR/mois.',
    price_monthly_xof: '600000.00',
    price_quarterly_xof: '1710000.00',
    price_annual_xof: '6000000.00',
    extra_company_monthly_xof: '3500.00',
    max_companies: 150,
    max_branches_per_company: 5,
    max_users: 60,
    monthly_ocr_quota: 6000,
    monthly_invoices_quota: 75000,
    features: {
      MULTI_BRANCH: true,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: true,
      B2B_INTERCOMPANY: true,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: true,
      AUDCIF_AUDIT_TRAIL: true,
      TAX_PACKAGE_EXPORT: true,
      BANK_RECONCILIATION: true,
      DOUBLE_ENTRY_LEDGER: true,
      GROUP_CONSOLIDATION: true,
      CORPORATE_TAX_IS_IMF: true,
      FINANCIAL_STATEMENTS: true,
      WITHHOLDING_TAX_4478: true,
    },
    display_order: 7,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
  {
    id: 8,
    code: 'PACK_CABINET_EXPERTISE',
    name: "Pack Cabinet d'Expertise Comptable & CAC (OECCI)",
    target_org_type: 'ACCOUNTING_FIRM',
    target_org_type_label: "Cabinet d'Expertise Comptable & Commissariat aux Comptes (OECCI)",
    recommended_tax_regimes: 'RNI,RSI,RME,TEE',
    description:
      "Portail collaboratif pour Cabinets d'Expertise Comptable et Commissaires aux Comptes : inclut 25 dossiers en tenue complète + accès mandaté illimité et gratuit aux clients PME déjà abonnés à Finança.",
    price_monthly_xof: '220000.00',
    price_quarterly_xof: '627000.00',
    price_annual_xof: '2200000.00',
    extra_company_monthly_xof: '8000.00',
    max_companies: 25,
    max_branches_per_company: 20,
    max_users: 30,
    monthly_ocr_quota: 2500,
    monthly_invoices_quota: 50000,
    features: {
      MULTI_BRANCH: true,
      TREASURY_BASIC: true,
      SALES_INVOICING: true,
      VAT_DECLARATION: true,
      B2B_INTERCOMPANY: true,
      OCR_SMART_INGEST: true,
      PAYROLL_ITS_CNPS: true,
      AUDCIF_AUDIT_TRAIL: true,
      TAX_PACKAGE_EXPORT: true,
      BANK_RECONCILIATION: true,
      DOUBLE_ENTRY_LEDGER: true,
      GROUP_CONSOLIDATION: true,
      CORPORATE_TAX_IS_IMF: true,
      FINANCIAL_STATEMENTS: true,
      WITHHOLDING_TAX_4478: true,
    },
    display_order: 8,
    is_active: true,
    created_by: 1,
    updated_by: 10,
  },
];
