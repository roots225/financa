import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountClass, SyscohadaAccount, SyscohadaApiService } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { SelectComponent, SelectOption } from '../../core/ui';

export type SyscohadaCategory =
  | 'ACTIF'
  | 'PASSIF'
  | 'CHARGE'
  | 'PRODUIT'
  | 'TRESORERIE'
  | 'HORS_BILAN';

export type ReconcilableFilter = 'all' | 'true' | 'false';

@Component({
  selector: 'app-plan-syscohada',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  templateUrl: './plan-syscohada.html',
})
export class PlanSyscohadaPage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly syscohadaApi = inject(SyscohadaApiService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly filterMenuRef = viewChild<ElementRef<HTMLElement>>('filterMenuRef');

  // Data signals
  readonly syscohadaClasses = signal<readonly AccountClass[]>([]);
  readonly syscohadaAccounts = signal<readonly SyscohadaAccount[]>([]);
  readonly accountsTotal = signal(0);
  readonly isLoading = signal(false);

  // Filter dropdown state
  readonly filtersOpen = signal(false);

  // Applied query filters (mapped 1:1 to GET /api/syscohada/accounts/)
  readonly selectedClass = signal<number | null>(null);
  readonly selectedCategory = signal<SyscohadaCategory | null>(null);
  readonly reconcilableFilter = signal<ReconcilableFilter>('all');
  readonly selectedLevel = signal<number | null>(null);
  readonly selectedOrdering = signal<string>('code');
  readonly currentPage = signal<number>(1);
  readonly hasNextPage = signal<boolean>(false);
  readonly hasPrevPage = signal<boolean>(false);

  // Draft filters edited inside the dropdown before clicking "Appliquer"
  readonly draftClass = signal<number | null>(null);
  readonly draftCategory = signal<SyscohadaCategory | null>(null);
  readonly draftReconcilable = signal<ReconcilableFilter>('all');
  readonly draftLevel = signal<number | null>(null);
  readonly draftOrdering = signal<string>('code');

  accountSearch = '';

  // Static select options
  readonly categoryOptions: readonly SelectOption<SyscohadaCategory>[] = [
    { value: 'ACTIF', label: 'Actif', badge: 'ACTIF' },
    { value: 'PASSIF', label: 'Passif', badge: 'PASSIF' },
    { value: 'CHARGE', label: 'Charge', badge: 'CHARGE' },
    { value: 'PRODUIT', label: 'Produit', badge: 'PRODUIT' },
    { value: 'TRESORERIE', label: 'Trésorerie', badge: 'TRÉSO' },
    { value: 'HORS_BILAN', label: 'Engagements Hors Bilan', badge: 'HB' },
  ];

  readonly reconcilableOptions: readonly SelectOption<ReconcilableFilter>[] = [
    { value: 'all', label: 'Tous les comptes' },
    { value: 'true', label: 'Lettrables uniquement', badge: 'OUI' },
    { value: 'false', label: 'Non lettrables', badge: 'NON' },
  ];

  readonly levelOptions: readonly SelectOption<number>[] = [
    { value: 1, label: 'Niveau 1 (Classe / Rubrique)', badge: 'N1' },
    { value: 2, label: 'Niveau 2 (Compte principal)', badge: 'N2' },
    { value: 3, label: 'Niveau 3 (Compte divisionnaire)', badge: 'N3' },
    { value: 4, label: 'Niveau 4 (Sous-compte)', badge: 'N4' },
  ];

  readonly orderingOptions: readonly SelectOption<string>[] = [
    { value: 'code', label: 'Numéro (croissant)', badge: 'A→Z' },
    { value: '-code', label: 'Numéro (décroissant)', badge: 'Z→A' },
    { value: 'name', label: 'Intitulé (A → Z)' },
    { value: '-name', label: 'Intitulé (Z → A)' },
    { value: 'account_class', label: 'Classe (1 → 9)' },
    { value: 'level', label: 'Niveau (croissant)' },
  ];

  // Dynamic searchable options for SYSCOHADA classes
  readonly classOptions = computed<readonly SelectOption<number>[]>(() =>
    this.syscohadaClasses().map((cls) => ({
      value: cls.code,
      label: cls.name,
      badge: `Cl. ${cls.code}`,
      keywords: `classe ${cls.code} ${cls.name}`,
    })),
  );

  // Active filter count for badge on the Filtres button
  readonly activeFilterCount = computed(() => {
    let count = 0;
    if (this.selectedClass() !== null) count++;
    if (this.selectedCategory() !== null) count++;
    if (this.reconcilableFilter() !== 'all') count++;
    if (this.selectedLevel() !== null) count++;
    if (this.selectedOrdering() !== 'code') count++;
    return count;
  });

  readonly selectedClassLabel = computed(() => {
    const code = this.selectedClass();
    if (code === null) return null;
    const found = this.syscohadaClasses().find((c) => c.code === code);
    return found ? `Classe ${found.code} · ${found.name}` : `Classe ${code}`;
  });

  readonly selectedCategoryLabel = computed(() => {
    const cat = this.selectedCategory();
    if (!cat) return null;
    return this.categoryOptions.find((o) => o.value === cat)?.label ?? cat;
  });

  readonly selectedOrderingLabel = computed(() => {
    const ord = this.selectedOrdering();
    if (ord === 'code') return null;
    return this.orderingOptions.find((o) => o.value === ord)?.label ?? ord;
  });

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.syscohadaApi.classesList({ ordering: 'code' }).subscribe({
      next: (classes) => this.syscohadaClasses.set(classes),
    });
    this.loadSyscohadaAccounts();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.filtersOpen()) return;
    const container = this.filterMenuRef()?.nativeElement;
    if (container && !container.contains(event.target as Node)) {
      this.cancelFilters();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.filtersOpen()) {
      this.cancelFilters();
    }
  }

  toggleFilters(): void {
    if (this.filtersOpen()) {
      this.cancelFilters();
    } else {
      this.syncDraftFromApplied();
      this.filtersOpen.set(true);
    }
  }

  private syncDraftFromApplied(): void {
    this.draftClass.set(this.selectedClass());
    this.draftCategory.set(this.selectedCategory());
    this.draftReconcilable.set(this.reconcilableFilter());
    this.draftLevel.set(this.selectedLevel());
    this.draftOrdering.set(this.selectedOrdering());
  }

  applyFilters(): void {
    this.selectedClass.set(this.draftClass());
    this.selectedCategory.set(this.draftCategory());
    this.reconcilableFilter.set(this.draftReconcilable());
    this.selectedLevel.set(this.draftLevel());
    this.selectedOrdering.set(this.draftOrdering() || 'code');
    this.currentPage.set(1);
    this.filtersOpen.set(false);
    this.loadSyscohadaAccounts();
  }

  cancelFilters(): void {
    this.syncDraftFromApplied();
    this.filtersOpen.set(false);
  }

  onClassChange(code: number | null | undefined): void {
    this.selectedClass.set(code ?? null);
    this.draftClass.set(code ?? null);
    this.currentPage.set(1);
    this.loadSyscohadaAccounts();
  }

  onCategoryChange(cat: SyscohadaCategory | null | undefined): void {
    this.selectedCategory.set(cat ?? null);
    this.draftCategory.set(cat ?? null);
    this.currentPage.set(1);
    this.loadSyscohadaAccounts();
  }

  onReconcilableChange(val: ReconcilableFilter | null | undefined): void {
    this.reconcilableFilter.set(val ?? 'all');
    this.draftReconcilable.set(val ?? 'all');
    this.currentPage.set(1);
    this.loadSyscohadaAccounts();
  }

  onLevelChange(lvl: number | null | undefined): void {
    this.selectedLevel.set(lvl ?? null);
    this.draftLevel.set(lvl ?? null);
    this.currentPage.set(1);
    this.loadSyscohadaAccounts();
  }

  onOrderingChange(ord: string | null | undefined): void {
    this.selectedOrdering.set(ord || 'code');
    this.draftOrdering.set(ord || 'code');
    this.currentPage.set(1);
    this.loadSyscohadaAccounts();
  }

  onSearchChange(): void {
    this.currentPage.set(1);
    this.loadSyscohadaAccounts();
  }

  resetFilters(): void {
    this.selectedClass.set(null);
    this.selectedCategory.set(null);
    this.reconcilableFilter.set('all');
    this.selectedLevel.set(null);
    this.selectedOrdering.set('code');
    this.syncDraftFromApplied();
    this.currentPage.set(1);
    this.filtersOpen.set(false);
    this.loadSyscohadaAccounts();
  }

  goToPage(page: number): void {
    if (page < 1) return;
    this.currentPage.set(page);
    this.loadSyscohadaAccounts();
  }

  loadSyscohadaAccounts(): void {
    const rec = this.reconcilableFilter();
    const isReconcilable = rec === 'all' ? undefined : rec === 'true';

    this.isLoading.set(true);
    this.syscohadaApi
      .accountsList({
        account_class: this.selectedClass() ?? undefined,
        category: this.selectedCategory() ?? undefined,
        is_reconcilable: isReconcilable,
        level: this.selectedLevel() ?? undefined,
        ordering: this.selectedOrdering() || undefined,
        page: this.currentPage(),
        search: this.accountSearch.trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.syscohadaAccounts.set(res.results);
          this.accountsTotal.set(res.count);
          this.hasNextPage.set(Boolean(res.next));
          this.hasPrevPage.set(Boolean(res.previous));
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }
}
