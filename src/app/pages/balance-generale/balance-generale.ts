import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { FiscalYear, ReportsApiService, TenantsApiService } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { FORMAT_PIPES } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import { TrialBalance, TrialBalanceAccount } from '../../core/types';

export interface TrialBalanceRow {
  readonly code: string;
  readonly label: string;
  readonly openingDebit: number;
  readonly openingCredit: number;
  readonly movementDebit: number;
  readonly movementCredit: number;
  readonly closingDebit: number;
  readonly closingCredit: number;
}

export interface TrialBalanceTotals {
  readonly openingDebit: number;
  readonly openingCredit: number;
  readonly movementDebit: number;
  readonly movementCredit: number;
  readonly closingDebit: number;
  readonly closingCredit: number;
}

const SYSCOHADA_CLASSES = [
  { code: 'ALL', label: 'Toutes' },
  { code: '1', label: 'Cl. 1' },
  { code: '2', label: 'Cl. 2' },
  { code: '3', label: 'Cl. 3' },
  { code: '4', label: 'Cl. 4' },
  { code: '5', label: 'Cl. 5' },
  { code: '6', label: 'Cl. 6' },
  { code: '7', label: 'Cl. 7' },
  { code: '8', label: 'Cl. 8' },
] as const;

function toNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const cleaned = value.replace(/\s+/g, '').replace(',', '.');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function parseTrialBalancePayload(raw: Readonly<TrialBalance>): TrialBalanceRow[] {
  const list = raw.accounts;
  if (!list || list.length === 0) return [];

  return list
    .map((entry: TrialBalanceAccount) => {
      const code = String(entry.code).trim();
      const label = String(entry.name).trim();
      const openingDebit = toNumber(entry.debit_opening);
      const openingCredit = toNumber(entry.credit_opening);
      const movementDebit = toNumber(entry.debit_movement);
      const movementCredit = toNumber(entry.credit_movement);
      const closingDebit = toNumber(entry.debit_closing);
      const closingCredit = toNumber(entry.credit_closing);

      return {
        code,
        label,
        openingDebit,
        openingCredit,
        movementDebit,
        movementCredit,
        closingDebit,
        closingCredit,
      };
    })
    .filter((row) => row.code.length > 0);
}

@Component({
  selector: 'app-balance-generale',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent, ...FORMAT_PIPES],
  templateUrl: './balance-generale.html',
})
export class BalanceGeneralePage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly reportsApi = inject(ReportsApiService);
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly syscohadaClasses = SYSCOHADA_CLASSES;

  protected readonly fiscalYears = signal<readonly FiscalYear[]>([]);
  protected readonly selectedFiscalYearId = signal<string>('');
  protected readonly selectedClass = signal<string>('ALL');
  protected readonly searchQuery = signal<string>('');
  protected readonly loading = signal<boolean>(false);

  protected readonly trialBalance = signal<TrialBalance | null>(null);

  protected readonly fiscalYearOptions = computed<readonly SelectOption<string>[]>(() =>
    this.fiscalYears().map((fy) => ({
      value: fy.id,
      label: fy.name,
      badge: fy.status_label || undefined,
    })),
  );

  protected readonly rows = computed<readonly TrialBalanceRow[]>(() => {
    if (!this.trialBalance()) return [];
    return parseTrialBalancePayload(this.trialBalance()!);
  });

  protected readonly filteredRows = computed<readonly TrialBalanceRow[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const cls = this.selectedClass();

    return this.rows().filter((row) => {
      if (cls !== 'ALL' && !row.code.startsWith(cls)) {
        return false;
      }
      if (!query) return true;
      return row.code.toLowerCase().includes(query) || row.label.toLowerCase().includes(query);
    });
  });

  protected readonly isFiltered = computed(
    () => this.searchQuery().trim().length > 0 || this.selectedClass() !== 'ALL',
  );
  protected readonly totals = computed<TrialBalanceTotals>(() => {
    const data = this.trialBalance();
    return {
      openingDebit: toNumber(data?.totals?.total_debit_opening),
      openingCredit: toNumber(data?.totals?.total_credit_opening),
      movementDebit: toNumber(data?.totals?.total_debit_movement),
      movementCredit: toNumber(data?.totals?.total_credit_movement),
      closingDebit: toNumber(data?.totals?.total_debit_closing),
      closingCredit: toNumber(data?.totals?.total_credit_closing),
    };
  });
  protected readonly grandTotals = computed<TrialBalanceTotals>(() => {
    const data = this.trialBalance();
    return {
      openingDebit: toNumber(data?.totals?.total_debit_opening),
      openingCredit: toNumber(data?.totals?.total_credit_opening),
      movementDebit: toNumber(data?.totals?.total_debit_movement),
      movementCredit: toNumber(data?.totals?.total_credit_movement),
      closingDebit: toNumber(data?.totals?.total_debit_closing),
      closingCredit: toNumber(data?.totals?.total_credit_closing),
    };
  });

  protected readonly openingGap = computed(() =>
    Math.abs(this.grandTotals().openingDebit - this.grandTotals().openingCredit),
  );
  protected readonly movementGap = computed(() =>
    Math.abs(this.grandTotals().movementDebit - this.grandTotals().movementCredit),
  );
  protected readonly closingGap = computed(() =>
    Math.abs(this.grandTotals().closingDebit - this.grandTotals().closingCredit),
  );
  protected readonly isGoldenRuleValid = computed(
    () => this.openingGap() < 1 && this.movementGap() < 1 && this.closingGap() < 1,
  );

  constructor() {
    effect(() => {
      const company = this.fin.activeCompany();
      const activeFy = this.fin.activeFiscalYear();
      if (activeFy && !this.selectedFiscalYearId()) {
        this.selectedFiscalYearId.set(activeFy.id);
      }
      if (this.isBrowser && company) {
        this.loadTrialBalance();
      }
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    this.tenantsApi
      .fiscalYearsList()
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        if (res?.results?.length) {
          this.fiscalYears.set(res.results);
          if (!this.selectedFiscalYearId()) {
            const active = this.fin.activeFiscalYear();
            this.selectedFiscalYearId.set(active?.id ?? res.results[0].id);
          }
        }
      });

    this.loadTrialBalance();
  }

  loadTrialBalance(): void {
    if (!this.isBrowser) return;

    this.loading.set(true);
    const companyId = this.fin.activeCompany()?.id ?? null;
    const fiscalYearId = this.selectedFiscalYearId() || this.fin.activeFiscalYear()?.id || null;

    this.reportsApi
      .trialBalanceRetrieve({
        company_id: companyId,
        fiscal_year: fiscalYearId,
      })
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        this.trialBalance.set(res);
        this.loading.set(false);
        // if (res) {
        //   const parsed = parseTrialBalancePayload(res);
        //   console.log({ parsed, res });
        //   if (parsed.length > 0) {
        //     this.rows.set(parsed);
        //     this.loading.set(false);
        //     return;
        //   }
        // }
        // this.rows.set([]);
        // this.loading.set(false);
      });
  }

  onFiscalYearChange(fyId: string): void {
    this.selectedFiscalYearId.set(fyId);
    this.loadTrialBalance();
  }

  selectClass(code: string): void {
    this.selectedClass.set(code);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedClass.set('ALL');
  }

  exportCsv(): void {
    if (!this.isBrowser) return;
    const headers = [
      'N° Compte',
      'Intitulé',
      'Débit Ouv.',
      'Crédit Ouv.',
      'Mvt Débit',
      'Mvt Crédit',
      'Solde Déb.',
      'Solde Créd.',
    ];
    const dataRows = this.filteredRows().map((r) => [
      r.code,
      `"${r.label.replace(/"/g, '""')}"`,
      r.openingDebit,
      r.openingCredit,
      r.movementDebit,
      r.movementCredit,
      r.closingDebit,
      r.closingCredit,
    ]);
    const t = this.totals();
    dataRows.push([
      'TOTAUX GÉNÉRAUX',
      '',
      t.openingDebit,
      t.openingCredit,
      t.movementDebit,
      t.movementCredit,
      t.closingDebit,
      t.closingCredit,
    ]);

    const csv = '\uFEFF' + [headers.join(';'), ...dataRows.map((row) => row.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `balance_generale_${this.fin.entity.shortName || 'syscohada'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.show('Balance Générale exportée au format CSV.', 'success', 'download');
  }
}
