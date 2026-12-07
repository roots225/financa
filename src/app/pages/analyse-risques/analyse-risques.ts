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
  BilanSide,
  ComputedPoste,
  ComputedRubric,
  EnrichedBilanPayload,
  EnrichedBilanRubric,
  FALLBACK_ENRICHED_BILAN,
  parseEnrichedAnalysisPayload,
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
  protected readonly selectedRubricId = signal<string>('ai-corp');
  protected readonly simulationMode = signal<boolean>(false);

  // Expanded rubriques & postes
  protected readonly expandedRubrics = signal<ReadonlySet<string>>(new Set<string>());
  protected readonly expandedPostes = signal<ReadonlySet<string>>(new Set<string>());

  // Enriched Analysis API payload
  protected readonly enrichedData = signal<EnrichedBilanPayload>(FALLBACK_ENRICHED_BILAN);
  protected readonly isLoading = signal<boolean>(false);

  // Simulation overrides keyed by sub id (e.g. 'a224', 'p101')
  protected readonly simOverrides = signal<Record<string, SimOverride>>({});

  // ---------- Vision Banquier (Retraitements) inputs ----------
  protected readonly creditBail = signal<number>(0);
  protected readonly effetsEscomptes = signal<number>(0);
  protected readonly ccaBloques = signal<number>(0);
  protected readonly nonValeurs = signal<number>(0);
  protected readonly dividendes = signal<number>(0);

  constructor() {
    // Hydrate immediately if FinanceService already fetched enriched-analysis
    effect(() => {
      const cached = this.fin.enrichedAnalysisReport();
      const parsed = parseEnrichedAnalysisPayload(cached);
      if (parsed) {
        this.enrichedData.set(parsed);
      }
    });

    // Fetch fresh /api/reports/enriched-analysis/ whenever company or fiscal year changes
    if (this.isBrowser) {
      effect(() => {
        const company = this.fin.activeCompany();
        const fy = this.fin.activeFiscalYear();
        if (company?.id) {
          this.simOverrides.set({});
          this.loadEnrichedAnalysis(company.id, fy?.id);
        }
      });
    }
  }

  private loadEnrichedAnalysis(companyId: string, fiscalYearId?: string): void {
    this.isLoading.set(true);
    const params: Record<string, string> = { company_id: companyId };
    if (fiscalYearId) {
      params['fiscal_year_id'] = fiscalYearId;
    }

    this.reportsApi
      .enrichedAnalysisRetrieve(params)
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        this.isLoading.set(false);
        const parsed = parseEnrichedAnalysisPayload(res);
        if (parsed) {
          this.enrichedData.set(parsed);
          // Ensure selectedRubricId points to a valid rubric
          const allIds = [...parsed.actif, ...parsed.passif].map((r) => r.id);
          if (!allIds.includes(this.selectedRubricId()) && allIds.length > 0) {
            const firstNonZero = parsed.actif.find((r) =>
              r.subs.some((s) => s.net !== 0 || s.brut !== 0),
            );
            this.selectedRubricId.set(firstNonZero?.id ?? parsed.actif[0]?.id ?? allIds[0]);
          }
        }
      });
  }

  // ---------- Computed Balance Sheet Tree ----------
  private computeRubrics(
    rubrics: readonly EnrichedBilanRubric[],
    totalSide: number,
  ): ComputedRubric[] {
    const overrides = this.simOverrides();
    return rubrics.map((rub) => {
      const postes: ComputedPoste[] = rub.subs.map((sub) => {
        const ov = overrides[sub.id];
        const brut = ov?.gross !== undefined ? ov.gross : sub.brut;
        const amor = rub.side === 'actif' ? (ov?.amort !== undefined ? ov.amort : sub.amor) : 0;
        const net =
          rub.side === 'actif'
            ? ov?.gross !== undefined || ov?.amort !== undefined
              ? brut - amor
              : sub.net
            : brut;
        return {
          ...sub,
          side: rub.side,
          rubricId: rub.id,
          brut,
          amor,
          net,
          pct: totalSide > 0 ? (net / totalSide) * 100 : 0,
        };
      });
      const gross = postes.reduce((s, p) => s + p.brut, 0);
      const amort = postes.reduce((s, p) => s + p.amor, 0);
      const net = postes.reduce((s, p) => s + p.net, 0);
      return {
        id: rub.id,
        code: rub.num,
        label: rub.lb,
        color: rub.color,
        side: rub.side,
        gross,
        amort,
        net,
        pct: totalSide > 0 ? (net / totalSide) * 100 : 0,
        postes,
      };
    });
  }

  protected readonly totalActifGross = computed(() => {
    const overrides = this.simOverrides();
    return this.enrichedData().actif.reduce(
      (sum, rub) =>
        sum +
        rub.subs.reduce((s, sub) => {
          const ov = overrides[sub.id];
          return s + (ov?.gross !== undefined ? ov.gross : sub.brut);
        }, 0),
      0,
    );
  });

  protected readonly totalActifAmort = computed(() => {
    const overrides = this.simOverrides();
    return this.enrichedData().actif.reduce(
      (sum, rub) =>
        sum +
        rub.subs.reduce((s, sub) => {
          const ov = overrides[sub.id];
          return s + (ov?.amort !== undefined ? ov.amort : sub.amor);
        }, 0),
      0,
    );
  });

  protected readonly totalActifNet = computed(() => {
    const overrides = this.simOverrides();
    return this.enrichedData().actif.reduce(
      (sum, rub) =>
        sum +
        rub.subs.reduce((s, sub) => {
          const ov = overrides[sub.id];
          if (ov?.gross !== undefined || ov?.amort !== undefined) {
            const brut = ov.gross !== undefined ? ov.gross : sub.brut;
            const amor = ov.amort !== undefined ? ov.amort : sub.amor;
            return s + (brut - amor);
          }
          return s + sub.net;
        }, 0),
      0,
    );
  });

  protected readonly totalPassif = computed(() => {
    const overrides = this.simOverrides();
    return this.enrichedData().passif.reduce(
      (sum, rub) =>
        sum +
        rub.subs.reduce((s, sub) => {
          const ov = overrides[sub.id];
          return s + (ov?.gross !== undefined ? ov.gross : sub.net);
        }, 0),
      0,
    );
  });

  protected readonly balanceGap = computed(() => Math.round(this.totalActifNet() - this.totalPassif()));
  protected readonly isBalanced = computed(() => Math.abs(this.balanceGap()) < 1);

  protected readonly actifRubrics = computed(() =>
    this.computeRubrics(this.enrichedData().actif, this.totalActifNet()),
  );

  protected readonly passifRubrics = computed(() =>
    this.computeRubrics(this.enrichedData().passif, this.totalPassif()),
  );

  protected readonly hasOverrides = computed(() => Object.keys(this.simOverrides()).length > 0);

  // ---------- High-level Aggregates ----------
  protected readonly actifImmobiliseNet = computed(() =>
    this.actifRubrics()
      .filter((r) => r.id.startsWith('ai-'))
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly actifImmobiliseBrut = computed(() =>
    this.actifRubrics()
      .filter((r) => r.id.startsWith('ai-'))
      .reduce((s, r) => s + r.gross, 0),
  );

  protected readonly actifImmobiliseAmort = computed(() =>
    this.actifRubrics()
      .filter((r) => r.id.startsWith('ai-'))
      .reduce((s, r) => s + r.amort, 0),
  );

  protected readonly actifCirculantNet = computed(() =>
    this.actifRubrics()
      .filter((r) => r.id.startsWith('ac-'))
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly tresorerieActif = computed(() =>
    this.actifRubrics()
      .filter((r) => r.id.startsWith('tre-'))
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly capitauxPropres = computed(() =>
    this.passifRubrics()
      .filter((r) => r.id === 'fp-cap')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly provisions = computed(() =>
    this.passifRubrics()
      .filter((r) => r.id === 'fp-prov')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly dettesFinancieres = computed(() =>
    this.passifRubrics()
      .filter((r) => r.id === 'det-fin')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly dettesCirculantes = computed(() =>
    this.passifRubrics()
      .filter((r) => r.id === 'det-court')
      .reduce((s, r) => s + r.net, 0),
  );

  protected readonly tresoreriePassif = computed(() =>
    this.passifRubrics()
      .filter((r) => r.id === 'tre-pass')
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
    const nonZero = rub.postes.filter((p) => p.net !== 0 || p.brut !== 0 || p.amor !== 0);
    return nonZero.length > 0 ? nonZero : rub.postes;
  });

  protected readonly maxSelectedPosteAbs = computed(() => {
    const vals = this.selectedRubricPostes().map((p) => Math.abs(p.net));
    return Math.max(1, ...vals);
  });

  // ---------- TAB 2: Équilibre financier, Ratios BCEAO & Bilan Retraité ----------
  private findSubNet(subId: string): number {
    for (const rub of [...this.actifRubrics(), ...this.passifRubrics()]) {
      const found = rub.postes.find((p) => p.id === subId);
      if (found) return found.net;
    }
    return 0;
  }

  protected readonly fondsRoulement = computed(
    () => this.ressourcesStables() - this.actifImmobiliseNet(),
  );

  protected readonly bfrTotal = computed(
    () => this.actifCirculantNet() - this.dettesCirculantes(),
  );

  protected readonly bfrExploitation = computed(() => {
    const stocks = this.actifRubrics().find((r) => r.id === 'ac-stock')?.net ?? 0;
    const clients = this.findSubNet('a411');
    const fournisseurs = this.findSubNet('p401');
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
    const creances = this.actifRubrics().find((r) => r.id === 'ac-crean')?.net ?? 0;
    return denom > 0 ? (creances + this.tresorerieActif()) / denom : 0;
  });

  protected readonly liquiditeImmediate = computed(() => {
    const denom = this.passifCirculantEtTreso();
    return denom > 0 ? this.tresorerieActif() / denom : 0;
  });

  protected readonly crRef = computed(() => this.enrichedData().crReference);

  protected readonly netIncome = computed(() => {
    const fromBilan = this.findSubNet('p131');
    return fromBilan !== 0 || this.simOverrides()['p131'] !== undefined
      ? fromBilan
      : this.crRef().rn;
  });

  protected readonly revenue = computed(() => this.crRef().ca);

  protected readonly caf = computed(() => {
    const ref = this.crRef();
    if (this.simOverrides()['p131'] === undefined && ref.cf !== 0) {
      return ref.cf;
    }
    return this.netIncome() + ref.dot;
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
    const maxVal = Math.max(0.01, rs, fr, tn, afterBfre, Math.abs(rs), Math.abs(fr), Math.abs(tn));

    const hasAnyValue =
      rs !== 0 || immo !== 0 || fr !== 0 || bfre !== 0 || bfrhe !== 0 || tn !== 0;

    const pct = (v: number) => (hasAnyValue ? Math.max(0, Math.min(100, (v / maxVal) * 100)) : 0);
    const fmtM = (v: number, forceSign = false) => {
      const formatted = Math.abs(v).toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      if (v < 0) return `-${formatted} M`;
      return forceSign && v > 0 ? `+${formatted} M` : `${formatted} M`;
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
        widthPct: immo !== 0 ? Math.max(2, pct(Math.abs(immo))) : 0,
        color: '#ef4444',
        valueLabel: fmtM(immoImpact),
        valueColor: immo !== 0 ? '#dc2626' : '#64748b',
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
        widthPct: bfre !== 0 ? Math.max(2, pct(Math.abs(bfre))) : 0,
        color: bfreImpact < 0 ? '#ef4444' : '#22a06b',
        valueLabel: fmtM(bfreImpact, true),
        valueColor: bfreImpact < 0 ? '#dc2626' : bfreImpact > 0 ? '#15803d' : '#64748b',
      },
      {
        label: 'BFR hors exploitation',
        bold: false,
        startPct: pct(Math.min(afterBfre, tn)),
        widthPct: bfrhe !== 0 ? Math.max(2, pct(Math.abs(bfrhe))) : 0,
        color: bfrheImpact >= 0 ? '#22a06b' : '#ef4444',
        valueLabel: fmtM(bfrheImpact, true),
        valueColor: bfrheImpact > 0 ? '#15803d' : bfrheImpact < 0 ? '#dc2626' : '#64748b',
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

    const stocks = this.actifRubrics().find((r) => r.id === 'ac-stock')?.net ?? 0;
    const clients = this.findSubNet('a411');
    const fournisseurs = this.findSubNet('p401');
    const ref = this.crRef();
    const rev = ref.ca;
    const achats = ref.achats;
    const achatsEtServ = ref.achats + ref.ext;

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
    const allIds = [...this.actifRubrics(), ...this.passifRubrics()].map((r) => r.id);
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
      const allIds = [...this.actifRubrics(), ...this.passifRubrics()].map((r) => r.id);
      this.expandedRubrics.set(new Set(allIds));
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

  // ---------- Formatting Helpers ----------
  protected badgeBgFor(hex: string): string {
    return `${hex}1f`;
  }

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
