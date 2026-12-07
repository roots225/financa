export type BilanSide = 'actif' | 'passif';

export interface SubAccountItem {
  readonly code: string;
  readonly label: string;
  readonly debit: number;
  readonly credit: number;
  readonly amount: number;
  readonly isAmort?: boolean;
}

export interface BilanPosteDef {
  readonly id: string;
  readonly code: string;
  readonly label: string;
  readonly side: BilanSide;
  readonly rubricId: string;
  /** Account prefixes mapped to gross (Actif) or amount (Passif). */
  readonly accountPrefixes: readonly string[];
  /** Account prefixes mapped to amort/depreciation (Actif only, credit balance). */
  readonly amortPrefixes?: readonly string[];
  /** Special flag: only credit closing balance (for 40-49 passif) or debit closing balance (for 40-49 actif). */
  readonly balanceSide?: 'debit' | 'credit';
  /** Computed from Class 7 - Class 6 - Class 8 (Résultat net 131). */
  readonly isNetIncome?: boolean;
}

export interface BilanRubricDef {
  readonly id: string;
  readonly code: string;
  readonly label: string;
  readonly side: BilanSide;
  readonly badgeBg: string;
  readonly badgeText: string;
  readonly titleColor: string;
  readonly barColor: string;
  readonly group: 'immo' | 'circulant' | 'treso_actif' | 'cp' | 'provisions' | 'dettes_fin' | 'dettes_circ' | 'treso_passif';
}

export interface ComputedPoste extends BilanPosteDef {
  readonly gross: number;
  readonly amort: number;
  readonly net: number;
  readonly pct: number;
  readonly subAccounts: readonly SubAccountItem[];
}

export interface ComputedRubric extends BilanRubricDef {
  readonly gross: number;
  readonly amort: number;
  readonly net: number;
  readonly pct: number;
  readonly postes: readonly ComputedPoste[];
}

export interface RawTrialRow {
  readonly code: string;
  readonly label: string;
  readonly closingDebit: number;
  readonly closingCredit: number;
  readonly movementDebit: number;
  readonly movementCredit: number;
}

export const ACTIF_RUBRICS: readonly BilanRubricDef[] = [
  {
    id: 'immo-incorp',
    code: '20-21',
    label: 'Immobilisations incorporelles',
    side: 'actif',
    badgeBg: '#e0edff',
    badgeText: '#1d4ed8',
    titleColor: '#1d4ed8',
    barColor: '#2563eb',
    group: 'immo',
  },
  {
    id: 'immo-corp',
    code: '22-24',
    label: 'Immobilisations corporelles',
    side: 'actif',
    badgeBg: '#dbeafe',
    badgeText: '#1d4ed8',
    titleColor: '#1d4ed8',
    barColor: '#3b82f6',
    group: 'immo',
  },
  {
    id: 'immo-fin',
    code: '25-27',
    label: 'Immobilisations financières',
    side: 'actif',
    badgeBg: '#ede9fe',
    badgeText: '#6d28d9',
    titleColor: '#5b21b6',
    barColor: '#7c3aed',
    group: 'immo',
  },
  {
    id: 'stocks',
    code: '31-39',
    label: 'Stocks et en-cours',
    side: 'actif',
    badgeBg: '#fef3c7',
    badgeText: '#b45309',
    titleColor: '#b45309',
    barColor: '#b45309',
    group: 'circulant',
  },
  {
    id: 'creances',
    code: '40-49',
    label: 'Créances et emplois assimilés',
    side: 'actif',
    badgeBg: '#ffedd5',
    badgeText: '#c2410c',
    titleColor: '#0f172a',
    barColor: '#dc4c24',
    group: 'circulant',
  },
  {
    id: 'treso-actif',
    code: '51-57',
    label: 'Trésorerie-actif',
    side: 'actif',
    badgeBg: '#dcfce7',
    badgeText: '#15803d',
    titleColor: '#15803d',
    barColor: '#3f7d1c',
    group: 'treso_actif',
  },
];

export const PASSIF_RUBRICS: readonly BilanRubricDef[] = [
  {
    id: 'capitaux-propres',
    code: '10-13',
    label: 'Capitaux propres',
    side: 'passif',
    badgeBg: '#dcfce7',
    badgeText: '#15803d',
    titleColor: '#15803d',
    barColor: '#16a34a',
    group: 'cp',
  },
  {
    id: 'provisions',
    code: '14-15',
    label: 'Provisions pour risques et charges',
    side: 'passif',
    badgeBg: '#ecfccb',
    badgeText: '#3f6212',
    titleColor: '#4d7c0f',
    barColor: '#65a30d',
    group: 'provisions',
  },
  {
    id: 'dettes-fin',
    code: '16-17',
    label: 'Dettes financières et ressources assimilées',
    side: 'passif',
    badgeBg: '#fef3c7',
    badgeText: '#b45309',
    titleColor: '#b45309',
    barColor: '#d97706',
    group: 'dettes_fin',
  },
  {
    id: 'dettes-circ',
    code: '40-49',
    label: 'Dettes circulantes',
    side: 'passif',
    badgeBg: '#fee2e2',
    badgeText: '#dc2626',
    titleColor: '#dc2626',
    barColor: '#ef4444',
    group: 'dettes_circ',
  },
  {
    id: 'treso-passif',
    code: '56',
    label: 'Trésorerie-passif',
    side: 'passif',
    badgeBg: '#ffe4e6',
    badgeText: '#be123c',
    titleColor: '#be123c',
    barColor: '#e11d48',
    group: 'treso_passif',
  },
];

export const ALL_RUBRICS: readonly BilanRubricDef[] = [...ACTIF_RUBRICS, ...PASSIF_RUBRICS];

export const BILAN_POSTES: readonly BilanPosteDef[] = [
  // ACTIF — Immobilisations incorporelles
  {
    id: 'p-201',
    code: '201',
    label: 'Frais de développement & immobilisations incorp.',
    side: 'actif',
    rubricId: 'immo-incorp',
    accountPrefixes: ['201', '202', '206', '211', '214', '215', '216', '217', '218', '219'],
    amortPrefixes: ['280', '2811', '2814', '2815', '291'],
  },
  {
    id: 'p-212',
    code: '212',
    label: 'Logiciels, brevets et licences informatiques',
    side: 'actif',
    rubricId: 'immo-incorp',
    accountPrefixes: ['212', '213'],
    amortPrefixes: ['2812', '2813'],
  },

  // ACTIF — Immobilisations corporelles
  {
    id: 'p-22-23',
    code: '22-23',
    label: 'Terrains, bâtiments et installations',
    side: 'actif',
    rubricId: 'immo-corp',
    accountPrefixes: ['22', '23'],
    amortPrefixes: ['282', '283', '292', '293'],
  },
  {
    id: 'p-241',
    code: '241',
    label: 'Matériels et outillages industriels',
    side: 'actif',
    rubricId: 'immo-corp',
    accountPrefixes: ['241', '242', '243', '246', '247', '248', '249'],
    amortPrefixes: ['2841', '2842', '2843', '2846', '2847', '2848'],
  },
  {
    id: 'p-245',
    code: '245',
    label: 'Matériels de transport',
    side: 'actif',
    rubricId: 'immo-corp',
    accountPrefixes: ['245'],
    amortPrefixes: ['2845'],
  },
  {
    id: 'p-244',
    code: '244',
    label: 'Mobilier, matériel de bureau et informatique',
    side: 'actif',
    rubricId: 'immo-corp',
    accountPrefixes: ['244'],
    amortPrefixes: ['2844'],
  },

  // ACTIF — Immobilisations financières
  {
    id: 'p-25-27',
    code: '25-27',
    label: 'Titres, prêts, dépôts et cautionnements versés',
    side: 'actif',
    rubricId: 'immo-fin',
    accountPrefixes: ['25', '26', '27'],
    amortPrefixes: ['296', '297'],
  },

  // ACTIF — Stocks et en-cours
  {
    id: 'p-31',
    code: '31',
    label: 'Marchandises en stock',
    side: 'actif',
    rubricId: 'stocks',
    accountPrefixes: ['31'],
    amortPrefixes: ['391'],
  },
  {
    id: 'p-32-38',
    code: '32-38',
    label: 'Matières premières, fournitures et produits finis',
    side: 'actif',
    rubricId: 'stocks',
    accountPrefixes: ['32', '33', '34', '35', '36', '37', '38'],
    amortPrefixes: ['392', '393', '394', '395', '396', '397', '398'],
  },

  // ACTIF — Créances et emplois assimilés
  {
    id: 'p-411',
    code: '411',
    label: 'Clients et comptes rattachés',
    side: 'actif',
    rubricId: 'creances',
    accountPrefixes: ['411', '412', '414', '415', '416', '418'],
    amortPrefixes: ['491'],
    balanceSide: 'debit',
  },
  {
    id: 'p-409-42',
    code: '409/42',
    label: 'Fournisseurs débiteurs & avances au personnel',
    side: 'actif',
    rubricId: 'creances',
    accountPrefixes: ['409', '421', '425', '46', '471', '476', '48'],
    amortPrefixes: ['490', '492', '496', '497'],
    balanceSide: 'debit',
  },
  {
    id: 'p-445-449',
    code: '445/449',
    label: 'État, TVA récupérable, crédits de TVA & acomptes',
    side: 'actif',
    rubricId: 'creances',
    accountPrefixes: ['445', '4449', '449'],
    balanceSide: 'debit',
  },

  // ACTIF — Trésorerie-actif
  {
    id: 'p-521',
    code: '521',
    label: 'Banques locales — comptes courants',
    side: 'actif',
    rubricId: 'treso-actif',
    accountPrefixes: ['50', '51', '52', '53', '54'],
    amortPrefixes: ['590', '591', '592', '593', '594'],
    balanceSide: 'debit',
  },
  {
    id: 'p-552',
    code: '552',
    label: 'Instruments de monnaie électronique (Wave & Orange Money)',
    side: 'actif',
    rubricId: 'treso-actif',
    accountPrefixes: ['55'],
    balanceSide: 'debit',
  },
  {
    id: 'p-571',
    code: '571',
    label: 'Caisse siège et succursales',
    side: 'actif',
    rubricId: 'treso-actif',
    accountPrefixes: ['57', '58'],
    balanceSide: 'debit',
  },

  // PASSIF — Capitaux propres
  {
    id: 'p-101',
    code: '101',
    label: 'Capital social',
    side: 'passif',
    rubricId: 'capitaux-propres',
    accountPrefixes: ['101', '102', '103', '104', '105', '106', '109'],
    balanceSide: 'credit',
  },
  {
    id: 'p-111',
    code: '111',
    label: 'Réserves légales et statutaires',
    side: 'passif',
    rubricId: 'capitaux-propres',
    accountPrefixes: ['111', '112', '113'],
    balanceSide: 'credit',
  },
  {
    id: 'p-118',
    code: '118',
    label: 'Autres réserves',
    side: 'passif',
    rubricId: 'capitaux-propres',
    accountPrefixes: ['118'],
    balanceSide: 'credit',
  },
  {
    id: 'p-121',
    code: '121',
    label: 'Report à nouveau',
    side: 'passif',
    rubricId: 'capitaux-propres',
    accountPrefixes: ['121', '129'],
  },
  {
    id: 'p-131',
    code: '131',
    label: "Résultat net de l'exercice",
    side: 'passif',
    rubricId: 'capitaux-propres',
    accountPrefixes: ['131', '139'],
    isNetIncome: true,
  },

  // PASSIF — Provisions
  {
    id: 'p-14-15',
    code: '14-15',
    label: "Subventions d'investissement & provisions réglementées",
    side: 'passif',
    rubricId: 'provisions',
    accountPrefixes: ['14', '15', '19'],
    balanceSide: 'credit',
  },

  // PASSIF — Dettes financières
  {
    id: 'p-16-18',
    code: '16-18',
    label: 'Emprunts et dettes financières diverses',
    side: 'passif',
    rubricId: 'dettes-fin',
    accountPrefixes: ['16', '17', '18'],
    balanceSide: 'credit',
  },

  // PASSIF — Dettes circulantes
  {
    id: 'p-401',
    code: '401',
    label: 'Fournisseurs et comptes rattachés',
    side: 'passif',
    rubricId: 'dettes-circ',
    accountPrefixes: ['401', '402', '404', '405', '408'],
    balanceSide: 'credit',
  },
  {
    id: 'p-422',
    code: '422',
    label: 'Personnel — rémunérations dues',
    side: 'passif',
    rubricId: 'dettes-circ',
    accountPrefixes: ['422', '423', '424', '426', '427', '428'],
    balanceSide: 'credit',
  },
  {
    id: 'p-431',
    code: '431',
    label: 'Sécurité sociale (CNPS / CNSS) et organismes sociaux',
    side: 'passif',
    rubricId: 'dettes-circ',
    accountPrefixes: ['43'],
    balanceSide: 'credit',
  },
  {
    id: 'p-441-447',
    code: '441-447',
    label: 'État — IS, TVA à décaisser et retenues à la source',
    side: 'passif',
    rubricId: 'dettes-circ',
    accountPrefixes: ['441', '442', '443', '4441', '446', '447', '448'],
    balanceSide: 'credit',
  },
  {
    id: 'p-465',
    code: '465',
    label: 'Associés — dividendes à payer & comptes courants',
    side: 'passif',
    rubricId: 'dettes-circ',
    accountPrefixes: ['46'],
    balanceSide: 'credit',
  },
  {
    id: 'p-419-47',
    code: '419/47',
    label: 'Clients créditeurs, avances reçues et autres dettes',
    side: 'passif',
    rubricId: 'dettes-circ',
    accountPrefixes: ['419', '47', '48'],
    balanceSide: 'credit',
  },

  // PASSIF — Trésorerie-passif
  {
    id: 'p-561',
    code: '561',
    label: 'Crédits de trésorerie et découverts bancaires',
    side: 'passif',
    rubricId: 'treso-passif',
    accountPrefixes: ['56'],
    balanceSide: 'credit',
  },
];

/**
 * Données de référence SYSCOHADA (identiques à la Balance Générale DI-TECH SARL)
 * utilisées avant l'hydratation API ou en mode hors-ligne.
 */
export const FALLBACK_TRIAL_BALANCE: readonly RawTrialRow[] = [
  { code: '1011', label: 'Capital social', closingDebit: 0, closingCredit: 25_000_000, movementDebit: 0, movementCredit: 0 },
  { code: '121', label: 'REPORT À NOUVEAU CRÉDITEUR', closingDebit: 0, closingCredit: 6_000_000, movementDebit: 10_000_000, movementCredit: 0 },
  { code: '213', label: 'LOGICIELS', closingDebit: 2_500_000, closingCredit: 0, movementDebit: 0, movementCredit: 0 },
  { code: '2442', label: 'Matériel informatique', closingDebit: 6_500_000, closingCredit: 0, movementDebit: 0, movementCredit: 0 },
  { code: '245', label: 'MATÉRIEL DE TRANSPORT', closingDebit: 9_000_000, closingCredit: 0, movementDebit: 0, movementCredit: 0 },
  { code: '2841', label: 'Amortissement du matériel industriel', closingDebit: 0, closingCredit: 5_200_000, movementDebit: 0, movementCredit: 2_200_000 },
  { code: '3111', label: 'Marchandises A', closingDebit: 11_000_000, closingCredit: 0, movementDebit: 2_500_000, movementCredit: 0 },
  { code: '4011', label: 'Fournisseurs', closingDebit: 0, closingCredit: 12_677_000, movementDebit: 58_842_200, movementCredit: 71_519_200 },
  { code: '4111', label: 'Clients', closingDebit: 16_195_500, closingCredit: 0, movementDebit: 147_924_800, movementCredit: 131_729_300 },
  { code: '4221', label: 'Personnel, rémunérations dues', closingDebit: 0, closingCredit: 0, movementDebit: 39_600_000, movementCredit: 39_600_000 },
  { code: '431', label: 'Sécurité sociale (CNPS)', closingDebit: 0, closingCredit: 0, movementDebit: 4_800_000, movementCredit: 4_800_000 },
  { code: '441', label: 'État, impôt sur les bénéfices (IS / BIC)', closingDebit: 0, closingCredit: 0, movementDebit: 4_500_000, movementCredit: 4_500_000 },
  { code: '4424', label: 'État, impôts et taxes recouvrables sur associés (IRVM 10%)', closingDebit: 0, closingCredit: 0, movementDebit: 1_000_000, movementCredit: 1_000_000 },
  { code: '4431', label: 'T.V.A. facturée sur ventes', closingDebit: 0, closingCredit: 16_198_200, movementDebit: 75_600, movementCredit: 16_273_800 },
  { code: '4432', label: 'T.V.A. facturée sur prestations de services', closingDebit: 0, closingCredit: 6_291_000, movementDebit: 0, movementCredit: 6_291_000 },
  { code: '4452', label: 'T.V.A. récupérable sur achats', closingDebit: 9_205_780, closingCredit: 0, movementDebit: 9_205_780, movementCredit: 0 },
  { code: '4454', label: 'T.V.A. récupérable sur services extérieurs et autres charges', closingDebit: 880_200, closingCredit: 0, movementDebit: 880_200, movementCredit: 0 },
  { code: '4472', label: 'État, impôts sur salaires retenus à la source (ITS)', closingDebit: 0, closingCredit: 0, movementDebit: 1_800_000, movementCredit: 1_800_000 },
  { code: '465', label: 'Associés, dividendes à payer', closingDebit: 0, closingCredit: 0, movementDebit: 9_000_000, movementCredit: 9_000_000 },
  { code: '5211', label: 'Banque principale X', closingDebit: 9_257_000, closingCredit: 0, movementDebit: 110_577_800, movementCredit: 116_320_800 },
  { code: '5521', label: 'Monnaie électronique - Wave Business Pro', closingDebit: 16_079_800, closingCredit: 0, movementDebit: 16_331_200, movementCredit: 1_451_400 },
  { code: '5522', label: 'Monnaie électronique - Orange Money Marchand', closingDebit: 3_354_700, closingCredit: 0, movementDebit: 4_324_700, movementCredit: 1_770_000 },
  { code: '5711', label: 'Caisse siège social (FCFA)', closingDebit: 500_000, closingCredit: 0, movementDebit: 0, movementCredit: 0 },
  { code: '6011', label: 'Achats de marchandises dans la Région', closingDebit: 50_900_000, closingCredit: 0, movementDebit: 50_900_000, movementCredit: 0 },
  { code: '6031', label: 'Variations des stocks de marchandises', closingDebit: 0, closingCredit: 2_500_000, movementDebit: 0, movementCredit: 2_500_000 },
  { code: '6051', label: 'Fournitures non stockables - Eau', closingDebit: 313_220, closingCredit: 0, movementDebit: 313_220, movementCredit: 0 },
  { code: '6052', label: 'Fournitures non stockables - Électricité', closingDebit: 960_000, closingCredit: 0, movementDebit: 960_000, movementCredit: 0 },
  { code: '6055', label: 'Fournitures de bureau non stockables', closingDebit: 200_000, closingCredit: 0, movementDebit: 200_000, movementCredit: 0 },
  { code: '6222', label: 'Locations de bâtiments', closingDebit: 5_400_000, closingCredit: 0, movementDebit: 5_400_000, movementCredit: 0 },
  { code: '6261', label: 'Redevances pour logiciels, hébergements Cloud & SaaS', closingDebit: 2_160_000, closingCredit: 0, movementDebit: 2_160_000, movementCredit: 0 },
  { code: '6281', label: 'Frais de téléphone', closingDebit: 1_500_000, closingCredit: 0, movementDebit: 1_500_000, movementCredit: 0 },
  { code: '6611', label: 'Appointements salaires et commissions', closingDebit: 42_600_000, closingCredit: 0, movementDebit: 42_600_000, movementCredit: 0 },
  { code: '6641', label: 'Charges sociales patronales sur rémunérations (CNPS)', closingDebit: 3_600_000, closingCredit: 0, movementDebit: 3_600_000, movementCredit: 0 },
  { code: '6813', label: 'Dotations aux amortissements', closingDebit: 2_200_000, closingCredit: 0, movementDebit: 2_200_000, movementCredit: 0 },
  { code: '7011', label: 'Ventes de marchandises dans la Région', closingDebit: 0, closingCredit: 89_990_000, movementDebit: 420_000, movementCredit: 90_410_000 },
  { code: '7061', label: 'Services vendus dans la Région', closingDebit: 0, closingCredit: 34_950_000, movementDebit: 0, movementCredit: 34_950_000 },
  { code: '891', label: "Impôts sur les bénéfices de l'exercice (IS / BIC)", closingDebit: 4_500_000, closingCredit: 0, movementDebit: 4_500_000, movementCredit: 0 },
];

export function toNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const cleaned = value.replace(/\s+/g, '').replace(',', '.');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function parseTrialBalancePayload(raw: Readonly<Record<string, unknown>>): RawTrialRow[] {
  const candidates = [
    raw['rows'],
    raw['lines'],
    raw['accounts'],
    raw['items'],
    raw['results'],
    raw['data'],
  ];
  const list = candidates.find((c) => Array.isArray(c)) as unknown[] | undefined;
  if (!list || list.length === 0) return [];

  return list
    .map((entry) => {
      const r = entry as Record<string, unknown>;
      const code = String(
        r['account_code'] ?? r['code'] ?? r['account_number'] ?? r['number'] ?? '',
      ).trim();
      const label = String(
        r['account_name'] ?? r['label'] ?? r['name'] ?? r['title'] ?? '',
      ).trim();
      return {
        code,
        label,
        closingDebit: toNumber(r['closing_debit'] ?? r['ending_debit'] ?? r['solde_debit'] ?? r['balance_debit']),
        closingCredit: toNumber(r['closing_credit'] ?? r['ending_credit'] ?? r['solde_credit'] ?? r['balance_credit']),
        movementDebit: toNumber(r['movement_debit'] ?? r['period_debit'] ?? r['mvt_debit'] ?? r['debit']),
        movementCredit: toNumber(r['movement_credit'] ?? r['period_credit'] ?? r['mvt_credit'] ?? r['credit']),
      };
    })
    .filter((row) => row.code.length > 0);
}

export function matchesPrefix(code: string, prefixes: readonly string[]): boolean {
  return prefixes.some((p) => code.startsWith(p));
}

export interface PnlMetricsFromTrial {
  readonly revenue: number;
  readonly purchases: number;
  readonly externalServices: number;
  readonly dotations: number;
  readonly netIncome: number;
}

export function extractPnlFromTrial(rows: readonly RawTrialRow[]): PnlMetricsFromTrial {
  let revenue = 0;
  let purchases = 0;
  let externalServices = 0;
  let dotations = 0;
  let totalProducts = 0;
  let totalCharges = 0;

  for (const r of rows) {
    const netCredit = r.closingCredit - r.closingDebit;
    const netDebit = r.closingDebit - r.closingCredit;

    if (r.code.startsWith('70')) {
      revenue += netCredit;
    }
    if (r.code.startsWith('601') || r.code.startsWith('602')) {
      purchases += netDebit;
    }
    if (r.code.startsWith('605') || r.code.startsWith('61') || r.code.startsWith('62') || r.code.startsWith('63')) {
      externalServices += netDebit;
    }
    if (r.code.startsWith('68') || r.code.startsWith('69')) {
      dotations += netDebit;
    }

    if (r.code.startsWith('7') || r.code.startsWith('82') || r.code.startsWith('84') || r.code.startsWith('86') || r.code.startsWith('88')) {
      totalProducts += netCredit;
    } else if (r.code.startsWith('6') || r.code.startsWith('81') || r.code.startsWith('83') || r.code.startsWith('85') || r.code.startsWith('87') || r.code.startsWith('89')) {
      totalCharges += netDebit;
    }
  }

  return {
    revenue,
    purchases,
    externalServices,
    dotations,
    netIncome: totalProducts - totalCharges,
  };
}
