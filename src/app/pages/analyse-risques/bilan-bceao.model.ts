export type BilanSide = 'actif' | 'passif';

export interface EnrichedAccountItem {
  readonly code: string;
  readonly label: string;
  readonly brut: number;
  readonly amor: number;
  readonly net: number;
}

export interface EnrichedEcritureItem {
  readonly date: string;
  readonly entry: string;
  readonly account: string;
  readonly label: string;
  readonly debit: number;
  readonly credit: number;
  readonly amount: number;
}

export interface EnrichedBilanSub {
  readonly id: string;
  readonly num: string;
  readonly lb: string;
  readonly brut: number;
  readonly amor: number;
  readonly net: number;
  readonly accounts: readonly EnrichedAccountItem[];
  readonly ecritures: readonly EnrichedEcritureItem[];
}

export interface EnrichedBilanRubric {
  readonly id: string;
  readonly num: string;
  readonly lb: string;
  readonly color: string;
  readonly side: BilanSide;
  readonly subs: readonly EnrichedBilanSub[];
}

export interface EnrichedCrReference {
  readonly ca: number;
  readonly achats: number;
  readonly ext: number;
  readonly ebe: number;
  readonly dot: number;
  readonly cf: number;
  readonly rn: number;
}

export interface EnrichedBilanPayload {
  readonly actif: readonly EnrichedBilanRubric[];
  readonly passif: readonly EnrichedBilanRubric[];
  readonly crReference: EnrichedCrReference;
  readonly companyName?: string;
  readonly fiscalYearName?: string;
}

export interface ComputedPoste extends EnrichedBilanSub {
  readonly side: BilanSide;
  readonly rubricId: string;
  readonly pct: number;
}

export interface ComputedRubric {
  readonly id: string;
  readonly code: string;
  readonly label: string;
  readonly color: string;
  readonly side: BilanSide;
  readonly gross: number;
  readonly amort: number;
  readonly net: number;
  readonly pct: number;
  readonly postes: readonly ComputedPoste[];
}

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

function parseAccounts(raw: unknown): EnrichedAccountItem[] {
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
      const brut = toNumber(r['brut'] ?? r['gross'] ?? r['val'] ?? r['solde'] ?? r['net']);
      const amor = toNumber(r['amor'] ?? r['amort'] ?? r['depreciation']);
      const net = r['net'] !== undefined
        ? toNumber(r['net'])
        : r['val'] !== undefined
          ? toNumber(r['val'])
          : r['solde'] !== undefined
            ? toNumber(r['solde'])
            : brut - amor;
      return { code, label, brut, amor, net };
    })
    .filter((a) => a.code.length > 0 || a.label.length > 0);
}

function parseEcritures(raw: unknown): EnrichedEcritureItem[] {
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
    const amount = r['montant'] !== undefined
      ? toNumber(r['montant'])
      : r['val'] !== undefined
        ? toNumber(r['val'])
        : r['amount'] !== undefined
          ? toNumber(r['amount'])
          : debit > 0
            ? debit
            : credit;
    return { date, entry, account, label, debit, credit, amount };
  });
}

function parseRubricList(rawList: unknown, side: BilanSide): EnrichedBilanRubric[] {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((entry, idx) => {
    const r = asRec(entry);
    const id = String(r['id'] ?? `${side}-${idx}`);
    const num = String(r['num'] ?? r['code'] ?? '');
    const lb = String(r['lb'] ?? r['label'] ?? '');
    const color = String(r['color'] ?? (side === 'actif' ? '#185FA5' : '#3B6D11'));
    const rawSubs = Array.isArray(r['subs']) ? r['subs'] : [];

    const subs: EnrichedBilanSub[] = rawSubs.map((subEntry, sIdx) => {
      const s = asRec(subEntry);
      const subId = String(s['id'] ?? `${id}-sub-${sIdx}`);
      const subNum = String(s['num'] ?? s['code'] ?? '');
      const subLb = String(s['lb'] ?? s['label'] ?? '');

      if (side === 'actif') {
        const brut = toNumber(s['brut']);
        const amor = toNumber(s['amor'] ?? s['amort']);
        const net = s['net'] !== undefined ? toNumber(s['net']) : brut - amor;
        return {
          id: subId,
          num: subNum,
          lb: subLb,
          brut,
          amor,
          net,
          accounts: parseAccounts(s['accounts']),
          ecritures: parseEcritures(s['ecritures']),
        };
      } else {
        const val = toNumber(s['val'] ?? s['net'] ?? s['amount']);
        return {
          id: subId,
          num: subNum,
          lb: subLb,
          brut: val,
          amor: 0,
          net: val,
          accounts: parseAccounts(s['accounts']),
          ecritures: parseEcritures(s['ecritures']),
        };
      }
    });

    return { id, num, lb, color, side, subs };
  });
}

/**
 * Parse la réponse de GET /api/reports/enriched-analysis/.
 * Retourne null si la clé `bilan` est absente ou vide de rubriques.
 */
export function parseEnrichedAnalysisPayload(
  raw: Readonly<Record<string, unknown>> | null | undefined,
): EnrichedBilanPayload | null {
  if (!raw) return null;
  const bilan = asRec(raw['bilan']);
  const actif = parseRubricList(bilan['actif'], 'actif');
  const passif = parseRubricList(bilan['passif'], 'passif');
  if (actif.length === 0 && passif.length === 0) return null;

  const crRef = asRec(bilan['cr_reference']);
  const company = asRec(raw['company']);
  const fy = asRec(raw['fiscal_year']);

  return {
    actif,
    passif,
    crReference: {
      ca: toNumber(crRef['ca']),
      achats: toNumber(crRef['achats']),
      ext: toNumber(crRef['ext']),
      ebe: toNumber(crRef['ebe']),
      dot: toNumber(crRef['dot']),
      cf: toNumber(crRef['cf']),
      rn: toNumber(crRef['rn']),
    },
    companyName: typeof company['name'] === 'string' ? company['name'] : undefined,
    fiscalYearName: typeof fy['name'] === 'string' ? fy['name'] : undefined,
  };
}

/**
 * Structure de repli utilisée uniquement si l'API `/api/reports/enriched-analysis/`
 * est injoignable.
 */
export const FALLBACK_ENRICHED_BILAN: EnrichedBilanPayload = {
  actif: [
    {
      id: 'ai-incorp',
      num: '20–21',
      lb: 'Immobilisations incorporelles',
      color: '#185FA5',
      side: 'actif',
      subs: [
        { id: 'a201', num: '201', lb: 'Frais de développement & immobilisations incorp.', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a212', num: '212', lb: 'Logiciels, brevets et licences informatiques', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'ai-corp',
      num: '22–24',
      lb: 'Immobilisations corporelles',
      color: '#378ADD',
      side: 'actif',
      subs: [
        { id: 'a221', num: '22–23', lb: 'Terrains, bâtiments et installations', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a224', num: '241', lb: 'Matériels et outillages industriels', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a225', num: '245', lb: 'Matériels de transport', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a226', num: '244', lb: 'Mobilier, matériel de bureau et informatique', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'ai-fin',
      num: '25–27',
      lb: 'Immobilisations financières',
      color: '#534AB7',
      side: 'actif',
      subs: [
        { id: 'a272', num: '25–27', lb: 'Titres, prêts, dépôts et cautionnements versés', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'ac-stock',
      num: '31–39',
      lb: 'Stocks et en-cours',
      color: '#BA7517',
      side: 'actif',
      subs: [
        { id: 'a311', num: '311', lb: 'Marchandises en stock', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a321', num: '32–38', lb: 'Matières premières, fournitures et produits finis', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'ac-crean',
      num: '40–49',
      lb: 'Créances et emplois assimilés',
      color: '#D85A30',
      side: 'actif',
      subs: [
        { id: 'a411', num: '411', lb: 'Clients et comptes rattachés', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a421', num: '409/42', lb: 'Fournisseurs débiteurs & avances au personnel', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a431', num: '445/449', lb: 'État, TVA récupérable, crédits de TVA & acomptes', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'tre-act',
      num: '51–57',
      lb: 'Trésorerie-actif',
      color: '#3B6D11',
      side: 'actif',
      subs: [
        { id: 'a521', num: '521', lb: 'Banques locales — comptes courants', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a552', num: '552', lb: 'Instruments de monnaie électronique (Wave & Orange Money)', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'a571', num: '571', lb: 'Caisse siège et succursales', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
  ],
  passif: [
    {
      id: 'fp-cap',
      num: '10–13',
      lb: 'Capitaux propres',
      color: '#3B6D11',
      side: 'passif',
      subs: [
        { id: 'p101', num: '101', lb: 'Capital social', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p111', num: '111', lb: 'Réserves légales et statutaires', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p118', num: '118', lb: 'Autres réserves', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p120', num: '121', lb: 'Report à nouveau', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p131', num: '131', lb: "Résultat net de l'exercice", brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'fp-prov',
      num: '14–15',
      lb: 'Provisions pour risques et charges',
      color: '#639922',
      side: 'passif',
      subs: [
        { id: 'p141', num: '14–15', lb: 'Subventions d’investissement & provisions réglementées', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'det-fin',
      num: '16–17',
      lb: 'Dettes financières et ressources assimilées',
      color: '#BA7517',
      side: 'passif',
      subs: [
        { id: 'p162', num: '16–18', lb: 'Emprunts et dettes financières diverses', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'det-court',
      num: '40–49',
      lb: 'Dettes circulantes',
      color: '#D85A30',
      side: 'passif',
      subs: [
        { id: 'p401', num: '401', lb: 'Fournisseurs et comptes rattachés', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p421', num: '422', lb: 'Personnel — rémunérations dues', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p431', num: '431', lb: 'Sécurité sociale (CNPS / CNSS) et organismes sociaux', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p441', num: '441–447', lb: 'État — IS, TVA à décaisser et retenues à la source', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p461', num: '465', lb: 'Associés — dividendes à payer & comptes courants', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
        { id: 'p481', num: '419/47', lb: 'Clients créditeurs, avances reçues et autres dettes', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
    {
      id: 'tre-pass',
      num: '56',
      lb: 'Trésorerie-passif',
      color: '#E24B4A',
      side: 'passif',
      subs: [
        { id: 'p561', num: '561', lb: 'Crédits de trésorerie et découverts bancaires', brut: 0, amor: 0, net: 0, accounts: [], ecritures: [] },
      ],
    },
  ],
  crReference: { ca: 0, achats: 0, ext: 0, ebe: 0, dot: 0, cf: 0, rn: 0 },
};
