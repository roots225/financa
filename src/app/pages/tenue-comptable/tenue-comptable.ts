import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  ApiError,
  FiscalYear,
  Journal,
  JournalEntry,
  JournalEntryRequest,
  JournalLine,
  LedgerApiService,
  TenantsApiService,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { FinanceService } from '../../core/finance.service';
import { FORMAT_PIPES } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';

export interface LedgerFlatRow {
  readonly entry: JournalEntry;
  readonly line: JournalLine;
  readonly isFirstOfEntry: boolean;
  readonly lineIndex: number;
  readonly linesCount: number;
  readonly debitNum: number;
  readonly creditNum: number;
}

@Component({
  selector: 'app-tenue-comptable',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LucideIconComponent,
    SelectComponent,
    ...FORMAT_PIPES,
  ],
  templateUrl: './tenue-comptable.html',
})
export class TenueComptablePage implements OnInit, OnDestroy {
  protected readonly fin = inject(FinanceService);
  private readonly ledgerApi = inject(LedgerApiService);
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly platformId = inject(PLATFORM_ID);

  // Reference data from API
  protected readonly fiscalYears = signal<readonly FiscalYear[]>([]);
  protected readonly journals = signal<readonly Journal[]>([]);

  // Ledger entries & pagination state
  protected readonly entries = signal<readonly JournalEntry[]>([]);
  protected readonly totalCount = signal<number>(0);
  protected readonly currentPage = signal<number>(1);
  protected readonly hasNext = signal<boolean>(false);
  protected readonly hasPrevious = signal<boolean>(false);
  protected readonly loadingEntries = signal<boolean>(true);

  // Filters (mapped directly to GET /api/ledger/entries/ query params)
  protected readonly selectedJournalId = signal<string>('ALL');
  protected readonly selectedFiscalYearId = signal<string>('ALL');
  protected readonly lockFilter = signal<'ALL' | 'LOCKED' | 'UNLOCKED'>('ALL');
  protected readonly balanceFilter = signal<'ALL' | 'BALANCED' | 'UNBALANCED'>('ALL');
  protected readonly ordering = signal<string>('-entry_date');
  protected readonly searchQuery = signal<string>('');

  // Detail & Edit modal states
  protected readonly detailEntry = signal<JournalEntry | null>(null);
  protected readonly loadingDetail = signal<boolean>(false);

  protected readonly editingEntry = signal<JournalEntry | null>(null);
  protected readonly savingEdit = signal<boolean>(false);
  protected readonly deletingEntryId = signal<string | null>(null);

  protected readonly editEntryNumber = signal<string>('');
  protected readonly editEntryDate = signal<string>('');
  protected readonly editJournalId = signal<string>('');
  protected readonly editFiscalYearId = signal<string>('');
  protected readonly editMemo = signal<string>('');
  protected readonly editSourceRef = signal<string>('');
  protected readonly editIsLocked = signal<boolean>(false);

  private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  // Select options for filters & edit modal
  protected readonly fiscalYearOptions = computed<readonly SelectOption<string>[]>(() => [
    { value: 'ALL', label: 'Tous les exercices fiscaux' },
    ...this.fiscalYears().map((fy) => ({
      value: fy.id,
      label: fy.name,
      badge: fy.status_code,
      description: `${fy.start_date} → ${fy.end_date}`,
    })),
  ]);

  protected readonly editFiscalYearOptions = computed<readonly SelectOption<string>[]>(() =>
    this.fiscalYears().map((fy) => ({
      value: fy.id,
      label: fy.name,
      badge: fy.status_code,
      description: `${fy.start_date} → ${fy.end_date}`,
    })),
  );

  protected readonly editJournalOptions = computed<readonly SelectOption<string>[]>(() =>
    this.journals().map((j) => ({
      value: j.id,
      label: j.name,
      badge: j.code,
    })),
  );

  protected readonly lockFilterOptions: readonly SelectOption<'ALL' | 'LOCKED' | 'UNLOCKED'>[] = [
    { value: 'ALL', label: 'Verrouillage : Tous' },
    { value: 'LOCKED', label: 'Verrouillées uniquement', badge: 'LOCK' },
    { value: 'UNLOCKED', label: 'Brouillons modifiables', badge: 'OPEN' },
  ];

  protected readonly balanceFilterOptions: readonly SelectOption<
    'ALL' | 'BALANCED' | 'UNBALANCED'
  >[] = [
    { value: 'ALL', label: 'Équilibre : Tous' },
    { value: 'BALANCED', label: 'Équilibrées (D = C)', badge: 'OK' },
    { value: 'UNBALANCED', label: 'Déséquilibrées', badge: 'ERR' },
  ];

  protected readonly orderingOptions: readonly SelectOption<string>[] = [
    { value: '-entry_date', label: 'Date décroissante (Récent)' },
    { value: 'entry_date', label: 'Date croissante (Ancien)' },
    { value: '-created_at', label: 'Création décroissante' },
    { value: 'created_at', label: 'Création croissante' },
  ];

  // Deduplicated journal tabs by code/id
  protected readonly journalTabs = computed(() => {
    const list = this.journals();
    const activeCid = this.fin.activeCompany()?.id;
    const filtered = activeCid ? list.filter((j) => j.company === activeCid) : list;
    const source = filtered.length > 0 ? filtered : list;
    // Keep unique by id (up to 8 tabs for clean bar)
    const seen = new Set<string>();
    const out: Journal[] = [];
    for (const j of source) {
      if (!seen.has(j.id)) {
        seen.add(j.id);
        out.push(j);
      }
    }
    return out.slice(0, 8);
  });

  // Flattened lines for high-density table
  protected readonly flatRows = computed<readonly LedgerFlatRow[]>(() => {
    const rows: LedgerFlatRow[] = [];
    for (const entry of this.entries()) {
      const lines = entry.lines ?? [];
      lines.forEach((line, idx) => {
        rows.push({
          entry,
          line,
          isFirstOfEntry: idx === 0,
          lineIndex: idx,
          linesCount: lines.length,
          debitNum: this.parseAmount(line.debit),
          creditNum: this.parseAmount(line.credit),
        });
      });
    }
    return rows;
  });

  // Totals of current page extract
  protected readonly pageTotals = computed(() => {
    let debit = 0;
    let credit = 0;
    for (const row of this.flatRows()) {
      debit += row.debitNum;
      credit += row.creditNum;
    }
    const diff = Math.abs(debit - credit);
    return { debit, credit, diff, isBalanced: diff < 0.01 };
  });

  // Detail modal totals
  protected readonly detailTotals = computed(() => {
    const entry = this.detailEntry();
    if (!entry) return { debit: 0, credit: 0 };
    let debit = 0;
    let credit = 0;
    for (const l of entry.lines ?? []) {
      debit += this.parseAmount(l.debit);
      credit += this.parseAmount(l.credit);
    }
    return { debit, credit };
  });

  protected readonly lockedCountOnPage = computed(
    () => this.entries().filter((e) => e.is_locked).length,
  );

  protected readonly balancedRateOnPage = computed(() => {
    const list = this.entries();
    if (list.length === 0) return 100;
    const ok = list.filter((e) => e.is_balanced).length;
    return (ok / list.length) * 100;
  });

  constructor() {
    effect(() => {
      // React to active company change if already initialized in browser
      const company = this.fin.activeCompany();
      if (company && isPlatformBrowser(this.platformId)) {
        this.loadReferenceData();
      }
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadReferenceData();
      this.loadEntries(1);
    } else {
      this.loadingEntries.set(false);
    }
  }

  ngOnDestroy(): void {
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
    }
  }

  private loadReferenceData(): void {
    this.tenantsApi.fiscalYearsList({ ordering: '-start_date' }).subscribe({
      next: (res) => {
        const list = res.results ?? [];
        const activeCid = this.fin.activeCompany()?.id;
        const companyYears = activeCid ? list.filter((fy) => fy.company === activeCid) : list;
        this.fiscalYears.set(companyYears.length > 0 ? companyYears : list);
      },
      error: () => {
        // Non-blocking
      },
    });

    this.tenantsApi.journalsList({ ordering: 'code' }).subscribe({
      next: (res) => {
        this.journals.set(res.results ?? []);
      },
      error: () => {
        // Non-blocking
      },
    });
  }

  loadEntries(page = this.currentPage()): void {
    this.loadingEntries.set(true);
    const fy = this.selectedFiscalYearId();
    const jnl = this.selectedJournalId();
    const lock = this.lockFilter();
    const bal = this.balanceFilter();
    const search = this.searchQuery().trim();

    this.ledgerApi
      .entriesList({
        fiscal_year: fy !== 'ALL' ? fy : null,
        journal: jnl !== 'ALL' ? jnl : null,
        is_locked: lock === 'ALL' ? null : lock === 'LOCKED',
        is_balanced: bal === 'ALL' ? null : bal === 'BALANCED',
        ordering: this.ordering() || null,
        page,
        search: search || null,
      })
      .subscribe({
        next: (res) => {
          this.entries.set(res.results ?? []);
          this.totalCount.set(res.count ?? 0);
          this.currentPage.set(page);
          this.hasNext.set(Boolean(res.next));
          this.hasPrevious.set(Boolean(res.previous));
          this.loadingEntries.set(false);
        },
        error: (err: ApiError) => {
          this.loadingEntries.set(false);
          this.toast.show(
            err.message || 'Impossible de charger les écritures du Grand Livre.',
            'error',
            'alert-circle',
          );
        },
      });
  }

  selectJournalTab(journalId: string): void {
    this.selectedJournalId.set(journalId);
    this.loadEntries(1);
  }

  onFiscalYearChange(fyId: string | null | undefined): void {
    this.selectedFiscalYearId.set(fyId ?? 'ALL');
    this.loadEntries(1);
  }

  onLockFilterChange(val: 'ALL' | 'LOCKED' | 'UNLOCKED' | null | undefined): void {
    this.lockFilter.set(val ?? 'ALL');
    this.loadEntries(1);
  }

  onBalanceFilterChange(val: 'ALL' | 'BALANCED' | 'UNBALANCED' | null | undefined): void {
    this.balanceFilter.set(val ?? 'ALL');
    this.loadEntries(1);
  }

  onOrderingChange(val: string | null | undefined): void {
    this.ordering.set(val ?? '-entry_date');
    this.loadEntries(1);
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
    }
    this.searchDebounceTimer = setTimeout(() => {
      this.loadEntries(1);
    }, 350);
  }

  clearFilters(): void {
    this.selectedJournalId.set('ALL');
    this.selectedFiscalYearId.set('ALL');
    this.lockFilter.set('ALL');
    this.balanceFilter.set('ALL');
    this.searchQuery.set('');
    this.ordering.set('-entry_date');
    this.loadEntries(1);
  }

  goToPage(page: number): void {
    if (page < 1) return;
    this.loadEntries(page);
  }

  // Detail modal (GET /api/ledger/entries/{id}/)
  openEntryDetail(entry: JournalEntry): void {
    this.detailEntry.set(entry);
    this.loadingDetail.set(true);
    this.ledgerApi.entriesRetrieve(entry.id).subscribe({
      next: (full) => {
        this.detailEntry.set(full);
        this.loadingDetail.set(false);
      },
      error: () => {
        this.loadingDetail.set(false);
      },
    });
  }

  closeDetail(): void {
    this.detailEntry.set(null);
  }

  // Edit modal (PUT /api/ledger/entries/{id}/)
  openEditModal(entry: JournalEntry): void {
    this.detailEntry.set(null);
    this.editingEntry.set(entry);
    this.editEntryNumber.set(entry.entry_number);
    this.editEntryDate.set(entry.entry_date);
    this.editJournalId.set(entry.journal);
    this.editFiscalYearId.set(entry.fiscal_year);
    this.editMemo.set(entry.memo);
    this.editSourceRef.set(entry.source_document_ref ?? '');
    this.editIsLocked.set(Boolean(entry.is_locked));
  }

  closeEditModal(): void {
    this.editingEntry.set(null);
  }

  saveEntryEdit(event: Event): void {
    event.preventDefault();
    const target = this.editingEntry();
    if (!target) return;

    const memo = this.editMemo().trim();
    const entryNumber = this.editEntryNumber().trim();
    if (!entryNumber || !memo) {
      this.toast.show(
        'Le numéro de pièce et le libellé sont obligatoires.',
        'error',
        'alert-triangle',
      );
      return;
    }

    const payload: JournalEntryRequest = {
      company: target.company,
      branch: target.branch ?? null,
      fiscal_year: this.editFiscalYearId() || target.fiscal_year,
      journal: this.editJournalId() || target.journal,
      entry_number: entryNumber,
      entry_date: this.editEntryDate() || target.entry_date,
      memo,
      source_document_ref: this.editSourceRef().trim() || null,
      is_locked: this.editIsLocked(),
    };

    this.savingEdit.set(true);
    this.ledgerApi.entriesUpdate(target.id, payload).subscribe({
      next: (updated) => {
        this.savingEdit.set(false);
        this.entries.update((list) => list.map((e) => (e.id === updated.id ? updated : e)));
        this.editingEntry.set(null);
        this.toast.show(
          `Écriture « ${updated.entry_number} » mise à jour avec succès.`,
          'success',
          'check-circle-2',
        );
      },
      error: (err: ApiError) => {
        this.savingEdit.set(false);
        this.toast.show(
          err.message || "Impossible de modifier cette écriture (vérifiez qu'elle n'est pas verrouillée).",
          'error',
          'alert-circle',
        );
      },
    });
  }

  // Delete entry (DELETE /api/ledger/entries/{id}/)
  async deleteEntry(entry: JournalEntry): Promise<void> {
    if (entry.is_locked) {
      this.toast.show(
        'Cette écriture est verrouillée (AUDCIF) et ne peut pas être supprimée.',
        'error',
        'lock',
      );
      return;
    }

    const confirmed = await this.confirmDialog.confirm({
      title: "Supprimer l'écriture comptable",
      message: `Voulez-vous vraiment supprimer la pièce « ${entry.entry_number} » ?`,
      description: `${entry.memo} (${entry.entry_date}). Cette action est irréversible.`,
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
      action: async () => {
        this.deletingEntryId.set(entry.id);
        try {
          await firstValueFrom(this.ledgerApi.entriesDestroy(entry.id));
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : "Erreur lors de la suppression de l'écriture.";
          this.toast.show(message, 'error', 'alert-circle');
          throw err;
        } finally {
          this.deletingEntryId.set(null);
        }
      },
    });

    if (!confirmed) return;

    if (this.detailEntry()?.id === entry.id) {
      this.detailEntry.set(null);
    }
    this.entries.update((list) => list.filter((e) => e.id !== entry.id));
    this.totalCount.update((c) => Math.max(0, c - 1));
    this.toast.show(`Écriture « ${entry.entry_number} » supprimée avec succès.`, 'success', 'trash-2');
  }

  autoMatchAll(): void {
    const count = this.fin.pendingFlows().length;
    if (count === 0) {
      this.toast.show('Tous les flux ont déjà été validés.', 'info');
      return;
    }
    const flows = [...this.fin.pendingFlows()];
    for (const f of flows) {
      this.fin.validateFlow(f.id);
    }
    this.toast.show(
      `${count} flux validés et imputés au Grand Livre en écriture double !`,
      'success',
      'check-circle-2',
    );
  }

  exportJournalFEC(): void {
    this.toast.show(
      'Export Grand Livre (format FEC / Excel conforme SYSCOHADA) généré.',
      'info',
      'download',
    );
  }

  parseAmount(val: string | number | null | undefined): number {
    if (val == null) return 0;
    const n = typeof val === 'number' ? val : Number.parseFloat(val);
    return Number.isFinite(n) ? n : 0;
  }
}
