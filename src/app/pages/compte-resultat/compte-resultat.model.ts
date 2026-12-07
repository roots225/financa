export type CrSide = 'charges' | 'produits';

export interface CrMonthMeta {
  readonly index: number;
  readonly short: string;
  readonly upper: string;
  readonly full: string;
}

export const CR_MONTHS: readonly CrMonthMeta[] = [
  { index: 0, short: 'Jan', upper: 'JAN', full: 'Janvier' },
  { index: 1, short: 'Fév', upper: 'FÉV', full: 'Février' },
  { index: 2, short: 'Mar', upper: 'MAR', full: 'Mars' },
  { index: 3, short: 'Avr', upper: 'AVR', full: 'Avril' },
  { index: 4, short: 'Mai', upper: 'MAI', full: 'Mai' },
  { index: 5, short: 'Juin', upper: 'JUIN', full: 'Juin' },
  { index: 6, short: 'Juil', upper: 'JUIL', full: 'Juillet' },
  { index: 7, short: 'Août', upper: 'AOÛT', full: 'Août' },
  { index: 8, short: 'Sep', upper: 'SEP', full: 'Septembre' },
  { index: 9, short: 'Oct', upper: 'OCT', full: 'Octobre' },
  { index: 10, short: 'Nov', upper: 'NOV', full: 'Novembre' },
  { index: 11, short: 'Déc', upper: 'DÉC', full: 'Décembre' },
];

export interface CrAccountItem {
  readonly code: string;
  readonly label: string;
  readonly months: readonly number[];
  readonly total: number;
}

export interface CrEcritureItem {
  readonly date: string;
  readonly entry: string;
  readonly account: string;
  readonly label: string;
  readonly monthIndex: number;
  readonly debit: number;
  readonly credit: number;
  readonly amount: number;
}

export interface CrSubAccount {
  readonly id: string;
  readonly num: string;
  readonly lb: string;
  readonly color: string;
  readonly months: readonly number[]; // length 12
  readonly accounts: readonly CrAccountItem[];
  readonly ecritures: readonly CrEcritureItem[];
}

export interface CrRubric {
  readonly id: string;
  readonly num: string;
  readonly lb: string;
  readonly side: CrSide;
  readonly color: string;
  readonly subs: readonly CrSubAccount[];
}

export interface EnrichedCrPayload {
  readonly charges: readonly CrRubric[];
  readonly produits: readonly CrRubric[];
  readonly taxRate: number;
  readonly companyName?: string;
  readonly fiscalYearName?: string;
}

export interface ComputedCrSub extends CrSubAccount {
  readonly side: CrSide;
  readonly rubricId: string;
  readonly annual: number;
  readonly pct: number | null;
}

export interface ComputedCrRubric {
  readonly id: string;
  readonly num: string;
  readonly lb: string;
  readonly side: CrSide;
  readonly color: string;
  readonly months: readonly number[];
  readonly annual: number;
  readonly pct: number | null;
  readonly subs: readonly ComputedCrSub[];
}

export const SUB_STACK_COLORS: readonly string[] = [
  '#0864c0',
  '#0aa2e6',
  '#12d8a5',
  '#f59e0b',
  '#6366f1',
  '#ec4899',
  '#14b8a6',
  '#8b5cf6',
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

function asRec(val: unknown): Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

export function zeroMonths(): number[] {
  return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
}

function parseMonthsArray(raw: unknown): number[] {
  if (Array.isArray(raw)) {
    const res = zeroMonths();
    for (let i = 0; i < 12 && i < raw.length; i++) {
      res[i] = toNumber(raw[i]);
    }
    return res;
  }
  return zeroMonths();
}

function parseMonthIndexFromDate(dateStr: string): number {
  if (!dateStr) return -1;
  const isoMatch = dateStr.match(/^\d{4}-(\d{2})-/);
  if (isoMatch) {
    const m = Number(isoMatch[1]) - 1;
    return m >= 0 && m < 12 ? m : -1;
  }
  const frMatch = dateStr.match(/^\d{2}\/(\d{2})\/\d{2,4}$/);
  if (frMatch) {
    const m = Number(frMatch[1]) - 1;
    return m >= 0 && m < 12 ? m : -1;
  }
  return -1;
}

function parseCrAccounts(raw: unknown): CrAccountItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const r = asRec(item);
      const code = String(
        r['num'] ?? r['code'] ?? r['account_code'] ?? r['number'] ?? '',
      ).trim();
      const label = String(
        r['lb'] ?? r['label'] ?? r['name'] ?? r['account_name'] ?? '',
      ).trim();
      const months = parseMonthsArray(r['vals'] ?? r['months'] ?? r['m'] ?? r['monthly']);
      const sumMonths = months.reduce((a, b) => a + b, 0);
      const total =
        r['total'] !== undefined
          ? toNumber(r['total'])
          : r['ann'] !== undefined
            ? toNumber(r['ann'])
            : r['val'] !== undefined
              ? toNumber(r['val'])
              : sumMonths;
      return { code, label, months, total };
    })
    .filter((a) => a.code.length > 0 || a.label.length > 0);
}

function parseCrEcritures(raw: unknown): CrEcritureItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const r = asRec(item);
    const date = String(r['date'] ?? r['entry_date'] ?? r['dt'] ?? '').trim();
    const entry = String(
      r['piece'] ?? r['entry'] ?? r['entry_number'] ?? r['ref'] ?? r['num'] ?? '',
    ).trim();
    const account = String(
      r['compte'] ?? r['account'] ?? r['account_code'] ?? r['cpt'] ?? '',
    ).trim();
    const label = String(
      r['libelle'] ?? r['lb'] ?? r['label'] ?? r['memo'] ?? r['desc'] ?? '',
    ).trim();
    const debit = toNumber(r['debit'] ?? r['d']);
    const credit = toNumber(r['credit'] ?? r['c']);
    const amount =
      r['montant'] !== undefined
        ? toNumber(r['montant'])
        : r['val'] !== undefined
          ? toNumber(r['val'])
          : r['amount'] !== undefined
            ? toNumber(r['amount'])
            : debit > 0
              ? debit
              : credit;
    const explicitMonth =
      r['month'] !== undefined
        ? toNumber(r['month']) - 1
        : r['mois'] !== undefined
          ? toNumber(r['mois']) - 1
          : -1;
    const monthIndex =
      explicitMonth >= 0 && explicitMonth < 12 ? explicitMonth : parseMonthIndexFromDate(date);
    return { date, entry, account, label, monthIndex, debit, credit, amount };
  });
}

function parseCrRubricList(rawList: unknown, side: CrSide): CrRubric[] {
  if (!Array.isArray(rawList)) return [];
  const defaultColor = side === 'charges' ? '#185FA5' : '#15803D';

  return rawList.map((entry, idx) => {
    const r = asRec(entry);
    const id = String(r['id'] ?? `${side}-${idx}`);
    const num = String(r['num'] ?? r['code'] ?? '');
    const lb = String(r['lb'] ?? r['label'] ?? '');
    const color = String(r['color'] ?? defaultColor);
    const rawSubs = Array.isArray(r['subs']) ? r['subs'] : [];

    const subs: CrSubAccount[] = rawSubs.map((subEntry, sIdx) => {
      const s = asRec(subEntry);
      const subId = String(s['id'] ?? `${id}-sub-${sIdx}`);
      const subNum = String(s['num'] ?? s['code'] ?? '');
      const subLb = String(s['lb'] ?? s['label'] ?? '');
      const subColor = String(s['color'] ?? SUB_STACK_COLORS[sIdx % SUB_STACK_COLORS.length]);
      const months = parseMonthsArray(
        s['vals'] ?? s['m'] ?? s['months'] ?? s['monthly'] ?? s['data'],
      );
      return {
        id: subId,
        num: subNum,
        lb: subLb,
        color: subColor,
        months,
        accounts: parseCrAccounts(s['accounts']),
        ecritures: parseCrEcritures(s['ecritures']),
      };
    });

    // If a rubric has no subs from API, synthesize a single sub from its own monthly values
    if (subs.length === 0) {
      const months = parseMonthsArray(
        r['vals'] ?? r['m'] ?? r['months'] ?? r['monthly'] ?? r['data'],
      );
      subs.push({
        id: `${id}-main`,
        num,
        lb,
        color: SUB_STACK_COLORS[0],
        months,
        accounts: parseCrAccounts(r['accounts']),
        ecritures: parseCrEcritures(r['ecritures']),
      });
    }

    return { id, num, lb, side, color, subs };
  });
}

/**
 * Parse la section Compte de Résultat de GET /api/reports/enriched-analysis/.
 * Retourne null si la clé `cr` / `compte_resultat` est absente ou vide.
 */
export function parseEnrichedCrPayload(
  raw: Readonly<Record<string, unknown>> | null | undefined,
): EnrichedCrPayload | null {
  if (!raw) return null;

  const cr = asRec(
    raw['cr'] ?? raw['compte_resultat'] ?? raw['income_statement'] ?? raw['pnl'],
  );
  const charges = parseCrRubricList(cr['charges'] ?? cr['classe6'] ?? cr['c6'], 'charges');
  const produits = parseCrRubricList(cr['produits'] ?? cr['classe7'] ?? cr['c7'], 'produits');

  if (charges.length === 0 && produits.length === 0) return null;

  const rawRate = cr['tax_rate'] ?? cr['taux_is'] ?? cr['is_rate'];
  let taxRate = 0.25;
  if (rawRate !== undefined) {
    const n = toNumber(rawRate);
    if (n > 1) {
      taxRate = n / 100;
    } else if (n > 0) {
      taxRate = n;
    }
  }

  const company = asRec(raw['company']);
  const fy = asRec(raw['fiscal_year']);

  return {
    charges,
    produits,
    taxRate,
    companyName: typeof company['name'] === 'string' ? company['name'] : undefined,
    fiscalYearName: typeof fy['name'] === 'string' ? fy['name'] : undefined,
  };
}

/**
 * Structure SYSCOHADA Révisé de repli utilisée lorsque l'API
 * `/api/reports/enriched-analysis/` ne renvoie pas encore de section `cr`
 * ou que l'exercice n'a pas encore d'écritures.
 */
export const FALLBACK_ENRICHED_CR: EnrichedCrPayload = {
  taxRate: 0.25,
  charges: [
    {
      id: 'c60',
      num: '60',
      lb: 'Achats et var. stocks',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c601', num: '601', lb: 'Achats de marchandises', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c602', num: '602', lb: 'Achats de matières premières & fournitures', color: SUB_STACK_COLORS[1], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c603', num: '603', lb: 'Variations des stocks de biens achetés', color: SUB_STACK_COLORS[2], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c604', num: '604–608', lb: 'Autres achats et frais accessoires', color: SUB_STACK_COLORS[3], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c61',
      num: '61',
      lb: 'Transports',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c611', num: '611–612', lb: 'Transports sur achats et ventes', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c614', num: '614–618', lb: 'Transports de personnel et déplacements', color: SUB_STACK_COLORS[1], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c62',
      num: '62–63',
      lb: 'Services extérieurs',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c622', num: '622', lb: 'Locations et charges locatives', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c624', num: '624', lb: 'Entretien, réparations et maintenance', color: SUB_STACK_COLORS[1], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c625', num: '625', lb: "Primes d'assurance", color: SUB_STACK_COLORS[2], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c627', num: '627–628', lb: 'Publicité, télécommunications & hébergement', color: SUB_STACK_COLORS[3], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c631', num: '631–632', lb: 'Frais bancaires & rémunérations d’intermédiaires', color: SUB_STACK_COLORS[4], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c64',
      num: '64',
      lb: 'Impôts et taxes',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c641', num: '641', lb: 'Impôts et taxes directs (Patente, FDFP, etc.)', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c646', num: '646', lb: "Droits d'enregistrement et de timbre", color: SUB_STACK_COLORS[1], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c65',
      num: '65',
      lb: 'Autres charges',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c651', num: '651–658', lb: 'Pertes sur créances et charges diverses', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c66',
      num: '66',
      lb: 'Charges de personnel',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c661', num: '661', lb: 'Rémunérations directes au personnel', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c664', num: '664', lb: 'Charges sociales patronales (CNPS / CNSS)', color: SUB_STACK_COLORS[1], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c668', num: '668', lb: 'Autres charges sociales', color: SUB_STACK_COLORS[2], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c67',
      num: '67',
      lb: 'Frais financiers',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c671', num: '671', lb: 'Intérêts des emprunts et dettes', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'c674', num: '674–676', lb: 'Autres frais financiers et pertes de change', color: SUB_STACK_COLORS[1], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c68',
      num: '68',
      lb: 'Dotations aux amortissements',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c681', num: '681', lb: "Dotations aux amortissements d'exploitation", color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'c69',
      num: '69',
      lb: 'Dotations aux provisions et dépréciations',
      side: 'charges',
      color: '#185FA5',
      subs: [
        { id: 'c691', num: '691–697', lb: "Dotations aux provisions d'exploitation et financières", color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
  ],
  produits: [
    {
      id: 'p70',
      num: '70',
      lb: "Ventes (Chiffre d'affaires)",
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p701', num: '701', lb: 'Ventes de marchandises (Matériel)', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'p702', num: '702', lb: 'Ventes de produits finis', color: SUB_STACK_COLORS[1], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'p705', num: '705', lb: 'Travaux facturés', color: SUB_STACK_COLORS[2], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'p706', num: '706', lb: 'Services vendus (Prestations Web & Cloud)', color: SUB_STACK_COLORS[3], months: zeroMonths(), accounts: [], ecritures: [] },
        { id: 'p707', num: '707', lb: 'Produits accessoires', color: SUB_STACK_COLORS[4], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'p71',
      num: '71',
      lb: "Subventions d'exploitation",
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p711', num: '711–718', lb: "Subventions d'exploitation reçues", color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'p72',
      num: '72',
      lb: 'Production immobilisée',
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p721', num: '721–722', lb: 'Production immobilisée incorporelle et corporelle', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'p73',
      num: '73',
      lb: 'Variations des stocks de biens produits',
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p734', num: '734–736', lb: 'Variations des stocks de produits en cours et finis', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'p75',
      num: '75',
      lb: 'Autres produits',
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p754', num: '754–758', lb: 'Autres produits de gestion courante', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'p77',
      num: '77',
      lb: 'Revenus financiers et assimilés',
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p771', num: '771–776', lb: 'Intérêts de placements et gains de change', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'p78',
      num: '78',
      lb: 'Transferts de charges',
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p781', num: '781–787', lb: "Transferts de charges d'exploitation et financières", color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'p79',
      num: '79',
      lb: 'Reprises de provisions et dépréciations',
      side: 'produits',
      color: '#15803D',
      subs: [
        { id: 'p791', num: '791–798', lb: 'Reprises de provisions, amortissements et dépréciations', color: SUB_STACK_COLORS[0], months: zeroMonths(), accounts: [], ecritures: [] },
      ],
    },
  ],
};
