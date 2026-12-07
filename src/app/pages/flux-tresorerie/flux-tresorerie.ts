import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { ReportsApiService } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { FORMAT_PIPES } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';

export type FluxTab = 'tft' | 'analyse';

export type FxLineKey =
  | 'var_crean'
  | 'var_stock'
  | 'var_fourn'
  | 'var_autre_ct'
  | 'acq_corp'
  | 'acq_fin'
  | 'cess_corp'
  | 'cess_fin'
  | 'aug_cap'
  | 'empr_new'
  | 'remb_empr'
  | 'div_payes';

export interface FluxDetailItem {
  readonly date: string;
  readonly piece: string;
  readonly compte: string;
  readonly libelle: string;
  readonly montant: number;
}

export interface MonthlyCashPoint {
  readonly month: string;
  readonly delta: number;
  readonly closingCash: number;
  readonly ca: number;
  readonly rn: number;
  readonly dot: number;
  readonly is: number;
  readonly chargesTotal: number;
}

export interface FluxCrData {
  readonly rn: number;
  readonly amort: number;
  readonly prov: number;
  readonly rep: number;
  readonly ca: number;
  readonly ebe: number;
  readonly cf: number;
  readonly df: number;
  readonly tresBilan: number;
}

export interface FluxFxData {
  readonly var_crean: number;
  readonly var_stock: number;
  readonly var_fourn: number;
  readonly var_autre_ct: number;
  readonly acq_corp: number;
  readonly acq_fin: number;
  readonly cess_corp: number;
  readonly cess_fin: number;
  readonly aug_cap: number;
  readonly empr_new: number;
  readonly remb_empr: number;
  readonly div_payes: number;
  readonly tres_deb: number;
}

export interface FluxTresoreriePayload {
  readonly cr: FluxCrData;
  readonly fx: FluxFxData;
  readonly fxDetails: Record<FxLineKey, readonly FluxDetailItem[]>;
  readonly monthlyProfile: readonly MonthlyCashPoint[];
}

export interface FluxLineRow {
  readonly key: FxLineKey;
  readonly label: string;
  readonly emptyMessage: string;
  readonly value: number;
  readonly details: readonly FluxDetailItem[];
}

function toNum(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'string') {
    const n = Number(v.replace(/\s+/g, '').replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function asRec(v: unknown): Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
}

const DEFAULT_MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

const EMPTY_FX_DETAILS: Record<FxLineKey, readonly FluxDetailItem[]> = {
  var_crean: [],
  var_stock: [],
  var_fourn: [],
  var_autre_ct: [],
  acq_corp: [],
  acq_fin: [],
  cess_corp: [],
  cess_fin: [],
  aug_cap: [],
  empr_new: [],
  remb_empr: [],
  div_payes: [],
};

const EMPTY_FLUX_PAYLOAD: FluxTresoreriePayload = {
  cr: { rn: 0, amort: 0, prov: 0, rep: 0, ca: 0, ebe: 0, cf: 0, df: 0, tresBilan: 0 },
  fx: {
    var_crean: 0,
    var_stock: 0,
    var_fourn: 0,
    var_autre_ct: 0,
    acq_corp: 0,
    acq_fin: 0,
    cess_corp: 0,
    cess_fin: 0,
    aug_cap: 0,
    empr_new: 0,
    remb_empr: 0,
    div_payes: 0,
    tres_deb: 0,
  },
  fxDetails: EMPTY_FX_DETAILS,
  monthlyProfile: DEFAULT_MONTHS.map((m) => ({
    month: m,
    delta: 0,
    closingCash: 0,
    ca: 0,
    rn: 0,
    dot: 0,
    is: 0,
    chargesTotal: 0,
  })),
};

function parseDetailList(raw: unknown): FluxDetailItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const r = asRec(item);
    return {
      date: String(r['date'] ?? r['entry_date'] ?? r['dt'] ?? '').trim(),
      piece: String(r['piece'] ?? r['entry'] ?? r['ref'] ?? r['entry_number'] ?? '').trim(),
      compte: String(r['compte'] ?? r['account'] ?? r['account_code'] ?? r['num'] ?? '').trim(),
      libelle: String(r['libelle'] ?? r['lb'] ?? r['label'] ?? r['memo'] ?? r['name'] ?? '').trim(),
      montant: toNum(r['montant'] ?? r['val'] ?? r['amount'] ?? r['net'] ?? r['delta']),
    };
  });
}

function parseFluxPayload(raw: Readonly<Record<string, unknown>> | null | undefined): FluxTresoreriePayload | null {
  if (!raw) return null;
  const ft = asRec(raw['flux_tresorerie']);
  if (Object.keys(ft).length === 0) return null;

  const cr = asRec(ft['cr']);
  const fx = asRec(ft['fx']);
  const fxDet = asRec(ft['fx_details']);
  const rawMonths = Array.isArray(ft['monthly_profile']) ? ft['monthly_profile'] : [];

  const fxDetails: Record<FxLineKey, readonly FluxDetailItem[]> = {
    var_crean: parseDetailList(fxDet['var_crean']),
    var_stock: parseDetailList(fxDet['var_stock']),
    var_fourn: parseDetailList(fxDet['var_fourn']),
    var_autre_ct: parseDetailList(fxDet['var_autre_ct']),
    acq_corp: parseDetailList(fxDet['acq_corp']),
    acq_fin: parseDetailList(fxDet['acq_fin']),
    cess_corp: parseDetailList(fxDet['cess_corp']),
    cess_fin: parseDetailList(fxDet['cess_fin']),
    aug_cap: parseDetailList(fxDet['aug_cap']),
    empr_new: parseDetailList(fxDet['empr_new']),
    remb_empr: parseDetailList(fxDet['remb_empr']),
    div_payes: parseDetailList(fxDet['div_payes']),
  };

  const monthlyProfile: MonthlyCashPoint[] =
    rawMonths.length > 0
      ? rawMonths.map((entry, idx) => {
          const m = asRec(entry);
          return {
            month: String(m['month'] ?? DEFAULT_MONTHS[idx] ?? `M${idx + 1}`),
            delta: toNum(m['delta']),
            closingCash: toNum(m['closing_cash']),
            ca: toNum(m['ca']),
            rn: toNum(m['rn']),
            dot: toNum(m['dot']),
            is: toNum(m['is']),
            chargesTotal: toNum(m['charges_total']),
          };
        })
      : EMPTY_FLUX_PAYLOAD.monthlyProfile.slice();

  return {
    cr: {
      rn: toNum(cr['rn']),
      amort: toNum(cr['amort']),
      prov: toNum(cr['prov']),
      rep: toNum(cr['rep']),
      ca: toNum(cr['ca']),
      ebe: toNum(cr['ebe']),
      cf: toNum(cr['cf']),
      df: toNum(cr['df']),
      tresBilan: toNum(cr['tres_bilan']),
    },
    fx: {
      var_crean: toNum(fx['var_crean']),
      var_stock: toNum(fx['var_stock']),
      var_fourn: toNum(fx['var_fourn']),
      var_autre_ct: toNum(fx['var_autre_ct']),
      acq_corp: toNum(fx['acq_corp']),
      acq_fin: toNum(fx['acq_fin']),
      cess_corp: toNum(fx['cess_corp']),
      cess_fin: toNum(fx['cess_fin']),
      aug_cap: toNum(fx['aug_cap']),
      empr_new: toNum(fx['empr_new']),
      remb_empr: toNum(fx['remb_empr']),
      div_payes: toNum(fx['div_payes']),
      tres_deb: toNum(fx['tres_deb']),
    },
    fxDetails,
    monthlyProfile,
  };
}

@Component({
  selector: 'app-flux-tresorerie',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, ...FORMAT_PIPES],
  templateUrl: './flux-tresorerie.html',
})
export class FluxTresoreriePage {
  protected readonly fin = inject(FinanceService);
  private readonly reportsApi = inject(ReportsApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // ---------- View State ----------
  protected readonly activeTab = signal<FluxTab>('tft');
  protected readonly isLoading = signal<boolean>(false);
  protected readonly simulationMode = signal<boolean>(false);
  protected readonly expandedLines = signal<ReadonlySet<FxLineKey>>(new Set<FxLineKey>());

  // API payload
  protected readonly fluxData = signal<FluxTresoreriePayload>(EMPTY_FLUX_PAYLOAD);

  // Simulation overrides for fx lines
  protected readonly fxOverrides = signal<Partial<Record<FxLineKey, number>>>({});

  // What-If Stress-Test Sliders
  protected readonly dsoDeltaDays = signal<number>(0);
  protected readonly dpoDeltaDays = signal<number>(0);
  protected readonly extraCapex = signal<number>(0);

  constructor() {
    effect(() => {
      const cached = this.fin.enrichedAnalysisReport();
      const parsed = parseFluxPayload(cached);
      if (parsed) {
        this.fluxData.set(parsed);
      }
    });

    if (this.isBrowser) {
      effect(() => {
        const company = this.fin.activeCompany();
        const fy = this.fin.activeFiscalYear();
        if (company?.id) {
          this.fxOverrides.set({});
          this.loadFluxData(company.id, fy?.id);
        }
      });
    }
  }

  private loadFluxData(companyId: string, fiscalYearId?: string): void {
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
        const parsed = parseFluxPayload(res);
        if (parsed) {
          this.fluxData.set(parsed);
        }
      });
  }

  protected readonly hasOverrides = computed(() => Object.keys(this.fxOverrides()).length > 0);

  private fxVal(key: FxLineKey): number {
    const ov = this.fxOverrides()[key];
    return ov !== undefined ? ov : this.fluxData().fx[key];
  }

  // ---------- Core TFT Aggregates ----------
  protected readonly resultatNet = computed(() => this.fluxData().cr.rn);
  protected readonly dotationsNettes = computed(() => {
    const c = this.fluxData().cr;
    return c.amort + c.prov - c.rep;
  });

  protected readonly caf = computed(() => {
    const c = this.fluxData().cr;
    return c.cf !== 0 ? c.cf : this.resultatNet() + this.dotationsNettes();
  });

  protected readonly exploitationLines = computed<readonly FluxLineRow[]>(() => {
    const det = this.fluxData().fxDetails;
    return [
      {
        key: 'var_crean',
        label: 'Variation des créances clients et fiscales (41, 445)',
        emptyMessage: 'Aucun mouvement de variation sur cette ligne.',
        value: this.fxVal('var_crean'),
        details: det.var_crean,
      },
      {
        key: 'var_stock',
        label: 'Variation des stocks (31–39)',
        emptyMessage: 'Aucun mouvement de variation sur cette ligne.',
        value: this.fxVal('var_stock'),
        details: det.var_stock,
      },
      {
        key: 'var_fourn',
        label: 'Variation des dettes fournisseurs (40)',
        emptyMessage: 'Aucun mouvement de variation sur cette ligne.',
        value: this.fxVal('var_fourn'),
        details: det.var_fourn,
      },
      {
        key: 'var_autre_ct',
        label: 'Variation des autres dettes fiscales & sociales (42–44)',
        emptyMessage: 'Aucun mouvement de variation sur cette ligne.',
        value: this.fxVal('var_autre_ct'),
        details: det.var_autre_ct,
      },
    ];
  });

  protected readonly variationBfr = computed(() =>
    this.exploitationLines().reduce((s, l) => s + l.value, 0),
  );

  protected readonly totalFluxExploitation = computed(
    () => this.caf() + this.variationBfr(),
  );

  protected readonly investissementLines = computed<readonly FluxLineRow[]>(() => {
    const det = this.fluxData().fxDetails;
    const rows: FluxLineRow[] = [
      {
        key: 'acq_corp',
        label: "Acquisitions d'immobilisations incorporelles et corporelles (20–24)",
        emptyMessage: 'Aucune acquisition sur cette rubrique.',
        value: this.fxVal('acq_corp'),
        details: det.acq_corp,
      },
      {
        key: 'acq_fin',
        label: "Acquisitions d'immobilisations financières (25–27)",
        emptyMessage: 'Aucune acquisition sur cette rubrique.',
        value: this.fxVal('acq_fin'),
        details: det.acq_fin,
      },
    ];
    if (this.fxVal('cess_corp') !== 0 || this.simulationMode()) {
      rows.push({
        key: 'cess_corp',
        label: "Cessions d'immobilisations incorporelles et corporelles",
        emptyMessage: 'Aucune cession sur cette rubrique.',
        value: this.fxVal('cess_corp'),
        details: det.cess_corp,
      });
    }
    if (this.fxVal('cess_fin') !== 0 || this.simulationMode()) {
      rows.push({
        key: 'cess_fin',
        label: "Cessions d'immobilisations financières",
        emptyMessage: 'Aucune cession sur cette rubrique.',
        value: this.fxVal('cess_fin'),
        details: det.cess_fin,
      });
    }
    return rows;
  });

  protected readonly totalFluxInvestissement = computed(() =>
    this.investissementLines().reduce((s, l) => s + l.value, 0),
  );

  protected readonly financementLines = computed<readonly FluxLineRow[]>(() => {
    const det = this.fluxData().fxDetails;
    return [
      {
        key: 'aug_cap',
        label: 'Apports en capital (101)',
        emptyMessage: 'Aucun mouvement sur cette rubrique.',
        value: this.fxVal('aug_cap'),
        details: det.aug_cap,
      },
      {
        key: 'empr_new',
        label: 'Nouveaux emprunts financiers (16)',
        emptyMessage: 'Aucun mouvement sur cette rubrique.',
        value: this.fxVal('empr_new'),
        details: det.empr_new,
      },
      {
        key: 'remb_empr',
        label: "Remboursements d'emprunts (16)",
        emptyMessage: 'Aucun mouvement sur cette rubrique.',
        value: this.fxVal('remb_empr'),
        details: det.remb_empr,
      },
      {
        key: 'div_payes',
        label: 'Dividendes versés aux associés (121 / 465)',
        emptyMessage: 'Aucun mouvement sur cette rubrique.',
        value: this.fxVal('div_payes'),
        details: det.div_payes,
      },
    ];
  });

  protected readonly totalFluxFinancement = computed(() =>
    this.financementLines().reduce((s, l) => s + l.value, 0),
  );

  protected readonly tresorerieOuverture = computed(() => this.fluxData().fx.tres_deb);

  protected readonly variationTresorerie = computed(
    () =>
      this.totalFluxExploitation() +
      this.totalFluxInvestissement() +
      this.totalFluxFinancement(),
  );

  protected readonly tresorerieCloture = computed(
    () => this.tresorerieOuverture() + this.variationTresorerie(),
  );

  // ---------- What-If Stress-Test Simulator ----------
  protected readonly dsoCashImpact = computed(() => {
    const ca = this.fluxData().cr.ca;
    return Math.round(-(ca / 365) * this.dsoDeltaDays());
  });

  protected readonly dpoCashImpact = computed(() => {
    const totalCharges = this.fluxData().monthlyProfile.reduce((s, m) => s + m.chargesTotal, 0);
    const base = totalCharges > 0 ? totalCharges : this.fluxData().cr.ca * 0.6;
    return Math.round((base / 365) * this.dpoDeltaDays());
  });

  protected readonly capexCashImpact = computed(() => -Math.abs(this.extraCapex()));

  protected readonly whatIfNetImpact = computed(
    () => this.dsoCashImpact() + this.dpoCashImpact() + this.capexCashImpact(),
  );

  protected readonly freeCashFlow = computed(
    () => this.totalFluxExploitation() + this.totalFluxInvestissement(),
  );

  protected readonly simulatedFreeCashFlow = computed(
    () => this.freeCashFlow() + this.whatIfNetImpact(),
  );

  protected readonly simulatedClosingCash = computed(
    () => this.tresorerieCloture() + this.whatIfNetImpact(),
  );

  // ---------- TAB 2: Signature Cash-Flow & Monthly Safety Profile ----------
  protected readonly cashSignature = computed(() => {
    const sign = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '0');
    const a = this.totalFluxExploitation();
    const b = this.totalFluxInvestissement();
    const c = this.totalFluxFinancement();

    let title = 'Activité neutre / en démarrage';
    let diagnosis =
      "Aucun flux de trésorerie significatif n'est encore enregistré sur l'exercice. Utilisez le mode simulation ou enregistrez vos premières écritures pour activer le diagnostic.";
    let tone: 'emerald' | 'blue' | 'amber' | 'red' = 'blue';

    if (a > 0 && b <= 0 && c <= 0) {
      title = 'Entreprise mature & autofinancée (+ / − / −)';
      diagnosis =
        "L'exploitation génère suffisamment de cash pour autofinancer les investissements et rembourser la dette ou rémunérer les associés.";
      tone = 'emerald';
    } else if (a > 0 && b < 0 && c > 0) {
      title = 'Croissance soutenue (+ / − / +)';
      diagnosis =
        "L'exploitation est excédentaire et complétée par des financements externes pour accélérer le rythme d'investissement (CAPEX).";
      tone = 'blue';
    } else if (a > 0 && b >= 0 && c >= 0) {
      title = 'Accumulation de trésorerie (+ / + / +)';
      diagnosis =
        "La société accumule des liquidités via son activité, des cessions ou des apports. Opportunité d'investissement ou de placement.";
      tone = 'emerald';
    } else if (a < 0 && c > 0) {
      title = 'Phase de lancement ou tension exploitation (− / · / +)';
      diagnosis =
        "L'exploitation consomme de la trésorerie, compensée par des apports ou emprunts. Surveiller le BFR et le point mort mensuel.";
      tone = 'amber';
    } else if (a < 0 && c <= 0) {
      title = 'Alerte liquidité (− / · / −)';
      diagnosis =
        'Flux opérationnels négatifs sans soutien financier externe : risque de tension de trésorerie à court terme.';
      tone = 'red';
    }

    return {
      code: `${sign(a)} / ${sign(b)} / ${sign(c)}`,
      aSign: sign(a),
      bSign: sign(b),
      cSign: sign(c),
      title,
      diagnosis,
      tone,
    };
  });

  protected readonly cashConversionRate = computed(() => {
    const ebe = this.fluxData().cr.ebe;
    return ebe > 0 ? (this.totalFluxExploitation() / ebe) * 100 : 0;
  });

  protected readonly monthlySafetyThreshold = computed(() => {
    const months = this.fluxData().monthlyProfile;
    const totalCharges = months.reduce((s, m) => s + m.chargesTotal, 0);
    return Math.round(totalCharges / 12);
  });

  protected readonly cashAutonomyMonths = computed(() => {
    const burn = this.monthlySafetyThreshold();
    const cash = this.tresorerieCloture();
    return burn > 0 && cash > 0 ? cash / burn : 0;
  });

  protected readonly maxMonthlyAbs = computed(() => {
    const vals = this.fluxData().monthlyProfile.flatMap((m) => [
      Math.abs(m.closingCash),
      Math.abs(m.delta),
    ]);
    return Math.max(1, ...vals);
  });

  // ---------- Interactions ----------
  protected setTab(tab: FluxTab): void {
    this.activeTab.set(tab);
  }

  protected toggleLine(key: FxLineKey, event?: Event): void {
    if (event) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.closest('input'))) {
        return;
      }
    }
    this.expandedLines.update((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  protected isLineExpanded(key: FxLineKey): boolean {
    return this.expandedLines().has(key);
  }

  protected toggleSimulation(): void {
    const next = !this.simulationMode();
    this.simulationMode.set(next);
    if (!next && this.hasOverrides()) {
      this.toast.show('Mode simulation terminé — vos ajustements restent actifs.', 'info');
    }
  }

  protected updateFxLine(key: FxLineKey, rawVal: string | number): void {
    const parsed = Number(rawVal);
    const val = Number.isFinite(parsed) ? parsed : 0;
    this.fxOverrides.update((prev) => ({ ...prev, [key]: val }));
  }

  protected resetSimulation(): void {
    this.fxOverrides.set({});
    this.dsoDeltaDays.set(0);
    this.dpoDeltaDays.set(0);
    this.extraCapex.set(0);
    this.toast.show('Flux comptables initiaux restaurés.', 'success', 'check');
  }

  // ---------- Formatting Helpers ----------
  protected fmtCompact(value: number): string {
    if (Math.abs(value) < 0.5) return '0';
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    if (abs >= 1_000_000) {
      const m = abs / 1_000_000;
      const isInt = Math.abs(m - Math.round(m)) < 0.05;
      return `${sign}${m.toLocaleString('fr-FR', {
        minimumFractionDigits: isInt ? 0 : 1,
        maximumFractionDigits: isInt ? 0 : 1,
      })}M`;
    }
    if (abs >= 1_000) {
      return `${sign}${Math.round(abs / 1_000).toLocaleString('fr-FR')}k`;
    }
    return `${sign}${Math.round(abs).toLocaleString('fr-FR')}`;
  }

  protected fmtSignedShort(value: number): string {
    if (Math.abs(value) < 0.5) return '0 F';
    const sign = value > 0 ? '+' : '';
    return `${sign}${this.fmtCompact(value)} F`;
  }

  protected monthBarHeight(value: number): number {
    const max = this.maxMonthlyAbs();
    if (value === 0 || max <= 0) return 4;
    return Math.max(6, Math.min(100, (Math.abs(value) / max) * 100));
  }
}
