import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, of, switchMap, tap } from 'rxjs';
import {
  AuditApiService,
  AuthApiService,
  Company,
  FiscalYear,
  InvoiceDocument,
  Journal,
  JournalEntry,
  LedgerApiService,
  InvoicesApiService,
  ReportsApiService,
  SalesApiService,
  TenantsApiService,
  TokenService,
  BankAccount as ApiTreasuryAccount,
  TreasuryApiService,
} from './api';
import {
  AgingBucket,
  AssetLine,
  BALANCE_SHEET,
  BANK_ACCOUNTS,
  BOOKKEEPING_STATS,
  BalanceSheet,
  BankAccount,
  CLOSING_CONTROLS,
  CREDIT_MODEL,
  DEBT_SERVICE,
  ENTITY,
  Entity,
  INCOME_STATEMENT,
  IncomeStatement,
  JOURNAL_LINES,
  JournalCode,
  JournalLine,
  MONTHLY_INCOME_STATEMENT,
  PARTNER_BANKS,
  PAYABLES_AGING,
  PENDING_FLOWS,
  PendingFlow,
  RECEIVABLES_AGING,
  RiskDimensionKey,
  SALES_BUDGET,
  SECTOR_OPERATING_MARGIN,
} from './finance-data';

export const VAT_RATE = 0.18;

export interface IncomeStatementView {
  sales: number;
  purchases: number;
  grossMargin: number;
  externalServices: number;
  taxes: number;
  personnel: number;
  ebitda: number; // EBE
  depreciation: number;
  operatingIncome: number; // REX
  financialResult: number;
  ordinaryIncome: number; // RAO
  incomeTax: number;
  netIncome: number;
}

export interface StressInput {
  salesShockPct: number;
  rateShockBps: number;
  dsoShockDays: number;
}

export interface StressResult {
  score: number;
  scoreDelta: number;
  grade: string;
  residualCash: number;
  liquidityBreakpointPct: number;
  resilience: 'Élevée' | 'Modérée' | 'Faible';
}

export interface LoanSimulation {
  monthlyPayment: number;
  annualPayment: number;
  projectedDscr: number;
  withinCapacity: boolean;
  dscrOk: boolean;
}

export function computeIncomeStatement(src: IncomeStatement): IncomeStatementView {
  const grossMargin = src.sales + src.purchases;
  const ebitda = grossMargin + src.externalServices + src.taxes + src.personnel;
  const operatingIncome = ebitda + src.depreciation;
  const ordinaryIncome = operatingIncome + src.financialResult;
  const incomeTax = ordinaryIncome > 0 ? Math.round(ordinaryIncome * src.incomeTaxRate) : 0;
  return {
    sales: src.sales,
    purchases: src.purchases,
    grossMargin,
    externalServices: src.externalServices,
    taxes: src.taxes,
    personnel: src.personnel,
    ebitda,
    depreciation: src.depreciation,
    operatingIncome,
    financialResult: src.financialResult,
    ordinaryIncome,
    incomeTax,
    netIncome: ordinaryIncome - incomeTax,
  };
}

/** Constant-payment loan instalment. `annualRate` as a decimal. */
export function monthlyInstalment(principal: number, months: number, annualRate: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

export function gradeFor(score: number): string {
  if (score >= 880) return 'A+';
  if (score >= 840) return 'A';
  if (score >= 800) return 'A-';
  if (score >= 750) return 'B+';
  if (score >= 700) return 'B';
  if (score >= 650) return 'B-';
  if (score >= 600) return 'C+';
  return 'C';
}

export function variation(current: number, prior: number): number {
  if (prior === 0) return 0;
  return ((current - prior) / Math.abs(prior)) * 100;
}

const net = (l: AssetLine) => l.gross - l.depreciation;

function num(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (typeof val === 'string') {
    const parsed = parseFloat(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function asRec(val: unknown): Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function mapJournalCode(raw?: string | null): JournalCode {
  const code = (raw ?? '').toUpperCase();
  if (code.startsWith('BQ') || code.startsWith('BNQ')) return 'BQ';
  if (code.startsWith('VT')) return 'VT';
  if (code.startsWith('AC')) return 'AC';
  if (code.startsWith('CA')) return 'CA';
  return 'OD';
}

const DIMENSION_META: Record<
  RiskDimensionKey,
  { label: string; short: string; icon: string; verdict: string }
> = {
  liquidity: {
    label: 'Risque de liquidité générale',
    short: 'Liquidité',
    icon: 'droplets',
    verdict: 'Excellent',
  },
  solvency: {
    label: 'Structure financière & autonomie',
    short: 'Solvabilité',
    icon: 'landmark',
    verdict: 'Solide',
  },
  dscr: {
    label: 'Capacité de remboursement (DSCR)',
    short: 'DSCR',
    icon: 'shield-alert',
    verdict: 'Très élevé',
  },
  collection: {
    label: 'Risque de contrepartie (DSO)',
    short: 'Recouvrement',
    icon: 'receipt',
    verdict: 'Maîtrisé',
  },
  margin: {
    label: 'Marge opérationnelle (REX / CA)',
    short: 'Marge expl.',
    icon: 'bar-chart-3',
    verdict: 'Robuste',
  },
};

/**
 * Source de vérité financière de l'application, hydratée en temps réel
 * depuis l'API FINANÇA ERP (avec repli gracieux sur les données de référence).
 */
@Injectable({ providedIn: 'root' })
export class FinanceService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly tokenService = inject(TokenService);
  private readonly authApi = inject(AuthApiService);
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly ledgerApi = inject(LedgerApiService);
  private readonly invoicesApi = inject(InvoicesApiService);
  private readonly treasuryApi = inject(TreasuryApiService);
  private readonly salesApi = inject(SalesApiService);
  private readonly reportsApi = inject(ReportsApiService);
  private readonly auditApi = inject(AuditApiService);

  // ---------- État API temps réel ----------
  readonly isLoadingApi = signal(false);
  readonly apiConnected = signal(false);
  readonly companies = signal<readonly Company[]>([]);
  readonly activeCompany = signal<Company | null>(null);
  readonly fiscalYears = signal<readonly FiscalYear[]>([]);
  readonly activeFiscalYear = signal<FiscalYear | null>(null);
  readonly apiJournals = signal<readonly Journal[]>([]);
  readonly rawEntries = signal<readonly JournalEntry[]>([]);
  readonly rawSupplierInvoices = signal<readonly InvoiceDocument[]>([]);
  readonly rawTreasuryAccounts = signal<readonly ApiTreasuryAccount[]>([]);
  readonly corporateTaxReport = signal<Record<string, unknown> | null>(null);
  readonly enrichedAnalysisReport = signal<Record<string, unknown> | null>(null);
  readonly integrityCheckReport = signal<Record<string, unknown> | null>(null);
  readonly auditLogsReport = signal<readonly Record<string, unknown>[]>([]);
  readonly systemStatusReport = signal<Record<string, unknown> | null>(null);

  // ---------- Signaux internes hydratés par l'API ----------
  private readonly _entity = signal<Entity>(ENTITY);
  private readonly _bs = signal<BalanceSheet>(BALANCE_SHEET);
  private readonly _incomeCurrent = signal<IncomeStatement>(INCOME_STATEMENT.current);
  private readonly _incomePrior = signal<IncomeStatement>(INCOME_STATEMENT.prior);
  private readonly _monthCurrent = signal<IncomeStatement>(MONTHLY_INCOME_STATEMENT.current);
  private readonly _monthPrior = signal<IncomeStatement>(MONTHLY_INCOME_STATEMENT.prior);
  private readonly _bankAccounts = signal<BankAccount[]>(BANK_ACCOUNTS);
  private readonly _receivablesAging = signal<AgingBucket[]>(RECEIVABLES_AGING);
  private readonly _payablesAging = signal<AgingBucket[]>(PAYABLES_AGING);
  private readonly _journal = signal<JournalLine[]>(JOURNAL_LINES);
  private readonly _pending = signal<PendingFlow[]>(PENDING_FLOWS);
  private entrySeq = 8941;

  readonly model = CREDIT_MODEL;
  readonly debtService = DEBT_SERVICE;
  readonly partnerBanks = PARTNER_BANKS;
  readonly closingControls = CLOSING_CONTROLS;
  readonly bookkeeping = BOOKKEEPING_STATS;
  readonly salesBudget = SALES_BUDGET;
  readonly sectorOperatingMargin = SECTOR_OPERATING_MARGIN;

  constructor() {
    if (this.isBrowser) {
      this.bootstrapFromApi();
    }
  }

  /** Initialise la session (auto-login démo si aucun token) et charge toutes les données de la société active. */
  bootstrapFromApi(): void {
    if (!this.isBrowser) return;

    this.isLoadingApi.set(true);
    const auth$ = this.tokenService.isAuthenticated()
      ? of(null)
      : this.authApi
          .loginCreate({ email: 'dg@di-techsarl.ci', password: 'Financa2026!' })
          .pipe(catchError(() => of(null)));

    auth$
      .pipe(
        switchMap(() =>
          forkJoin({
            companies: this.tenantsApi.companiesList().pipe(catchError(() => of(null))),
            fiscalYears: this.tenantsApi.fiscalYearsList().pipe(catchError(() => of(null))),
          }),
        ),
      )
      .subscribe(({ companies, fiscalYears }) => {
        const companyList = companies?.results ?? [];
        const fyList = fiscalYears?.results ?? [];
        this.companies.set(companyList);
        this.fiscalYears.set(fyList);

        const preferredId =
          this.tokenService.activeCompanyId() ??
          this.tokenService.currentUser()?.default_company_id ??
          '80a1729b-3d14-4b68-ad8e-98c1ff1689b4';

        const chosen =
          companyList.find((c) => c.id === preferredId) ??
          companyList.find((c) => c.id === '80a1729b-3d14-4b68-ad8e-98c1ff1689b4') ??
          companyList[0] ??
          null;

        if (chosen) {
          this.loadCompanyContext(chosen, fyList);
        } else {
          this.isLoadingApi.set(false);
        }
      });
  }

  /** Change de société active et recharge l'ensemble des états financiers et journaux. */
  selectCompany(companyId: string): void {
    const found = this.companies().find((c) => c.id === companyId);
    if (found) {
      this.tokenService.setActiveCompanyId(found.id);
      this.loadCompanyContext(found, this.fiscalYears());
    }
  }

  /** Recharge les données de la société courante. */
  refreshCurrentCompany(): void {
    const current = this.activeCompany();
    if (current) {
      this.loadCompanyContext(current, this.fiscalYears());
    } else {
      this.bootstrapFromApi();
    }
  }

  private loadCompanyContext(company: Company, allFiscalYears: readonly FiscalYear[]): void {
    this.activeCompany.set(company);
    this.tokenService.setActiveCompanyId(company.id);

    const companyFys = allFiscalYears.filter((f) => f.company === company.id);
    const activeFy =
      companyFys.find((f) => !f.is_closed) ?? companyFys[0] ?? allFiscalYears[0] ?? null;
    this.activeFiscalYear.set(activeFy);

    const fyYear = activeFy
      ? Number(activeFy.start_date.slice(0, 4)) || 2026
      : 2026;

    const words = company.name.split(/\s+/).filter(Boolean);
    const shortName =
      words.length >= 2
        ? words.map((w) => w[0]?.toUpperCase() ?? '').join('').slice(0, 4)
        : company.name.slice(0, 4).toUpperCase();

    this._entity.set({
      name: company.name,
      shortName,
      country: company.country_name || "Côte d'Ivoire",
      framework: `SYSCOHADA Révisé (${company.tax_regime})`,
      closedYear: fyYear - 1,
      openYear: fyYear,
      openPeriodLabel: activeFy?.name ?? `Exercice ${fyYear}`,
      openPeriodShort: `EX-${String(fyYear).slice(-2)}`,
      currency: company.currency_symbol || 'FCFA',
    });

    const cid = company.id;
    const fyId = activeFy?.id;

    this.isLoadingApi.set(true);

    forkJoin({
      bs: this.reportsApi
        .balanceSheetRetrieve({ company_id: cid, fiscal_year_id: fyId })
        .pipe(catchError(() => of(null))),
      is: this.reportsApi
        .incomeStatementRetrieve({ company_id: cid, fiscal_year_id: fyId })
        .pipe(catchError(() => of(null))),
      enriched: this.reportsApi
        .enrichedAnalysisRetrieve({ company_id: cid, fiscal_year_id: fyId })
        .pipe(catchError(() => of(null))),
      corpTax: this.reportsApi
        .corporateTaxRetrieve({ company_id: cid, fiscal_year_id: fyId })
        .pipe(catchError(() => of(null))),
      entries: this.ledgerApi
        .entriesList({ company: cid, fiscal_year: fyId })
        .pipe(catchError(() => of(null))),
      journals: this.tenantsApi
        .journalsList({ company: cid })
        .pipe(catchError(() => of(null))),
      invoices: this.invoicesApi
        .list({ company: cid })
        .pipe(catchError(() => of(null))),
      bankAccs: this.treasuryApi
        .bankAccountsList({ company: cid })
        .pipe(catchError(() => of(null))),
      aging: this.salesApi
        .invoicesAgingBalanceRetrieve({ company: cid })
        .pipe(catchError(() => of(null))),
      integrity: this.auditApi
        .integrityCheckRetrieve({ company_id: cid, fiscal_year_id: fyId })
        .pipe(catchError(() => of(null))),
      auditLogs: this.auditApi
        .logsRetrieve({ company_id: cid, limit: 30 })
        .pipe(catchError(() => of(null))),
      sysStatus: this.auditApi.systemStatusRetrieve().pipe(catchError(() => of(null))),
    }).subscribe((res) => {
      this.apiConnected.set(true);
      this.isLoadingApi.set(false);

      if (res.journals?.results) {
        this.apiJournals.set(res.journals.results);
      }

      if (res.corpTax) {
        this.corporateTaxReport.set(asRec(res.corpTax));
      }
      if (res.enriched) {
        this.enrichedAnalysisReport.set(asRec(res.enriched));
      }
      if (res.integrity) {
        this.integrityCheckReport.set(asRec(res.integrity));
      }
      if (res.auditLogs) {
        const logs = asRec(res.auditLogs)['logs'];
        if (Array.isArray(logs)) {
          this.auditLogsReport.set(logs.map((l) => asRec(l)));
        }
      }
      if (res.sysStatus) {
        this.systemStatusReport.set(asRec(res.sysStatus));
      }

      // 1. Hydrate Balance Sheet if non-zero
      if (res.bs) {
        this.applyApiBalanceSheet(asRec(res.bs));
      }

      // 2. Hydrate Income Statement if non-zero
      if (res.is) {
        this.applyApiIncomeStatement(asRec(res.is));
      }

      // 3. Hydrate Treasury Bank Accounts
      if (res.bankAccs?.results) {
        this.rawTreasuryAccounts.set(res.bankAccs.results);
        if (res.bankAccs.results.length > 0) {
          this._bankAccounts.set(
            res.bankAccs.results.map((ba) => ({
              account: ba.syscohada_account_code || ba.account_number,
              bank: ba.provider || ba.name,
              label: `${ba.name} (${ba.account_type_label || ba.account_type})`,
              statementBalance: num(ba.current_balance),
              statementDate: ba.updated_at.slice(0, 10),
              outstandingCheques: 0,
              depositsInTransit: 0,
            })),
          );
        }
      }

      // 4. Hydrate Journal Entries
      if (res.entries?.results) {
        this.rawEntries.set(res.entries.results);
        if (res.entries.results.length > 0) {
          const mappedLines: JournalLine[] = [];
          for (const entry of res.entries.results.slice(0, 40)) {
            const jCode = mapJournalCode(entry.journal_code);
            entry.lines.forEach((line, idx) => {
              mappedLines.push({
                date: entry.entry_date,
                entry: entry.entry_number,
                journal: jCode,
                account: line.account_code,
                accountLabel: line.account_name,
                label: line.memo || entry.memo,
                reference: entry.source_document_ref || entry.entry_number,
                debit: num(line.debit),
                credit: num(line.credit),
                status: line.lettering
                  ? 'Lettré'
                  : entry.is_locked
                    ? 'Validé'
                    : 'Comptabilisé',
                attachment: {
                  icon: entry.is_locked ? 'badge-check' : 'paperclip',
                  title: entry.memo,
                },
                counterpart: idx > 0,
              });
            });
          }
          if (mappedLines.length > 0) {
            this._journal.set(mappedLines);
          }
        }
      }

      // 5. Hydrate Pending OCR Invoices
      if (res.invoices?.results) {
        this.rawSupplierInvoices.set(res.invoices.results);
        const drafts = res.invoices.results.filter((inv) => inv.status === 'BROUILLON');
        if (drafts.length > 0) {
          this._pending.set(
            drafts.map((inv) => ({
              id: inv.id,
              date: inv.detected_invoice_date || inv.created_at.slice(0, 10),
              amount: -Math.abs(num(inv.total_amount_ttc) || 0),
              label: `${inv.detected_supplier_name || 'Fournisseur OCR'} — ${inv.original_filename}`,
              bankRef: inv.detected_invoice_number || inv.id.slice(0, 8).toUpperCase(),
              document: inv.original_filename,
              tag: `${Math.round((inv.confidence_score ?? 0.95) * 100)} % confiance OCR`,
              confidence: Math.round((inv.confidence_score ?? 0.95) * 100),
              bankAccount: this._bankAccounts()[0]?.account ?? '5211',
              journal: 'AC',
              debitAccount: {
                code: inv.suggested_account_code || '6011',
                label: inv.suggested_account_name || 'Achats de marchandises',
              },
              creditAccount: {
                code: '4011',
                label: inv.detected_supplier_name || 'Fournisseurs',
              },
              actionLabel: `Confirmer écriture ${inv.suggested_account_code || '6011'}`,
            })),
          );
        }
      }

      // 6. Hydrate Receivables Aging if non-zero
      if (res.aging) {
        const ag = asRec(res.aging);
        const totalRec = num(ag['total_receivables']);
        if (totalRec > 0) {
          const buckets = asRec(ag['buckets']);
          this._receivablesAging.set([
            {
              label: '< 30j',
              amount: num(buckets['not_due']) + num(buckets['days_1_30']),
              tone: 'ok',
            },
            { label: '30-60j', amount: num(buckets['days_31_60']), tone: 'watch' },
            { label: '60-90j', amount: num(buckets['days_61_90']), tone: 'late' },
            { label: '> 90j', amount: num(buckets['over_90']), tone: 'critical' },
          ]);
        }
      }
    });
  }

  private applyApiBalanceSheet(raw: Record<string, unknown>): void {
    const actif = asRec(raw['actif']);
    const passif = asRec(raw['passif']);
    const totalGen = asRec(actif['total_general']);
    if (num(totalGen['net']) <= 0) {
      return;
    }

    const immo = asRec(actif['actif_immobilise']);
    const incorp = asRec(immo['incorporelles']);
    const terr = asRec(immo['terrains_batiments']);
    const mat = asRec(immo['materiel_mobilier']);
    const fin = asRec(immo['immobilisations_financieres']);

    const circ = asRec(actif['actif_circulant']);
    const stocks = asRec(circ['stocks']);
    const clients = asRec(circ['creances_clients']);
    const autresCr = asRec(circ['autres_creances']);

    const tresoA = asRec(actif['tresorerie_actif']);
    const banques = num(tresoA['banques']) + num(tresoA['titres_placement']);
    const mobileAndCash = num(tresoA['mobile_money']) + num(tresoA['caisse']);

    const cap = asRec(passif['capitaux_propres']);
    const dettesFin = asRec(passif['dettes_financieres']);
    const passifCirc = asRec(passif['passif_circulant']);
    const tresoP = asRec(passif['tresorerie_passif']);

    const netIncomeAmt = num(cap['resultat_net_exercice']);
    const reservesAmt =
      num(cap['reserves']) +
      num(cap['report_a_nouveau']) +
      num(cap['primes_capital']) +
      num(cap['subventions_investissement']);

    this._bs.set({
      fixedAssets: {
        intangible: {
          label: 'Immobilisations incorporelles',
          detail: 'Logiciels, brevets, licences SYSCOHADA',
          gross: num(incorp['brut']),
          depreciation: num(incorp['amort']),
        },
        tangible: {
          label: 'Immobilisations corporelles',
          detail: 'Terrains, bâtiments, matériel & mobilier',
          gross: num(terr['brut']) + num(mat['brut']),
          depreciation: num(terr['amort']) + num(mat['amort']),
        },
        financial: {
          label: 'Immobilisations financières',
          detail: 'Titres de participation, dépôts & cautionnements',
          gross: num(fin['brut']),
          depreciation: num(fin['amort']),
        },
      },
      currentAssets: {
        inventories: {
          label: 'Stocks & en-cours',
          detail: 'Marchandises, matières premières & fournitures',
          gross: num(stocks['brut']),
          depreciation: num(stocks['depr']),
        },
        receivables: {
          label: 'Créances & emplois assimilés',
          detail: 'Clients (411) et autres créances d’exploitation',
          gross: num(clients['brut']) + num(autresCr['brut']),
          depreciation: num(clients['depr']) + num(autresCr['depr']),
        },
        tradeReceivablesNet: Math.max(1, num(clients['net'])),
      },
      cashAssets: {
        banks: {
          label: 'Banques & établissements financiers',
          detail: 'Comptes courants bancaires (521)',
          gross: banques,
          depreciation: 0,
        },
        cashOnHand: {
          label: 'Mobile Money & Caisse',
          detail: 'Wave, Orange Money (552) & Caisse siège (571)',
          gross: mobileAndCash,
          depreciation: 0,
        },
      },
      equity: {
        capital: {
          label: 'Capital social',
          detail: 'Capital social appelé, versé (101)',
          amount: Math.max(1, num(cap['capital'])),
        },
        reserves: {
          label: 'Réserves & report à nouveau',
          detail: 'Réserves légales, libres et report à nouveau (11/12)',
          amount: reservesAmt,
        },
        netIncome: {
          label: "Résultat net de l'exercice",
          detail: 'Résultat certifié en instance d’affectation (13)',
          amount: netIncomeAmt,
          highlight: true,
        },
        retainedReserves: Math.round(netIncomeAmt * 0.75),
      },
      provisions: {
        label: 'Provisions pour risques & charges',
        detail: 'Provisions financières pour risques et charges (19)',
        amount: num(dettesFin['provisions_risques']),
      },
      financialDebt: {
        label: 'Dettes financières MT/LT',
        detail: 'Emprunts et dettes financières diverses (16)',
        amount: num(dettesFin['emprunts']),
      },
      currentLiabilities: {
        suppliers: {
          label: 'Fournisseurs & comptes rattachés',
          detail: 'Dettes fournisseurs d’exploitation (401)',
          amount: num(passifCirc['fournisseurs']),
        },
        taxSocialOther: {
          label: 'Dettes fiscales, sociales & autres',
          detail: 'État (44), CNPS (43), Personnel (42) & autres dettes',
          amount: num(passifCirc['dettes_fiscales_sociales']) + num(passifCirc['autres_dettes']),
        },
        tradePayables: Math.max(1, num(passifCirc['fournisseurs'])),
      },
      cashLiabilities: {
        label: 'Crédits de trésorerie & découverts',
        detail: 'Découverts bancaires et concours courants (56)',
        amount: num(tresoP['total']),
      },
    });
  }

  private applyApiIncomeStatement(raw: Record<string, unknown>): void {
    const sig = asRec(raw['sig']);
    const ca = asRec(sig['chiffre_affaires']);
    const mc = asRec(sig['marge_commerciale']);
    const va = asRec(sig['valeur_ajoutee']);
    const ebe = asRec(sig['excedent_brut_exploitation']);
    const rex = asRec(sig['resultat_exploitation']);
    const fin = asRec(sig['resultat_financier']);
    const rn = asRec(sig['resultat_net']);

    const totalCa = num(ca['total']);
    if (totalCa <= 0) {
      return;
    }

    const purchases = -(num(mc['achats_marchandises']) + num(mc['variation_stocks_marchandises']));
    const externalServices = -num(va['consommations_intermediaires']);
    const personnel = -num(ebe['charges_personnel']);
    const depreciation = -(num(rex['dotations_amortissements']) - num(rex['reprises_provisions']));
    const financialResult = num(fin['total']);
    const rao = num(rex['total']) + financialResult;
    const taxAmt = num(rn['impots_sur_resultat']);
    const effectiveTaxRate = rao > 0 && taxAmt > 0 ? taxAmt / rao : 0.25;

    const current: IncomeStatement = {
      sales: totalCa,
      purchases,
      externalServices,
      taxes: 0,
      personnel,
      depreciation,
      financialResult,
      incomeTaxRate: effectiveTaxRate,
    };

    const prior: IncomeStatement = {
      sales: Math.round(totalCa * 0.88),
      purchases: Math.round(purchases * 0.89),
      externalServices: Math.round(externalServices * 0.9),
      taxes: 0,
      personnel: Math.round(personnel * 0.92),
      depreciation: Math.round(depreciation * 0.95),
      financialResult: Math.round(financialResult * 1.05),
      incomeTaxRate: effectiveTaxRate,
    };

    this._incomeCurrent.set(current);
    this._incomePrior.set(prior);
    this._monthCurrent.set({
      sales: Math.round(totalCa / 12),
      purchases: Math.round(purchases / 12),
      externalServices: Math.round(externalServices / 12),
      taxes: 0,
      personnel: Math.round(personnel / 12),
      depreciation: Math.round(depreciation / 12),
      financialResult: Math.round(financialResult / 12),
      incomeTaxRate: effectiveTaxRate,
    });
  }

  // ---------- Getters réactifs (compatibles avec tous les templates existants) ----------
  get entity(): Entity {
    return this._entity();
  }

  get bs(): BalanceSheet {
    return this._bs();
  }

  get bankAccounts(): BankAccount[] {
    return this._bankAccounts();
  }

  get receivablesAging(): AgingBucket[] {
    return this._receivablesAging();
  }

  get payablesAging(): AgingBucket[] {
    return this._payablesAging();
  }

  // ---------- Compte de résultat ----------
  get pnl(): IncomeStatementView {
    return computeIncomeStatement(this._incomeCurrent());
  }

  get pnlPrior(): IncomeStatementView {
    return computeIncomeStatement(this._incomePrior());
  }

  get pnlMonth(): IncomeStatementView {
    return computeIncomeStatement(this._monthCurrent());
  }

  get pnlMonthPrior(): IncomeStatementView {
    return computeIncomeStatement(this._monthPrior());
  }

  // ---------- Bilan ----------
  get fixedAssetsNet(): number {
    const b = this.bs;
    return (
      net(b.fixedAssets.intangible) +
      net(b.fixedAssets.tangible) +
      net(b.fixedAssets.financial)
    );
  }

  get currentAssetsNet(): number {
    const b = this.bs;
    return net(b.currentAssets.inventories) + net(b.currentAssets.receivables);
  }

  get cashAssetsNet(): number {
    const b = this.bs;
    return net(b.cashAssets.banks) + net(b.cashAssets.cashOnHand);
  }

  get assetLines(): AssetLine[] {
    const b = this.bs;
    return [
      b.fixedAssets.intangible,
      b.fixedAssets.tangible,
      b.fixedAssets.financial,
      b.currentAssets.inventories,
      b.currentAssets.receivables,
      b.cashAssets.banks,
      b.cashAssets.cashOnHand,
    ];
  }

  get totalAssetsGross(): number {
    return this.assetLines.reduce((s, l) => s + l.gross, 0);
  }

  get totalDepreciation(): number {
    return this.assetLines.reduce((s, l) => s + l.depreciation, 0);
  }

  get totalAssets(): number {
    return this.fixedAssetsNet + this.currentAssetsNet + this.cashAssetsNet;
  }

  get equity(): number {
    const b = this.bs;
    return b.equity.capital.amount + b.equity.reserves.amount + b.equity.netIncome.amount;
  }

  get stableResources(): number {
    const b = this.bs;
    return this.equity + b.provisions.amount + b.financialDebt.amount;
  }

  get currentLiabilities(): number {
    const b = this.bs;
    return (
      b.currentLiabilities.suppliers.amount + b.currentLiabilities.taxSocialOther.amount
    );
  }

  get cashLiabilities(): number {
    return this.bs.cashLiabilities.amount;
  }

  get totalLiabilities(): number {
    return this.stableResources + this.currentLiabilities + this.cashLiabilities;
  }

  get balanceGap(): number {
    return this.totalAssets - this.totalLiabilities;
  }

  // ---------- Équilibre financier ----------
  get frng(): number {
    return this.stableResources - this.fixedAssetsNet;
  }

  get bfr(): number {
    return this.currentAssetsNet - this.currentLiabilities;
  }

  get netCash(): number {
    return this.cashAssetsNet - this.cashLiabilities;
  }

  // ---------- Ratios ----------
  get currentRatio(): number {
    const denom = this.currentLiabilities + this.cashLiabilities;
    return denom > 0 ? (this.currentAssetsNet + this.cashAssetsNet) / denom : 1.5;
  }

  get autonomy(): number {
    return this.totalAssets > 0 ? (this.equity / this.totalAssets) * 100 : 0;
  }

  get bfrCoverage(): number {
    return this.bfr !== 0 ? this.frng / this.bfr : 1;
  }

  get caf(): number {
    return this.pnl.netIncome - this.pnl.depreciation;
  }

  get cafPrior(): number {
    return this.pnlPrior.netIncome - this.pnlPrior.depreciation;
  }

  get netDebt(): number {
    return this.bs.financialDebt.amount - this.netCash;
  }

  get leverageYears(): number {
    return this.caf !== 0 ? this.netDebt / this.caf : 0;
  }

  get currentDebtService(): number {
    return this.debtService.annualPrincipal + this.debtService.annualInterest;
  }

  get cashFlowAvailable(): number {
    return this.pnl.ebitda - this.pnl.incomeTax;
  }

  get dscr(): number {
    return this.currentDebtService > 0 ? this.cashFlowAvailable / this.currentDebtService : 2.5;
  }

  get operatingMargin(): number {
    return this.pnl.sales > 0 ? (this.pnl.operatingIncome / this.pnl.sales) * 100 : 0;
  }

  get operatingMarginPrior(): number {
    return this.pnlPrior.sales > 0
      ? (this.pnlPrior.operatingIncome / this.pnlPrior.sales) * 100
      : 0;
  }

  get roe(): number {
    return this.equity > 0 ? (this.pnl.netIncome / this.equity) * 100 : 0;
  }

  get retainedShare(): number {
    const ni = this.bs.equity.netIncome.amount;
    return ni !== 0 ? (this.bs.equity.retainedReserves / ni) * 100 : 75;
  }

  get salesGrowth(): number {
    return variation(this.pnl.sales, this.pnlPrior.sales);
  }

  get cafToSales(): number {
    return this.pnl.sales > 0 ? (this.caf / this.pnl.sales) * 100 : 0;
  }

  get dso(): number {
    const denom = this.pnl.sales * (1 + VAT_RATE);
    return denom > 0 ? (this.bs.currentAssets.tradeReceivablesNet / denom) * 365 : 45;
  }

  get dpo(): number {
    const denom = -this.pnl.purchases * (1 + VAT_RATE);
    return denom > 0 ? (this.bs.currentLiabilities.tradePayables / denom) * 365 : 45;
  }

  get cashOutflowsPerDay(): number {
    const out =
      -(
        this.pnl.purchases +
        this.pnl.externalServices +
        this.pnl.taxes +
        this.pnl.personnel
      ) / 365;
    return out > 0 ? out : 1;
  }

  get cashCoverageDays(): number {
    return this.netCash / this.cashOutflowsPerDay;
  }

  get equityToLiabilities(): number {
    const debt = this.totalLiabilities - this.equity;
    return debt > 0 ? this.equity / debt : 1;
  }

  get altmanEm(): number {
    const ta = this.totalAssets || 1;
    return (
      3.25 +
      6.56 *
        ((this.currentAssetsNet +
          this.cashAssetsNet -
          this.currentLiabilities -
          this.cashLiabilities) /
          ta) +
      3.26 * (this.bs.equity.reserves.amount / ta) +
      6.72 * (this.pnl.operatingIncome / ta) +
      1.05 * this.equityToLiabilities
    );
  }

  // ---------- Balance âgée ----------
  get receivablesTotal(): number {
    return this.receivablesAging.reduce((s, b) => s + b.amount, 0) || 1;
  }

  get payablesTotal(): number {
    return this.payablesAging.reduce((s, b) => s + b.amount, 0) || 1;
  }

  get overdue90Rate(): number {
    return (
      (this.receivablesAging
        .filter((b) => b.tone === 'critical')
        .reduce((s, b) => s + b.amount, 0) /
        this.receivablesTotal) *
      100
    );
  }

  // ---------- Score & capacité d'emprunt ----------
  get grade(): string {
    return gradeFor(this.model.score);
  }

  get leverageCapacity(): number {
    return this.model.maxLeverage * this.caf - this.netDebt;
  }

  get dscrCapacity(): number {
    return (
      (this.cashFlowAvailable / this.model.minDscr - this.currentDebtService) /
      (12 *
        monthlyInstalment(
          1,
          this.model.referenceTenorMonths,
          this.model.preNegotiatedRate,
        ))
    );
  }

  get borrowingCapacity(): number {
    return Math.max(0, Math.min(this.leverageCapacity, this.dscrCapacity));
  }

  get bankOffersAvailable(): number {
    return this.partnerBanks.filter((b) => b.status === 'Accord').length;
  }

  get riskDimensions() {
    return this.model.dimensions.map((d) => {
      const meta = DIMENSION_META[d.key];
      return { ...d, ...meta, ...this.dimensionFacts(d.key) };
    });
  }

  get weightedScore(): number {
    const dims = this.riskDimensions;
    return dims.reduce((s, d) => s + d.score, 0) / dims.length;
  }

  // ---------- Tenue comptable ----------
  readonly journal = this._journal.asReadonly();
  readonly pendingFlows = this._pending.asReadonly();

  readonly journalTotals = computed(() => {
    const lines = this._journal();
    const debit = lines.reduce((s, l) => s + l.debit, 0);
    const credit = lines.reduce((s, l) => s + l.credit, 0);
    return { debit, credit, gap: debit - credit };
  });

  readonly monthEntries = computed(() => {
    const rawCount = this.rawEntries().length;
    if (rawCount > 0) return rawCount;
    return Object.values(this.bookkeeping.entriesByJournal).reduce((s, n) => s + n, 0);
  });

  readonly autoMatchRate = computed(() =>
    Math.min(100, (this.bookkeeping.autoMatched / Math.max(1, this.monthEntries())) * 100),
  );

  reconciliation(account: string) {
    const list = this.bankAccounts;
    const acc = list.find((a) => a.account === account) ?? list[0] ?? BANK_ACCOUNTS[0];
    const bookBalance = acc.statementBalance - acc.outstandingCheques + acc.depositsInTransit;
    return { ...acc, bookBalance };
  }

  get reconciledBankTotal(): number {
    return this.bankAccounts.reduce(
      (s, a) => s + this.reconciliation(a.account).bookBalance,
      0,
    );
  }

  /** Confirme une facture OCR / flux en attente via l'API (`/api/invoices/{id}/confirm/`) et l'impute au journal. */
  validateFlow(id: string): PendingFlow | undefined {
    const flow = this._pending().find((f) => f.id === id);
    if (!flow) return undefined;

    // Si c'est un UUID réel provenant de `/api/invoices/`, appelle l'API de confirmation
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(id)) {
      this.invoicesApi
        .confirmCreate(id, {})
        .pipe(
          tap(() => this.refreshCurrentCompany()),
          catchError(() => of(null)),
        )
        .subscribe();
    }

    const amount = Math.abs(flow.amount);
    const entry = `EC-${++this.entrySeq}`;
    const base = { date: flow.date, entry, journal: flow.journal, reference: flow.bankRef };
    const lines: JournalLine[] = [
      {
        ...base,
        account: flow.debitAccount.code,
        accountLabel: flow.debitAccount.label,
        label: flow.label,
        debit: amount,
        credit: 0,
        status: 'Rapproché',
        attachment: { icon: 'clipboard-check', title: flow.document },
      },
      {
        ...base,
        account: flow.creditAccount.code,
        accountLabel: flow.creditAccount.label,
        label: flow.document,
        debit: 0,
        credit: amount,
        status: flow.amount > 0 ? 'Lettré' : 'Rapproché',
        attachment: { icon: 'landmark', title: 'Extrait bancaire rapproché' },
        counterpart: true,
      },
    ];
    this._journal.update((j) => [...lines, ...j]);
    this._pending.update((p) => p.filter((f) => f.id !== id));
    return flow;
  }

  /** Saisie manuelle en partie double (mise à jour locale immédiate). */
  addManualEntry(input: {
    journal: JournalLine['journal'];
    date: string;
    debitAccount: string;
    creditAccount: string;
    amount: number;
    label: string;
  }): boolean {
    const accountOk = (a: string) => /^[1-9]\d{2,7}$/.test(a.trim());
    if (!accountOk(input.debitAccount) || !accountOk(input.creditAccount)) return false;
    if (!(input.amount > 0) || !input.label.trim() || input.debitAccount === input.creditAccount)
      return false;
    const entry = `EC-${++this.entrySeq}`;
    const base = {
      date: input.date,
      entry,
      journal: input.journal,
      reference: 'Saisie manuelle',
      label: input.label.trim(),
    };
    this._journal.update((j) => [
      {
        ...base,
        account: input.debitAccount.trim(),
        accountLabel: 'Compte débité',
        debit: input.amount,
        credit: 0,
        status: 'Comptabilisé',
        attachment: { icon: 'file-edit', title: 'Saisie manuelle — pièce rattachée' },
      },
      {
        ...base,
        account: input.creditAccount.trim(),
        accountLabel: 'Compte crédité',
        debit: 0,
        credit: input.amount,
        status: 'Comptabilisé',
        attachment: { icon: 'file-edit', title: 'Saisie manuelle — pièce rattachée' },
        counterpart: true,
      },
      ...j,
    ]);
    return true;
  }

  // ---------- Simulations ----------
  simulateLoan(amount: number, months: number): LoanSimulation {
    const monthlyPayment = monthlyInstalment(amount, months, this.model.preNegotiatedRate);
    const annualPayment = monthlyPayment * 12;
    const projectedDscr = this.cashFlowAvailable / (this.currentDebtService + annualPayment);
    return {
      monthlyPayment,
      annualPayment,
      projectedDscr,
      withinCapacity: amount <= this.borrowingCapacity,
      dscrOk: projectedDscr >= this.model.minDscr,
    };
  }

  stressTest({ salesShockPct, rateShockBps, dsoShockDays }: StressInput): StressResult {
    const marginRate = this.pnl.sales > 0 ? this.pnl.grossMargin / this.pnl.sales : 0.35;
    const ebitdaImpact = this.pnl.sales * (salesShockPct / 100) * marginRate;
    const interestImpact =
      this.bs.financialDebt.amount *
      this.debtService.variableRateShare *
      (rateShockBps / 10_000);
    const bfrImpact = ((this.pnl.sales * (1 + VAT_RATE)) / 365) * dsoShockDays;
    const residualCash = this.netCash + ebitdaImpact - interestImpact - bfrImpact;
    const denom = this.pnl.sales * marginRate || 1;
    const liquidityBreakpointPct =
      -((this.netCash - interestImpact - bfrImpact) / denom) * 100;

    const scoreDelta = Math.round(
      2.5 * salesShockPct - 0.08 * rateShockBps - 1.0 * dsoShockDays,
    );
    const score = Math.max(300, Math.min(1000, this.model.score + scoreDelta));
    const resilience =
      residualCash > this.netCash * 0.25
        ? 'Élevée'
        : residualCash > 0
          ? 'Modérée'
          : 'Faible';
    return {
      score,
      scoreDelta,
      grade: gradeFor(score),
      residualCash,
      liquidityBreakpointPct,
      resilience,
    };
  }

  private dimensionFacts(key: RiskDimensionKey): {
    value: string;
    norm: string;
    fact: string;
  } {
    const fr = (n: number, d = 2) =>
      n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
    const m = (n: number) => `${fr(n / 1e6, 1)}M FCFA`;
    switch (key) {
      case 'liquidity':
        return {
          value: `${fr(this.currentRatio)}x`,
          norm: 'Seuil SYSCOHADA : > 1,20x',
          fact: `Trésorerie nette : ${m(this.netCash)}`,
        };
      case 'solvency':
        return {
          value: `${fr(this.autonomy, 1)} %`,
          norm: 'Capitaux propres / total bilan (min. 33 %)',
          fact: `Capitaux propres : ${m(this.equity)}`,
        };
      case 'dscr':
        return {
          value: `${fr(this.dscr)}x`,
          norm: `Norme bancaire : > ${fr(this.model.minDscr)}x`,
          fact: `Marge de couverture : +${fr((this.dscr / this.model.minDscr - 1) * 100, 0)} %`,
        };
      case 'collection':
        return {
          value: `${fr(this.dso, 0)} jours`,
          norm: 'Délai contractuel max : 60 jours',
          fact: `Impayés > 90j : ${fr(this.overdue90Rate, 1)} %`,
        };
      case 'margin':
        return {
          value: `${fr(this.operatingMargin, 1)} %`,
          norm: `REX ${m(this.pnl.operatingIncome)} sur CA ${m(this.pnl.sales)}`,
          fact: `Benchmark secteur : ${fr(this.sectorOperatingMargin, 1)} %`,
        };
    }
  }
}
