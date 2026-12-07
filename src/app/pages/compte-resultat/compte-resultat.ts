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
  CR_MONTHS,
  ComputedCrRubric,
  ComputedCrSub,
  CrRubric,
  CrSide,
  EnrichedCrPayload,
  FALLBACK_ENRICHED_CR,
  parseEnrichedCrPayload,
  zeroMonths,
} from './compte-resultat.model';

export type CrActiveTab = 'conso' | 'sig';

export interface CascadeRow {
  readonly label: string;
  readonly shortLabel: string;
  readonly value: number;
  readonly isSubtotal: boolean;
  readonly isDelta: boolean;
  readonly pctCa: number | null;
  readonly startPct: number;
  readonly widthPct: number;
  readonly barColor: string;
}

export interface SigMatrixRow {
  readonly key: string;
  readonly label: string;
  readonly months: readonly number[];
  readonly annual: number;
  readonly pctCa: number | null;
  readonly rowClass: string;
  readonly labelClass: string;
  readonly annualClass: string;
}

@Component({
  selector: 'app-compte-resultat',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, ...FORMAT_PIPES],
  templateUrl: './compte-resultat.html',
})
export class CompteResultatPage {
  protected readonly fin = inject(FinanceService);
  private readonly reportsApi = inject(ReportsApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly monthsMeta = CR_MONTHS;

  // ---------- Navigation & UI State ----------
  protected readonly activeTab = signal<CrActiveTab>('conso');
  protected readonly selectedSide = signal<CrSide>('charges');
  protected readonly selectedMonth = signal<number>(11); // Déc by default (matches screenshot)
  protected readonly selectedRubricId = signal<string>('c66'); // 66 Charges de personnel
  protected readonly cascadePeriod = signal<number | 'year'>('year');
  protected readonly simulationMode = signal<boolean>(false);
  protected readonly fixedCostsSharePct = signal<number>(65);

  // Expanded rubriques & sous-comptes (66 and 70 open by default as in screenshots)
  protected readonly expandedRubrics = signal<ReadonlySet<string>>(new Set(['c66', 'p70']));
  protected readonly expandedSubs = signal<ReadonlySet<string>>(new Set());

  // Enriched Analysis API payload
  protected readonly enrichedData = signal<EnrichedCrPayload>(FALLBACK_ENRICHED_CR);
  protected readonly isLoading = signal<boolean>(false);

  // Simulation overrides keyed by sub.id -> { monthIndex: value }
  protected readonly simOverrides = signal<Record<string, Record<number, number>>>({});

  constructor() {
    effect(() => {
      const cached = this.fin.enrichedAnalysisReport();
      const parsed = parseEnrichedCrPayload(cached);
      if (parsed) {
        this.applyParsedPayload(parsed);
      }
    });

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

  private applyParsedPayload(parsed: EnrichedCrPayload): void {
    this.enrichedData.set(parsed);
    const allIds = [...parsed.charges, ...parsed.produits].map((r) => r.id);
    if (!allIds.includes(this.selectedRubricId()) && allIds.length > 0) {
      const personnel = parsed.charges.find((r) => r.num.startsWith('66'));
      this.selectedRubricId.set(personnel?.id ?? parsed.charges[0]?.id ?? allIds[0]);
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
        const parsed = parseEnrichedCrPayload(res);
        if (parsed) {
          this.applyParsedPayload(parsed);
        }
      });
  }

  // ---------- Computed Rubrics & Totals ----------
  private computeSideRubrics(
    rubrics: readonly CrRubric[],
    totalAnnualSide: number,
  ): ComputedCrRubric[] {
    const overrides = this.simOverrides();
    return rubrics.map((rub) => {
      const rubMonths = zeroMonths();
      const subs: ComputedCrSub[] = rub.subs.map((sub) => {
        const ov = overrides[sub.id];
        const months = sub.months.map((v, idx) => (ov && ov[idx] !== undefined ? ov[idx] : v));
        const annual = months.reduce((a, b) => a + b, 0);
        for (let i = 0; i < 12; i++) {
          rubMonths[i] += months[i];
        }
        return {
          ...sub,
          side: rub.side,
          rubricId: rub.id,
          months,
          annual,
          pct: totalAnnualSide > 0 ? (annual / totalAnnualSide) * 100 : null,
        };
      });
      const annual = rubMonths.reduce((a, b) => a + b, 0);
      return {
        id: rub.id,
        num: rub.num,
        lb: rub.lb,
        side: rub.side,
        color: rub.color,
        months: rubMonths,
        annual,
        pct: totalAnnualSide > 0 ? (annual / totalAnnualSide) * 100 : null,
        subs,
      };
    });
  }

  private sumRawSideAnnual(rubrics: readonly CrRubric[]): number {
    const overrides = this.simOverrides();
    let total = 0;
    for (const rub of rubrics) {
      for (const sub of rub.subs) {
        const ov = overrides[sub.id];
        for (let i = 0; i < 12; i++) {
          total += ov && ov[i] !== undefined ? ov[i] : sub.months[i];
        }
      }
    }
    return total;
  }

  protected readonly annualCharges = computed(() =>
    this.sumRawSideAnnual(this.enrichedData().charges),
  );

  protected readonly annualProduits = computed(() =>
    this.sumRawSideAnnual(this.enrichedData().produits),
  );

  protected readonly chargesRubrics = computed(() =>
    this.computeSideRubrics(this.enrichedData().charges, this.annualCharges()),
  );

  protected readonly produitsRubrics = computed(() =>
    this.computeSideRubrics(this.enrichedData().produits, this.annualProduits()),
  );

  protected readonly monthlyCharges = computed<readonly number[]>(() => {
    const sums = zeroMonths();
    for (const r of this.chargesRubrics()) {
      for (let i = 0; i < 12; i++) sums[i] += r.months[i];
    }
    return sums;
  });

  protected readonly monthlyProduits = computed<readonly number[]>(() => {
    const sums = zeroMonths();
    for (const r of this.produitsRubrics()) {
      for (let i = 0; i < 12; i++) sums[i] += r.months[i];
    }
    return sums;
  });

  protected readonly taxRate = computed(() => this.enrichedData().taxRate);
  protected readonly taxRatePctLabel = computed(() => Math.round(this.taxRate() * 100));

  protected readonly monthlyRao = computed<readonly number[]>(() => {
    const p = this.monthlyProduits();
    const c = this.monthlyCharges();
    return p.map((val, i) => val - c[i]);
  });

  protected readonly annualRao = computed(() => this.annualProduits() - this.annualCharges());

  protected readonly monthlyTax = computed<readonly number[]>(() => {
    const rate = this.taxRate();
    return this.monthlyRao().map((r) => (r > 0 ? Math.round(r * rate) : 0));
  });

  protected readonly annualTax = computed(() => {
    const rao = this.annualRao();
    return rao > 0 ? Math.round(rao * this.taxRate()) : 0;
  });

  protected readonly monthlyNet = computed<readonly number[]>(() => {
    const rao = this.monthlyRao();
    const tax = this.monthlyTax();
    return rao.map((r, i) => r - tax[i]);
  });

  protected readonly annualNet = computed(() => this.annualRao() - this.annualTax());

  protected readonly hasOverrides = computed(
    () => Object.keys(this.simOverrides()).length > 0,
  );

  // ---------- Helpers to query specific account groups ----------
  private sumRubricsMonths(rubrics: readonly ComputedCrRubric[], prefixes: readonly string[]): number[] {
    const out = zeroMonths();
    for (const r of rubrics) {
      if (prefixes.some((p) => r.num.startsWith(p))) {
        for (let i = 0; i < 12; i++) out[i] += r.months[i];
      }
    }
    return out;
  }

  private sumSubsMonths(rubrics: readonly ComputedCrRubric[], prefixes: readonly string[]): number[] {
    const out = zeroMonths();
    for (const r of rubrics) {
      for (const s of r.subs) {
        if (prefixes.some((p) => s.num.startsWith(p))) {
          for (let i = 0; i < 12; i++) out[i] += s.months[i];
        }
      }
    }
    return out;
  }

  private sumArr(arr: readonly number[]): number {
    return arr.reduce((a, b) => a + b, 0);
  }

  // ---------- Top 8 KPI Cards ----------
  protected readonly caMonths = computed(() =>
    this.sumRubricsMonths(this.produitsRubrics(), ['70']),
  );
  protected readonly chiffreAffaires = computed(() => this.sumArr(this.caMonths()));

  protected readonly personnelMonths = computed(() =>
    this.sumRubricsMonths(this.chargesRubrics(), ['66']),
  );
  protected readonly chargesPersonnel = computed(() => this.sumArr(this.personnelMonths()));

  protected readonly achatsMonths = computed(() =>
    this.sumRubricsMonths(this.chargesRubrics(), ['60']),
  );
  protected readonly achatsStocks = computed(() => this.sumArr(this.achatsMonths()));

  protected readonly servicesExtMonths = computed(() =>
    this.sumRubricsMonths(this.chargesRubrics(), ['61', '62', '63']),
  );
  protected readonly servicesExterieurs = computed(() => this.sumArr(this.servicesExtMonths()));

  protected readonly netMarginPct = computed<number | null>(() => {
    const ca = this.chiffreAffaires();
    return ca > 0 ? (this.annualNet() / ca) * 100 : null;
  });

  // ---------- Right Panel (Tab 1) ----------
  protected readonly selectedMonthMeta = computed(
    () => CR_MONTHS[this.selectedMonth()] ?? CR_MONTHS[11],
  );

  protected readonly activeSideMonthItems = computed(() => {
    const m = this.selectedMonth();
    const list =
      this.selectedSide() === 'charges' ? this.chargesRubrics() : this.produitsRubrics();
    const total = list.reduce((s, r) => s + Math.abs(r.months[m]), 0);
    return list
      .map((r) => ({
        id: r.id,
        num: r.num,
        lb: r.lb,
        value: r.months[m],
        pct: total > 0 ? (Math.abs(r.months[m]) / total) * 100 : 0,
      }))
      .filter((item) => Math.abs(item.value) >= 0.5)
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  });

  protected readonly activeSideMonthTotal = computed(() => {
    const m = this.selectedMonth();
    return this.selectedSide() === 'charges'
      ? this.monthlyCharges()[m]
      : this.monthlyProduits()[m];
  });

  protected readonly selectedRubric = computed<ComputedCrRubric | null>(() => {
    const id = this.selectedRubricId();
    const all = [...this.chargesRubrics(), ...this.produitsRubrics()];
    return all.find((r) => r.id === id) ?? all[0] ?? null;
  });

  protected readonly selectedRubricMaxMonth = computed(() => {
    const rub = this.selectedRubric();
    if (!rub) return 0;
    return Math.max(0, ...rub.months.map((v) => Math.abs(v)));
  });

  protected readonly selectedRubricStackedRows = computed(() => {
    const rub = this.selectedRubric();
    if (!rub) return [];
    const max = this.selectedRubricMaxMonth();
    return CR_MONTHS.map((m) => {
      const total = rub.months[m.index];
      const segments = rub.subs
        .map((s) => ({
          id: s.id,
          num: s.num,
          lb: s.lb,
          color: s.color,
          value: s.months[m.index],
          widthPct: max > 0 ? (Math.abs(s.months[m.index]) / max) * 100 : 0,
        }))
        .filter((seg) => Math.abs(seg.value) >= 0.5);
      return {
        month: m,
        total,
        segments,
      };
    });
  });

  // ---------- Tab 2: 9 SIG Matrix ----------
  protected readonly sigSeries = computed(() => {
    const charges = this.chargesRubrics();
    const produits = this.produitsRubrics();

    const c60 = this.sumRubricsMonths(charges, ['60']);
    const c601 = this.sumSubsMonths(charges, ['601']);
    const c61 = this.sumRubricsMonths(charges, ['61']);
    const c62_63 = this.sumRubricsMonths(charges, ['62', '63']);
    const c64 = this.sumRubricsMonths(charges, ['64']);
    const c65 = this.sumRubricsMonths(charges, ['65']);
    const c66 = this.sumRubricsMonths(charges, ['66']);
    const c67 = this.sumRubricsMonths(charges, ['67']);
    const c68 = this.sumRubricsMonths(charges, ['68']);
    const c69 = this.sumRubricsMonths(charges, ['69']);

    const p70 = this.sumRubricsMonths(produits, ['70']);
    const p701 = this.sumSubsMonths(produits, ['701']);
    const p71 = this.sumRubricsMonths(produits, ['71']);
    const p72 = this.sumRubricsMonths(produits, ['72']);
    const p73 = this.sumRubricsMonths(produits, ['73']);
    const p75 = this.sumRubricsMonths(produits, ['75']);
    const p77 = this.sumRubricsMonths(produits, ['77']);
    const p78 = this.sumRubricsMonths(produits, ['78']);
    const p79 = this.sumRubricsMonths(produits, ['79']);

    const ca = p70;
    const mc = p701.map((v, i) => v - c601[i]);
    const prodEx = p70.map((v, i) => v - p701[i] + p72[i] + p73[i]);
    const va = p70.map(
      (_, i) =>
        p70[i] +
        p71[i] +
        p72[i] +
        p73[i] +
        p75[i] +
        p78[i] -
        (c60[i] + c61[i] + c62_63[i] + c64[i] + c65[i]),
    );
    const ebe = va.map((v, i) => v - c66[i]);
    const rex = ebe.map((v, i) => v + p79[i] - c68[i] - c69[i]);
    const rf = p77.map((v, i) => v - c67[i]);
    const rao = rex.map((v, i) => v + rf[i]);
    const rate = this.taxRate();
    const is = rao.map((v) => (v > 0 ? Math.round(v * rate) : 0));
    const rn = rao.map((v, i) => v - is[i]);

    const autresConsos = c61.map((v, i) => v + c62_63[i] + c64[i] + c65[i] - p71[i] - p75[i] - p78[i]);
    const dotationsNettes = c68.map((v, i) => v + c69[i] - p79[i]);

    return {
      ca,
      mc,
      prodEx,
      va,
      ebe,
      rex,
      rf,
      rao,
      is,
      rn,
      c60,
      c66,
      autresConsos,
      dotationsNettes,
    };
  });

  protected readonly sigMatrixRows = computed<readonly SigMatrixRow[]>(() => {
    const s = this.sigSeries();
    const annualCa = this.sumArr(s.ca);
    const pct = (val: number) => (annualCa > 0 ? (val / annualCa) * 100 : null);
    const annualIs = this.annualTax();
    const annualRn = this.sumArr(s.rao) - annualIs;

    return [
      {
        key: 'ca',
        label: "1. Chiffre d'Affaires Global (70)",
        months: s.ca,
        annual: annualCa,
        pctCa: annualCa > 0 ? 100 : null,
        rowClass: 'bg-white',
        labelClass: 'font-bold text-on-surface',
        annualClass: 'font-bold text-on-surface',
      },
      {
        key: 'mc',
        label: '2. Marge Commerciale (MC)',
        months: s.mc,
        annual: this.sumArr(s.mc),
        pctCa: pct(this.sumArr(s.mc)),
        rowClass: 'bg-white',
        labelClass: 'font-medium text-primary',
        annualClass: 'font-bold text-primary',
      },
      {
        key: 'prod',
        label: "3. Production de l'exercice (702–707)",
        months: s.prodEx,
        annual: this.sumArr(s.prodEx),
        pctCa: pct(this.sumArr(s.prodEx)),
        rowClass: 'bg-white',
        labelClass: 'font-medium text-brand-blue',
        annualClass: 'font-bold text-brand-blue',
      },
      {
        key: 'va',
        label: '4. Valeur Ajoutée (VA)',
        months: s.va,
        annual: this.sumArr(s.va),
        pctCa: pct(this.sumArr(s.va)),
        rowClass: 'bg-emerald-50/40',
        labelClass: 'font-bold text-emerald-800',
        annualClass: 'font-bold text-emerald-800',
      },
      {
        key: 'ebe',
        label: "5. Excédent Brut d'Exploitation (EBE)",
        months: s.ebe,
        annual: this.sumArr(s.ebe),
        pctCa: pct(this.sumArr(s.ebe)),
        rowClass: 'bg-emerald-50/60',
        labelClass: 'font-bold text-emerald-800',
        annualClass: 'font-bold text-emerald-800',
      },
      {
        key: 'rex',
        label: "6. Résultat d'Exploitation (REX)",
        months: s.rex,
        annual: this.sumArr(s.rex),
        pctCa: pct(this.sumArr(s.rex)),
        rowClass: 'bg-white',
        labelClass: 'font-bold text-primary',
        annualClass: 'font-bold text-primary',
      },
      {
        key: 'rf',
        label: '7. Résultat Financier (RF)',
        months: s.rf,
        annual: this.sumArr(s.rf),
        pctCa: pct(this.sumArr(s.rf)),
        rowClass: 'bg-white',
        labelClass: 'font-medium text-amber-700',
        annualClass: 'font-bold text-amber-700',
      },
      {
        key: 'rao',
        label: '8. Résultat Activités Ordinaires (RAO)',
        months: s.rao,
        annual: this.sumArr(s.rao),
        pctCa: pct(this.sumArr(s.rao)),
        rowClass: 'bg-indigo-50/40',
        labelClass: 'font-bold text-indigo-800',
        annualClass: 'font-bold text-indigo-800',
      },
      {
        key: 'is',
        label: '(-) Impôt sur les Sociétés (891 / 895)',
        months: s.is,
        annual: annualIs,
        pctCa: pct(annualIs),
        rowClass: 'bg-white',
        labelClass: 'font-medium text-red-600',
        annualClass: 'font-bold text-red-600',
      },
      {
        key: 'rn',
        label: "9. RÉSULTAT NET DE L'EXERCICE (131)",
        months: s.rn,
        annual: annualRn,
        pctCa: pct(annualRn),
        rowClass: 'bg-emerald-50/90',
        labelClass: 'font-extrabold text-emerald-900',
        annualClass: 'font-extrabold text-emerald-900',
      },
    ];
  });

  // ---------- Tab 2: Cascade Waterfall ----------
  protected readonly cascadePeriodLabel = computed(() => {
    const p = this.cascadePeriod();
    if (p === 'year') return 'ANNÉE ENTIÈRE';
    return (CR_MONTHS[p]?.full ?? '').toUpperCase();
  });

  protected readonly cascadeSummaryPeriodText = computed(() => {
    const p = this.cascadePeriod();
    if (p === 'year') return "sur l'année";
    return `en ${CR_MONTHS[p]?.full ?? ''}`;
  });

  protected readonly cascadeData = computed(() => {
    const s = this.sigSeries();
    const p = this.cascadePeriod();
    const pick = (arr: readonly number[]) => (p === 'year' ? this.sumArr(arr) : arr[p]);

    const ca = pick(s.ca);
    const achats = pick(s.c60);
    const autresConsos = pick(s.autresConsos);
    const va = pick(s.va);
    const personnel = pick(s.c66);
    const ebe = pick(s.ebe);
    const dotations = pick(s.dotationsNettes);
    const rex = pick(s.rex);
    const is = p === 'year' ? this.annualTax() : s.is[p];
    const rn = p === 'year' ? this.sumArr(s.rao) - is : s.rn[p];

    const scale = Math.max(
      1,
      Math.abs(ca),
      Math.abs(va),
      Math.abs(ebe),
      Math.abs(rex),
      Math.abs(rn),
    );
    const hasData =
      Math.abs(ca) > 0 ||
      Math.abs(achats) > 0 ||
      Math.abs(personnel) > 0 ||
      Math.abs(rn) > 0;

    const pctCa = (val: number) => (ca > 0 ? (val / ca) * 100 : null);
    const barW = (val: number) => (hasData ? Math.max(1.5, Math.min(100, (Math.abs(val) / scale) * 100)) : 0);

    const rows: CascadeRow[] = [
      {
        label: "Chiffre d'affaires",
        shortLabel: "Chiffre d'affaires",
        value: ca,
        isSubtotal: true,
        isDelta: false,
        pctCa: pctCa(ca),
        startPct: 0,
        widthPct: barW(ca),
        barColor: '#1e3a5f',
      },
      {
        label: 'Achats de marchandises',
        shortLabel: 'Achats de marchandises',
        value: -achats,
        isSubtotal: false,
        isDelta: true,
        pctCa: pctCa(-achats),
        startPct: hasData ? Math.max(0, Math.min(100, ((ca - achats) / scale) * 100)) : 0,
        widthPct: barW(achats),
        barColor: achats > 0 ? '#dc2626' : '#10b981',
      },
      {
        label: 'Autres consommations externes',
        shortLabel: 'Autres consommations extern...',
        value: -autresConsos,
        isSubtotal: false,
        isDelta: true,
        pctCa: pctCa(-autresConsos),
        startPct: hasData ? Math.max(0, Math.min(100, (va / scale) * 100)) : 0,
        widthPct: barW(autresConsos),
        barColor: autresConsos > 0 ? '#ea580c' : '#10b981',
      },
      {
        label: 'Valeur Ajoutée (VA)',
        shortLabel: 'Valeur Ajoutée (VA)',
        value: va,
        isSubtotal: true,
        isDelta: false,
        pctCa: pctCa(va),
        startPct: 0,
        widthPct: barW(va),
        barColor: '#077a62',
      },
      {
        label: 'Charges de personnel (66)',
        shortLabel: 'Charges de personnel (66)',
        value: -personnel,
        isSubtotal: false,
        isDelta: true,
        pctCa: pctCa(-personnel),
        startPct: hasData ? Math.max(0, Math.min(100, (ebe / scale) * 100)) : 0,
        widthPct: barW(personnel),
        barColor: personnel > 0 ? '#dc2626' : '#10b981',
      },
      {
        label: "Excédent Brut d'Exploitation (EBE)",
        shortLabel: "Excédent Brut d'Exploitatio...",
        value: ebe,
        isSubtotal: true,
        isDelta: false,
        pctCa: pctCa(ebe),
        startPct: 0,
        widthPct: barW(ebe),
        barColor: '#0864c0',
      },
      {
        label: 'Dotations amortissements & provisions',
        shortLabel: 'Dotations amortissements & ...',
        value: -dotations,
        isSubtotal: false,
        isDelta: true,
        pctCa: pctCa(-dotations),
        startPct: hasData ? Math.max(0, Math.min(100, (rex / scale) * 100)) : 0,
        widthPct: barW(dotations),
        barColor: dotations > 0 ? '#f59e0b' : '#10b981',
      },
      {
        label: "Résultat d'Exploitation (RE)",
        shortLabel: "Résultat d'Exploitation (RE)",
        value: rex,
        isSubtotal: true,
        isDelta: false,
        pctCa: pctCa(rex),
        startPct: 0,
        widthPct: barW(rex),
        barColor: '#0864c0',
      },
      {
        label: 'Impôt sur le résultat (89)',
        shortLabel: 'Impôt sur le résultat (89)',
        value: -is,
        isSubtotal: false,
        isDelta: true,
        pctCa: pctCa(-is),
        startPct: hasData ? Math.max(0, Math.min(100, (rn / scale) * 100)) : 0,
        widthPct: barW(is),
        barColor: is > 0 ? '#dc2626' : '#10b981',
      },
      {
        label: 'Résultat Net',
        shortLabel: 'Résultat Net',
        value: rn,
        isSubtotal: true,
        isDelta: false,
        pctCa: pctCa(rn),
        startPct: 0,
        widthPct: barW(rn),
        barColor: rn >= 0 ? '#077a62' : '#dc2626',
      },
    ];

    return {
      rows,
      vaPct: pctCa(va),
      ebePct: pctCa(ebe),
      rnPct: pctCa(rn),
    };
  });

  // ---------- Tab 2: Monthly Net Income Bar Chart ----------
  protected readonly monthlyNetBars = computed(() => {
    const nets = this.monthlyNet();
    const maxAbs = Math.max(0, ...nets.map((v) => Math.abs(v)));
    return CR_MONTHS.map((m) => {
      const val = nets[m.index];
      const heightPct = maxAbs > 0 ? Math.max(10, Math.round((Math.abs(val) / maxAbs) * 100)) : 10;
      return {
        month: m,
        value: val,
        heightPct,
        positive: val >= 0,
      };
    });
  });

  // ---------- Tab 2: Break-Even Simulator (Point Mort) ----------
  protected readonly breakEven = computed(() => {
    const ca = this.chiffreAffaires();
    const charges = this.annualCharges();
    const fixedShare = this.fixedCostsSharePct() / 100;
    const fixedCosts = charges * fixedShare;
    const variableCosts = charges - fixedCosts;
    const marginRate = ca > 0 ? (ca - variableCosts) / ca : 0;

    const seuilRentabilite = marginRate > 0 ? Math.round(fixedCosts / marginRate) : 0;
    const pointMortJours =
      ca > 0 && seuilRentabilite > 0 ? Math.round((seuilRentabilite / ca) * 365) : 0;
    const margeSecurite = ca > 0 ? Math.round(ca - seuilRentabilite) : 0;
    const indiceSecuritePct = ca > 0 ? (margeSecurite / ca) * 100 : null;

    return {
      seuilRentabilite,
      pointMortJours,
      margeSecurite,
      indiceSecuritePct,
    };
  });

  // ---------- Actions ----------
  protected setTab(tab: CrActiveTab): void {
    this.activeTab.set(tab);
  }

  protected setSide(side: CrSide): void {
    this.selectedSide.set(side);
  }

  protected selectMonth(monthIndex: number): void {
    this.selectedMonth.set(monthIndex);
  }

  protected selectCascadePeriod(period: number | 'year'): void {
    if (period !== 'year' && this.cascadePeriod() === period) {
      this.cascadePeriod.set('year');
    } else {
      this.cascadePeriod.set(period);
    }
  }

  protected toggleRubric(rub: ComputedCrRubric): void {
    this.selectedRubricId.set(rub.id);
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

  protected toggleSub(sub: ComputedCrSub, event?: Event): void {
    if (event) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.closest('input'))) {
        return;
      }
    }
    this.selectedRubricId.set(sub.rubricId);
    this.expandedSubs.update((prev) => {
      const next = new Set(prev);
      if (next.has(sub.id)) {
        next.delete(sub.id);
      } else {
        next.add(sub.id);
      }
      return next;
    });
  }

  protected isSubExpanded(id: string): boolean {
    return this.expandedSubs().has(id);
  }

  protected toggleExpandAll(): void {
    const allIds = [...this.chargesRubrics(), ...this.produitsRubrics()].map((r) => r.id);
    if (this.expandedRubrics().size < allIds.length) {
      this.expandedRubrics.set(new Set(allIds));
    } else {
      this.expandedRubrics.set(new Set());
      this.expandedSubs.set(new Set());
    }
  }

  protected toggleSimulation(): void {
    const next = !this.simulationMode();
    this.simulationMode.set(next);
    if (next && this.expandedRubrics().size === 0) {
      const allIds = [...this.chargesRubrics(), ...this.produitsRubrics()].map((r) => r.id);
      this.expandedRubrics.set(new Set(allIds));
    }
    if (!next && this.hasOverrides()) {
      this.toast.show('Mode simulation terminé — vos saisies restent actives.', 'info');
    }
  }

  protected resetSimulation(): void {
    this.simOverrides.set({});
    this.toast.show('Valeurs comptables initiales restaurées.', 'success', 'check');
  }

  protected updateSubMonthValue(subId: string, monthIndex: number, rawVal: string | number): void {
    const parsed = Number(rawVal);
    const val = Number.isFinite(parsed) ? parsed : 0;
    this.simOverrides.update((prev) => ({
      ...prev,
      [subId]: { ...(prev[subId] ?? {}), [monthIndex]: val },
    }));
  }

  // ---------- Formatting Helpers ----------
  protected fmtCellOrDash(value: number): string {
    if (Math.abs(value) < 0.5) return '–';
    return Math.round(value).toLocaleString('fr-FR');
  }

  protected fmtCompactCell(value: number): string {
    const rounded = Math.round(value);
    if (rounded === 0) return '0';
    if (Math.abs(rounded) >= 1_000_000) {
      return `${(rounded / 1_000_000).toLocaleString('fr-FR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })}M`;
    }
    if (Math.abs(rounded) >= 10_000) {
      return `${Math.round(rounded / 1_000).toLocaleString('fr-FR')}k`;
    }
    return rounded.toLocaleString('fr-FR');
  }

  protected fmtPctOrNd(value: number | null): string {
    if (value === null || !Number.isFinite(value)) return 'n.d.';
    return `${value.toLocaleString('fr-FR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} %`;
  }

  protected fmtMillionsTwo(value: number, signed = false): string {
    const m = value / 1_000_000;
    const formatted = m.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    if (signed && value >= 0) {
      return `+${formatted} M`;
    }
    return `${formatted} M`;
  }
}
