import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { ReportsApiService } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { FORMAT_PIPES } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import {
  ACTIF_RUBRICS,
  ALL_RUBRICS,
  BILAN_POSTES,
  BilanRubricDef,
  BilanSide,
  ComputedPoste,
  ComputedRubric,
  FALLBACK_TRIAL_BALANCE,
  PASSIF_RUBRICS,
  RawTrialRow,
  SubAccountItem,
  extractPnlFromTrial,
  matchesPrefix,
  parseTrialBalancePayload,
} from './bilan-bceao.model';

export type ActiveTab = 'bilan' | 'analyse';
export type BilanFilter = 'both' | 'actif' | 'passif';

export interface SimOverride {
  gross?: number;
  amort?: number;
}

export interface BceaoCriterion {
  readonly label: string;
  readonly threshold: string;
  readonly value: string;
  readonly passed: boolean;
}

export interface RatioRow {
  readonly family: string;
  readonly label: string;
  readonly value: string;
  readonly badge: string;
  readonly tone: 'solid' | 'watch' | 'danger' | 'info';
}

export interface CascadeBar {
  readonly label: string;
  readonly bold: boolean;
  readonly startPct: number;
  readonly widthPct: number;
  readonly color: string;
  readonly valueLabel: string;
  readonly valueColor: string;
}

export interface SubEntryPreview {
  readonly date: string;
  readonly entry: string;
  readonly label: string;
  readonly debit: number;
  readonly credit: number;
}

@Component({
  selector: 'app-analyse-risques',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, ...FORMAT_PIPES],
  templateUrl: './analyse-risques.html',
})
export class AnalyseRisquesPage {
  protected readonly fin = inject(FinanceService);
  private readonly reportsApi = inject(ReportsApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // ---------- Navigation & View State ----------
  protected readonly activeTab = signal<ActiveTab>('bilan');
  protected readonly bilanFilter = signal<BilanFilter>('both');
  protected readonly structureSide = signal<BilanSide>('actif');
  protected readonly selectedRubricId = signal<string>('immo-corp');
  protected readonly simulationMode = signal<boolean>(false);

  // Expanded rubriques & postes
  protected readonly expandedRubrics = signal<ReadonlySet<string>>(new Set<string>());
  protected readonly expandedPostes = signal<ReadonlySet<string>>(new Set<string>());

  // Trial balance source rows (hydrated from API with fallback)
  protected readonly trialRows = signal<readonly RawTrialRow[]>(FALLBACK_TRIAL_BALANCE);
  protected readonly isLoading = signal<boolean>(false);

  // Simulation overrides keyed by poste id
  protected readonly simOverrides = signal<Record<string, SimOverride>>({});

  // ---------- Vision Banquier (Retraitements) inputs ----------
  protected readonly creditBail = signal<number>(0);
  protected readonly effetsEscomptes = signal<number>(0);
  protected readonly ccaBloques = signal<number>(0);
  protected readonly nonValeurs = signal<number>(0);
  protected readonly dividendes = signal<number>(0);

  constructor() {
    if (this.isBrowser) {
      effect(() => {
        const company = this.fin.activeCompany();
        const fy = this.fin.activeFiscalYear();
        if (company?.id) {
          this.loadTrialBalance(company.id, fy?.id);
        }
      });
    }
  }

  private loadTrialBalance(companyId: string, fiscalYearId?: string): void {
    this.isLoading.set(true);
    this.reportsApi
      .trialBalanceRetrieve({ company_id: companyId, fiscal_year: fiscalYearId ?? null })
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        this.isLoading.set(false);
        if (res) {
          const parsed = parseTrialBalancePayload(res);
          if (parsed.length > 0) {
            this.trialRows.set(parsed);
          }
        }
      });
  }

  // ---------- P&L Metrics from Trial Balance ----------
  protected readonly pnlMetrics = computed(() => extractPnlFromTrial(this.trialRows()));

  // ---------- Computed Balance Sheet Tree ----------
  private readonly rawPosteMap = computed(() => {
    const rows = this.trialRows();
    const overrides = this.simOverrides();
    const pnl = this.pnlMetrics();

    const result = new Map<string, { gross: number; amort: number; net: number; subAccounts: SubAccountItem[] }>();

    for (const def of BILAN_POSTES) {
      let gross = 0;
      let amort = 0;
      const subAccounts: SubAccountItem[] = [];

      if (def.isNetIncome) {
        // Look for explicit 131/139 balance first, else compute from Cl 7 - Cl 6 - Cl 8
        let explicit13 = 0;
        for (const r of rows) {
          if (matchesPrefix(r.code, def.accountPrefixes)) {
            const val = r.closingCredit - r.closingDebit;
            explicit13 += val;
            if (val !== 0) {
              subAccounts.push({
                code: r.code,
                label: r.label,
                debit: r.closingDebit,
                credit: r.closingCredit,
                amount: val,
              });
            }
          }
        }
        gross = explicit13 !== 0 ? explicit13 : pnl.netIncome;
        if (subAccounts.length === 0 && gross !== 0) {
          subAccounts.push({
            code: '131',
            label: 'Résultat net calculé (Produits Cl. 7 − Charges Cl. 6 & 8)',
            debit: 0,
            credit: Math.max(0, gross),
            amount: gross,
          });
        }
      } else {
        for (const r of rows) {
          const isAmortMatch = def.amortPrefixes && matchesPrefix(r.code, def.amortPrefixes);
          if (isAmortMatch) {
            const val = r.closingCredit - r.closingDebit;
            amort += val;
            if (val !== 0 || r.movementDebit !== 0 || r.movementCredit !== 0) {
              subAccounts.push({
                code: r.code,
                label: r.label,
                debit: r.closingDebit,
                credit: r.closingCredit,
                amount: -val,
                isAmort: true,
              });
            }
            continue;
          }

          if (matchesPrefix(r.code, def.accountPrefixes)) {
            if (def.side === 'actif') {
              const val = def.balanceSide === 'debit'
                ? Math.max(0, r.closingDebit - r.closingCredit)
                : r.closingDebit - r.closingCredit;
              gross += val;
              if (val !== 0 || (r.closingDebit === 0 && r.closingCredit === 0 && (r.movementDebit > 0 || r.movementCredit > 0) && def.balanceSide !== 'debit')) {
                if (val !== 0) {
                  subAccounts.push({
                    code: r.code,
                    label: r.label,
                    debit: r.closingDebit,
                    credit: r.closingCredit,
                    amount: val,
                  });
                }
              }
            } else {
              const val = def.balanceSide === 'credit'
                ? Math.max(0, r.closingCredit - r.closingDebit)
                : r.closingCredit - r.closingDebit;
              gross += val;
              if (val !== 0) {
                subAccounts.push({
                  code: r.code,
                  label: r.label,
                  debit: r.closingDebit,
                  credit: r.closingCredit,
                  amount: val,
                });
              }
            }
          }
        }
      }

      const ov = overrides[def.id];
      const finalGross = ov?.gross !== undefined ? ov.gross : gross;
      const finalAmort = ov?.amort !== undefined ? ov.amort : amort;
      const finalNet = def.side === 'actif' ? finalGross - finalAmort : finalGross;

      result.set(def.id, {
        gross: finalGross,
        amort: finalAmort,
        net: finalNet,
        subAccounts,
      });
    }

    return result;
  });

  private buildRubrics(defs: readonly BilanRubricDef[], totalSide: number): ComputedRubric[] {
    const map = this.rawPosteMap();
    return defs.map((rub) => {
      const posteDefs = BILAN_POSTES.filter((p) => p.rubricId === rub.id);
      const postes: ComputedPoste[] = posteDefs.map((p) => {
        const vals = map.get(p.id) ?? { gross: 0, amort: 0, net: 0, subAccounts: [] };
        return {
          ...p,
          gross: vals.gross,
          amort: vals.amort,
          net: vals.net,
          pct: totalSide > 0 ? (vals.net / totalSide) * 100 : 0,
          subAccounts: vals.subAccounts,
        };
      });
      const gross = postes.reduce((s, p) => s + p.gross, 0);
      const amort = postes.reduce((s, p) => s + p.amort, 0);
      const net = postes.reduce((s, p) => s + p.net, 0);
      return {
        ...rub,
        gross,
        amort,
        net,
        pct: totalSide > 0 ? (net / totalSide) * 100 : 0,
        postes,
      };
    });
  }

  protected readonly totalActifGross = computed(() => {
    const map = this.rawPosteMap();
    return BILAN_POSTES.filter((p) => p.side === 'actif').reduce(
      (s, p) => s + (map.get(p.id)?.gross ?? 0),
      0,
    );
  });

  protected readonly totalActifAmort = computed(() => {
    const map = this.rawPosteMap();
    return BILAN_POSTES.filter((p) => p.side === 'actif').reduce(
      (s, p) => s + (map.get(p.id)?.amort ?? 0),
      0,
    );
  });

  protected readonly totalActifNet = computed(() => this.totalActifGross() - this.totalActifAmort());

  protected readonly totalPassif = computed(() => {
    const map = this.rawPosteMap();
    return BILAN_POSTES.filter((p) => p.side === 'passif').reduce(
      (s, p) => s + (map.get(p.id)?.net ?? 0),
      0,
    );
  });

  protected readonly balanceGap = computed(() => Math.round(this.totalActifNet() - this.totalPassif()));
  protected readonly isBalanced = computed(() => Math.abs(this.balanceGap()) < 1);

  protected readonly actifRubrics = computed(() =>
    this.buildRubrics(ACTIF_RUBRICS, this.totalActifNet()),
  );

  protected readonly passifRubrics = computed(() =>
    this.buildRubrics(PASSIF_RUBRICS, this.totalPassif()),
  );

  protected readonly hasOverrides = computed(() => Object.keys(this.simOverrides()).length > 0);

  // ---------- High-level Aggregates ----------
  protected readonly actifImmobiliseNet = computed(() =>
    this.actifRubrics()
      .filter((r) => r.group === 'immo')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly actifImmobiliseBrut = computed(() =>
    this.actifRubrics()
      .filter((r) => r.group === 'immo')
      .reduce((s, r) => s + r.gross, 0),
  );

  protected readonly actifImmobiliseAmort = computed(() =>
    this.actifRubrics()
      .filter((r) => r.group === 'immo')
      .reduce((s, r) => s + r.amort, 0),
  );

  protected readonly actifCirculantNet = computed(() =>
    this.actifRubrics()
      .filter((r) => r.group === 'circulant')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly tresorerieActif = computed(() =>
    this.actifRubrics()
      .filter((r) => r.group === 'treso_actif')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly capitauxPropres = computed(() =>
    this.passifRubrics()
      .filter((r) => r.group === 'cp')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly provisions = computed(() =>
    this.passifRubrics()
      .filter((r) => r.group === 'provisions')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly dettesFinancieres = computed(() =>
    this.passifRubrics()
      .filter((r) => r.group === 'dettes_fin')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly dettesCirculantes = computed(() =>
    this.passifRubrics()
      .filter((r) => r.group === 'dettes_circ')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly tresoreriePassif = computed(() =>
    this.passifRubrics()
      .filter((r) => r.group === 'treso_passif')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly passifCirculantEtTreso = computed(
    () => this.dettesCirculantes() + this.tresoreriePassif(),
  );

  protected readonly ressourcesStables = computed(
    () => this.capitauxPropres() + this.provisions() + this.dettesFinancieres(),
  );

  // ---------- Right Sidebar Structure & Breakdown ----------
  protected readonly structureRubrics = computed(() => {
    const list = this.structureSide() === 'actif' ? this.actifRubrics() : this.passifRubrics();
    const nonZero = list.filter((r) => r.net !== 0);
    return nonZero.length > 0 ? nonZero : list;
  });

  protected readonly maxStructureValue = computed(() => {
    const vals = this.structureRubrics().map((r) => Math.abs(r.net));
    return Math.max(1, ...vals);
  });

  protected readonly selectedRubric = computed(() => {
    const id = this.selectedRubricId();
    const all = [...this.actifRubrics(), ...this.passifRubrics()];
    return all.find((r) => r.id === id) ?? this.actifRubrics()[1] ?? all[0];
  });

  protected readonly selectedRubricPostes = computed(() => {
    const rub = this.selectedRubric();
    if (!rub) return [];
    const nonZero = rub.postes.filter((p) => p.net !== 0 || p.gross !== 0 || p.amort !== 0);
    return nonZero.length > 0 ? nonZero : rub.postes;
  });

  protected readonly maxSelectedPosteAbs = computed(() => {
    const vals = this.selectedRubricPostes().map((p) => Math.abs(p.net));
    return Math.max(1, ...vals);
  });

  // ---------- TAB 2: Équilibre financier, Ratios BCEAO & Bilan Retraité ----------
  private posteNet(id: string): number {
    return this.rawPosteMap().get(id)?.net ?? 0;
  }

  protected readonly fondsRoulement = computed(
    () => this.ressourcesStables() - this.actifImmobiliseNet(),
  );

  protected readonly bfrTotal = computed(
    () => this.actifCirculantNet() - this.dettesCirculantes(),
  );

  protected readonly bfrExploitation = computed(() => {
    const stocks = this.posteNet('p-31') + this.posteNet('p-32-38');
    const clients = this.posteNet('p-411');
    const fournisseurs = this.posteNet('p-401');
    return stocks + clients - fournisseurs;
  });

  protected readonly bfrHorsExploitation = computed(
    () => this.bfrTotal() - this.bfrExploitation(),
  );

  protected readonly tresorerieNette = computed(
    () => this.tresorerieActif() - this.tresoreriePassif(),
  );

  protected readonly autonomieFinanciere = computed(() => {
    const ta = this.totalActifNet();
    return ta > 0 ? (this.capitauxPropres() / ta) * 100 : 0;
  });

  protected readonly liquiditeGenerale = computed(() => {
    const denom = this.passifCirculantEtTreso();
    return denom > 0 ? (this.actifCirculantNet() + this.tresorerieActif()) / denom : 0;
  });

  protected readonly liquiditeReduite = computed(() => {
    const denom = this.passifCirculantEtTreso();
    const creances = this.actifRubrics().find((r) => r.id === 'creances')?.net ?? 0;
    return denom > 0 ? (creances + this.tresorerieActif()) / denom : 0;
  });

  protected readonly liquiditeImmediate = computed(() => {
    const denom = this.passifCirculantEtTreso();
    return denom > 0 ? this.tresorerieActif() / denom : 0;
  });

  protected readonly netIncome = computed(() => this.posteNet('p-131'));

  protected readonly revenue = computed(() => {
    const trialRev = this.pnlMetrics().revenue;
    return trialRev > 0 ? trialRev : this.fin.pnl.sales;
  });

  protected readonly caf = computed(() => {
    const dot = this.pnlMetrics().dotations;
    return this.netIncome() + dot;
  });

  protected readonly capaciteRemboursement = computed(() => {
    const cafVal = this.caf();
    return cafVal > 0 ? this.dettesFinancieres() / cafVal : 0;
  });

  protected readonly margeNette = computed(() => {
    const rev = this.revenue();
    return rev > 0 ? (this.netIncome() / rev) * 100 : 0;
  });

  protected readonly bfrDays = computed(() => {
    const rev = this.revenue();
    return rev > 0 ? Math.round((this.bfrTotal() / rev) * 365) : 0;
  });

  protected readonly extraFinancingFor10PctGrowth = computed(
    () => Math.max(0, this.bfrExploitation() * 0.1),
  );

  // Waterfall cascade bars (in M FCFA)
  protected readonly cascadeBars = computed<readonly CascadeBar[]>(() => {
    const rs = this.ressourcesStables() / 1e6;
    const immo = this.actifImmobiliseNet() / 1e6;
    const fr = this.fondsRoulement() / 1e6;
    const bfre = this.bfrExploitation() / 1e6;
    const bfrhe = this.bfrHorsExploitation() / 1e6;
    const tn = this.tresorerieNette() / 1e6;

    const afterBfre = fr - bfre;
    const maxVal = Math.max(1, rs, fr, tn, afterBfre, Math.abs(rs), Math.abs(fr), Math.abs(tn));

    const pct = (v: number) => Math.max(0, Math.min(100, (v / maxVal) * 100));
    const fmtM = (v: number, forceSign = false) => {
      const formatted = Math.abs(v).toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      if (v < 0) return `-${formatted} M`;
      return forceSign ? `+${formatted} M` : `${formatted} M`;
    };

    const immoImpact = -immo;
    const bfreImpact = -bfre;
    const bfrheImpact = -bfrhe;

    return [
      {
        label: 'Ressources stables',
        bold: true,
        startPct: 0,
        widthPct: pct(Math.max(0, rs)),
        color: '#2563eb',
        valueLabel: fmtM(rs),
        valueColor: '#0f172a',
      },
      {
        label: 'Actif immobilisé net',
        bold: false,
        startPct: pct(Math.min(rs, fr)),
        widthPct: Math.max(2, pct(Math.abs(immo))),
        color: '#ef4444',
        valueLabel: fmtM(immoImpact),
        valueColor: '#dc2626',
      },
      {
        label: 'Fonds de roulement (FR)',
        bold: true,
        startPct: 0,
        widthPct: pct(Math.max(0, fr)),
        color: '#2563eb',
        valueLabel: fmtM(fr),
        valueColor: '#0f172a',
      },
      {
        label: "BFR d'exploitation (Stocks + Clients − Fourn.)",
        bold: false,
        startPct: pct(Math.min(fr, afterBfre)),
        widthPct: Math.max(2, pct(Math.abs(bfre))),
        color: bfreImpact < 0 ? '#ef4444' : '#22a06b',
        valueLabel: fmtM(bfreImpact, true),
        valueColor: bfreImpact < 0 ? '#dc2626' : '#15803d',
      },
      {
        label: 'BFR hors exploitation',
        bold: false,
        startPct: pct(Math.min(afterBfre, tn)),
        widthPct: Math.max(2, pct(Math.abs(bfrhe))),
        color: bfrheImpact >= 0 ? '#22a06b' : '#ef4444',
        valueLabel: fmtM(bfrheImpact, true),
        valueColor: bfrheImpact >= 0 ? '#15803d' : '#dc2626',
      },
      {
        label: 'Trésorerie nette',
        bold: true,
        startPct: 0,
        widthPct: pct(Math.max(0, tn)),
        color: tn >= 0 ? '#2563eb' : '#ef4444',
        valueLabel: fmtM(tn),
        valueColor: tn >= 0 ? '#0f172a' : '#dc2626',
      },
    ];
  });

  // 4 BCEAO Decision Criteria
  protected readonly bceaoCriteria = computed<readonly BceaoCriterion[]>(() => {
    const auto = this.autonomieFinanciere();
    const capRemb = this.capaciteRemboursement();
    const marge = this.margeNette();
    const liq = this.liquiditeGenerale();

    const frNum = (n: number, d: number) =>
      n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

    return [
      {
        label: 'Autonomie financière',
        threshold: '≥ 20 %',
        value: `${frNum(auto, 1)} %`,
        passed: auto >= 20,
      },
      {
        label: 'Capacité de remboursement',
        threshold: '≤ 4 ans',
        value: `${frNum(capRemb, 1)} ans`,
        passed: capRemb <= 4,
      },
      {
        label: 'Rentabilité (Marge nette)',
        threshold: '≥ 0 %',
        value: `${frNum(marge, 1)} %`,
        passed: marge >= 0,
      },
      {
        label: 'Liquidité générale',
        threshold: '> 1,00 ×',
        value: `${frNum(liq, 2)} ×`,
        passed: liq > 1,
      },
    ];
  });

  protected readonly bceaoPassedCount = computed(
    () => this.bceaoCriteria().filter((c) => c.passed).length,
  );

  // Full 17-row ratios table
  protected readonly fullRatios = computed<readonly RatioRow[]>(() => {
    const frNum = (n: number, d: number) =>
      n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

    const liqGen = this.liquiditeGenerale();
    const liqRed = this.liquiditeReduite();
    const liqImm = this.liquiditeImmediate();
    const auto = this.autonomieFinanciere();
    const cp = this.capitauxPropres();
    const endettement = cp > 0 ? this.dettesFinancieres() / cp : 0;
    const immoNet = this.actifImmobiliseNet();
    const couvImmo = immoNet > 0 ? this.ressourcesStables() / immoNet : 0;
    const immoBrut = this.actifImmobiliseBrut();
    const usureImmo = immoBrut > 0 ? (this.actifImmobiliseAmort() / immoBrut) * 100 : 0;

    const stocks = this.posteNet('p-31') + this.posteNet('p-32-38');
    const clients = this.posteNet('p-411');
    const fournisseurs = this.posteNet('p-401');
    const pnl = this.pnlMetrics();
    const rev = this.revenue();
    const achats = pnl.purchases > 0 ? pnl.purchases : Math.abs(this.fin.pnl.purchases);
    const achatsEtServ = achats + (pnl.externalServices > 0 ? pnl.externalServices : Math.abs(this.fin.pnl.externalServices));

    const dureeStock = achats > 0 ? Math.round((stocks / achats) * 365) : 0;
    const dso = rev > 0 ? Math.round((clients / rev) * 365) : 0;
    const dpo = achatsEtServ > 0 ? Math.round((fournisseurs / achatsEtServ) * 365) : 0;
    const bfrJours = this.bfrDays();

    const rn = this.netIncome();
    const roe = cp > 0 ? (rn / cp) * 100 : 0;
    const ta = this.totalActifNet();
    const roa = ta > 0 ? (rn / ta) * 100 : 0;
    const marge = this.margeNette();

    const cafVal = this.caf();
    const capRemb = this.capaciteRemboursement();
    const endettementSupp = Math.max(0, 4 * cafVal - this.dettesFinancieres());

    return [
      {
        family: 'Liquidité',
        label: 'Liquidité générale',
        value: `${frNum(liqGen, 2)} ×`,
        badge: liqGen >= 1.2 ? 'Solide' : liqGen >= 1 ? 'À surveiller' : 'Critique',
        tone: liqGen >= 1.2 ? 'solid' : liqGen >= 1 ? 'watch' : 'danger',
      },
      {
        family: 'Liquidité',
        label: 'Liquidité réduite',
        value: `${frNum(liqRed, 2)} ×`,
        badge: liqRed >= 1 ? 'Solide' : liqRed >= 0.8 ? 'À surveiller' : 'Critique',
        tone: liqRed >= 1 ? 'solid' : liqRed >= 0.8 ? 'watch' : 'danger',
      },
      {
        family: 'Liquidité',
        label: 'Liquidité immédiate',
        value: `${frNum(liqImm, 2)} ×`,
        badge: liqImm >= 0.3 ? 'Solide' : liqImm >= 0.15 ? 'À surveiller' : 'Critique',
        tone: liqImm >= 0.3 ? 'solid' : liqImm >= 0.15 ? 'watch' : 'danger',
      },
      {
        family: 'Structure',
        label: 'Autonomie financière',
        value: `${frNum(auto, 1)} %`,
        badge: auto >= 30 ? 'Solide' : auto >= 20 ? 'À surveiller' : 'Critique',
        tone: auto >= 30 ? 'solid' : auto >= 20 ? 'watch' : 'danger',
      },
      {
        family: 'Structure',
        label: 'Endettement financier',
        value: `${frNum(endettement, 2)} ×`,
        badge: endettement <= 1 ? 'Solide' : endettement <= 2 ? 'À surveiller' : 'Critique',
        tone: endettement <= 1 ? 'solid' : endettement <= 2 ? 'watch' : 'danger',
      },
      {
        family: 'Structure',
        label: 'Couverture des immobilisations',
        value: `${frNum(couvImmo, 2)} ×`,
        badge: couvImmo >= 1.2 ? 'Solide' : couvImmo >= 1 ? 'À surveiller' : 'Critique',
        tone: couvImmo >= 1.2 ? 'solid' : couvImmo >= 1 ? 'watch' : 'danger',
      },
      {
        family: 'Structure',
        label: 'Usure des immobilisations',
        value: `${frNum(usureImmo, 1)} %`,
        badge: usureImmo <= 60 ? 'Solide' : usureImmo <= 80 ? 'À surveiller' : 'Critique',
        tone: usureImmo <= 60 ? 'solid' : usureImmo <= 80 ? 'watch' : 'danger',
      },
      {
        family: "Cycle d'exploitation",
        label: 'Durée de stockage',
        value: `${dureeStock} jours`,
        badge: dureeStock <= 60 ? 'Solide' : dureeStock <= 90 ? 'À surveiller' : 'Critique',
        tone: dureeStock <= 60 ? 'solid' : dureeStock <= 90 ? 'watch' : 'danger',
      },
      {
        family: "Cycle d'exploitation",
        label: 'Délai règlement clients (DSO)',
        value: `${dso} jours`,
        badge: dso <= 60 ? 'Solide' : dso <= 90 ? 'À surveiller' : 'Critique',
        tone: dso <= 60 ? 'solid' : dso <= 90 ? 'watch' : 'danger',
      },
      {
        family: "Cycle d'exploitation",
        label: 'Délai règlement fournisseurs (DPO)',
        value: `${dpo} jours`,
        badge: 'Repère',
        tone: 'info',
      },
      {
        family: "Cycle d'exploitation",
        label: 'BFR en jours de CA',
        value: `${bfrJours} jours`,
        badge: bfrJours <= 30 ? 'Solide' : bfrJours <= 60 ? 'À surveiller' : 'Critique',
        tone: bfrJours <= 30 ? 'solid' : bfrJours <= 60 ? 'watch' : 'danger',
      },
      {
        family: 'Rentabilité',
        label: 'Rentabilité financière (ROE)',
        value: `${frNum(roe, 1)} %`,
        badge: roe >= 10 ? 'Solide' : roe >= 0 ? 'À surveiller' : 'Critique',
        tone: roe >= 10 ? 'solid' : roe >= 0 ? 'watch' : 'danger',
      },
      {
        family: 'Rentabilité',
        label: "Rentabilité de l'actif (ROA)",
        value: `${frNum(roa, 1)} %`,
        badge: roa >= 5 ? 'Solide' : roa >= 0 ? 'À surveiller' : 'Critique',
        tone: roa >= 5 ? 'solid' : roa >= 0 ? 'watch' : 'danger',
      },
      {
        family: 'Rentabilité',
        label: 'Marge nette',
        value: `${frNum(marge, 1)} %`,
        badge: marge >= 5 ? 'Solide' : marge >= 0 ? 'À surveiller' : 'Critique',
        tone: marge >= 5 ? 'solid' : marge >= 0 ? 'watch' : 'danger',
      },
      {
        family: 'Remboursement',
        label: "Capacité d'autofinancement (CAF)",
        value: `${Math.round(cafVal).toLocaleString('fr-FR')} FCFA`,
        badge: cafVal > 0 ? 'Solide' : 'Critique',
        tone: cafVal > 0 ? 'solid' : 'danger',
      },
      {
        family: 'Remboursement',
        label: 'Capacité de remboursement',
        value: `${frNum(capRemb, 1)} ans`,
        badge: capRemb <= 3 ? 'Solide' : capRemb <= 4 ? 'À surveiller' : 'Critique',
        tone: capRemb <= 3 ? 'solid' : capRemb <= 4 ? 'watch' : 'danger',
      },
      {
        family: 'Remboursement',
        label: 'Endettement supplémentaire supportable',
        value: `${Math.round(endettementSupp).toLocaleString('fr-FR')} FCFA`,
        badge: 'Plafond BCEAO',
        tone: 'info',
      },
    ];
  });

  // ---------- Vision Banquier (Bilan Comptable vs Retraité) ----------
  protected readonly visionBanquier = computed(() => {
    const cb = this.creditBail();
    const eene = this.effetsEscomptes();
    const cca = this.ccaBloques();
    const nv = this.nonValeurs();
    const div = this.dividendes();

    const totalComptable = this.totalActifNet();
    const totalRetraite = totalComptable + cb + eene - nv;

    const cpComptable = this.capitauxPropres();
    const cpRetraite = cpComptable + cca - nv - div;

    const detteComptable = this.dettesFinancieres() + this.tresoreriePassif();
    const detteRetraite = detteComptable + cb + eene;

    const frComptable = this.fondsRoulement();
    const frRetraite = frComptable + cca - div;

    return {
      totalComptable,
      totalRetraite,
      cpComptable,
      cpRetraite,
      detteComptable,
      detteRetraite,
      frComptable,
      frRetraite,
    };
  });

  // ---------- Interactions ----------
  protected setTab(tab: ActiveTab): void {
    this.activeTab.set(tab);
  }

  protected setFilter(filter: BilanFilter): void {
    this.bilanFilter.set(filter);
  }

  protected setStructureSide(side: BilanSide): void {
    this.structureSide.set(side);
    const list = side === 'actif' ? this.actifRubrics() : this.passifRubrics();
    const firstNonZero = list.find((r) => r.net !== 0) ?? list[0];
    if (firstNonZero) {
      this.selectedRubricId.set(firstNonZero.id);
    }
  }

  protected selectRubric(rub: ComputedRubric): void {
    this.selectedRubricId.set(rub.id);
    this.structureSide.set(rub.side);
  }

  protected toggleRubric(rub: ComputedRubric): void {
    this.selectRubric(rub);
    this.expandedRubrics.update((prev) => {
      const next = new Set(prev);
      if (next.has(rub.id)) {
        next.delete(rub.id);
      } else {
        next.add(rub.id);
      }
      return next;
    });
  }

  protected isRubricExpanded(id: string): boolean {
    return this.expandedRubrics().has(id);
  }

  protected togglePoste(posteId: string, event?: Event): void {
    if (event) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.closest('input'))) {
        return;
      }
    }
    this.expandedPostes.update((prev) => {
      const next = new Set(prev);
      if (next.has(posteId)) {
        next.delete(posteId);
      } else {
        next.add(posteId);
      }
      return next;
    });
  }

  protected isPosteExpanded(id: string): boolean {
    return this.expandedPostes().has(id);
  }

  protected toggleExpandAll(): void {
    const allIds = ALL_RUBRICS.map((r) => r.id);
    const currentlyExpanded = this.expandedRubrics().size;
    if (currentlyExpanded < allIds.length) {
      this.expandedRubrics.set(new Set(allIds));
    } else {
      this.expandedRubrics.set(new Set());
      this.expandedPostes.set(new Set());
    }
  }

  protected toggleSimulation(): void {
    const next = !this.simulationMode();
    this.simulationMode.set(next);
    if (next && this.expandedRubrics().size === 0) {
      this.expandedRubrics.set(new Set(ALL_RUBRICS.map((r) => r.id)));
    }
    if (!next && this.hasOverrides()) {
      this.toast.show('Mode simulation terminé — vos ajustements restent actifs.', 'info');
    }
  }

  protected resetSimulation(): void {
    this.simOverrides.set({});
    this.toast.show('Valeurs comptables initiales restaurées.', 'success', 'check');
  }

  protected updatePosteGross(posteId: string, rawVal: string | number): void {
    const parsed = Number(rawVal);
    const val = Number.isFinite(parsed) ? parsed : 0;
    this.simOverrides.update((prev) => ({
      ...prev,
      [posteId]: { ...prev[posteId], gross: val },
    }));
  }

  protected updatePosteAmort(posteId: string, rawVal: string | number): void {
    const parsed = Number(rawVal);
    const val = Number.isFinite(parsed) ? parsed : 0;
    this.simOverrides.update((prev) => ({
      ...prev,
      [posteId]: { ...prev[posteId], amort: val },
    }));
  }

  protected entriesForAccount(accountCode: string): readonly SubEntryPreview[] {
    return this.fin
      .journal()
      .filter((line) => line.account.startsWith(accountCode) || accountCode.startsWith(line.account))
      .slice(0, 5)
      .map((line) => ({
        date: line.date,
        entry: line.entry,
        label: line.label,
        debit: line.debit,
        credit: line.credit,
      }));
  }

  // ---------- Formatting Helpers ----------
  protected fmtMillionsCompact(value: number): string {
    if (value === 0) return '0';
    const m = value / 1_000_000;
    const isInt = Math.abs(m - Math.round(m)) < 0.05;
    const formatted = m.toLocaleString('fr-FR', {
      minimumFractionDigits: isInt ? 0 : 1,
      maximumFractionDigits: isInt ? 0 : 1,
    });
    return `${formatted}M`;
  }

  protected fmtMillionsTwo(value: number): string {
    const m = value / 1_000_000;
    return `${m.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} M`;
  }

  protected fmtFcfaOrDash(value: number): string {
    if (Math.abs(value) < 0.5) return '–';
    return Math.round(value).toLocaleString('fr-FR');
  }

  protected fmtAmortOrDash(value: number): string {
    if (Math.abs(value) < 0.5) return '–';
    return `(${Math.round(Math.abs(value)).toLocaleString('fr-FR')})`;
  }

  protected fmtSignedFcfa(value: number): string {
    const rounded = Math.round(value);
    const absStr = Math.abs(rounded).toLocaleString('fr-FR');
    if (rounded > 0) return `+ ${absStr} FCFA`;
    if (rounded < 0) return `- ${absStr} FCFA`;
    return `0 FCFA`;
  }

  protected barWidthPct(value: number, max: number): number {
    if (max <= 0 || value === 0) return 4;
    return Math.max(4, Math.min(100, (Math.abs(value) / max) * 100));
  }
}
