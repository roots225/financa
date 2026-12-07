import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiError, ThirdPartiesApiService, ThirdParty } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';

export type PartyTypeFilter = 'CLIENT' | 'FOURNISSEUR';
export type ActiveStatusFilter = 'all' | 'true' | 'false';

@Component({
  selector: 'app-tiers-plan-comptable',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  templateUrl: './tiers-plan-comptable.html',
})
export class TiersPlanComptablePage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly thirdPartiesApi = inject(ThirdPartiesApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly filterMenuRef = viewChild<ElementRef<HTMLElement>>('filterMenuRef');

  // Data signals
  readonly thirdParties = signal<readonly ThirdParty[]>([]);
  readonly totalCount = signal<number>(0);
  readonly isLoading = signal<boolean>(false);
  readonly nextAuxCode = signal<string | null>(null);

  // Dialog & dropdown state
  readonly createDialogOpen = signal<boolean>(false);
  readonly filtersOpen = signal<boolean>(false);
  readonly isSubmitting = signal<boolean>(false);

  // Applied query filters (GET /api/third-parties/)
  readonly selectedPartyType = signal<PartyTypeFilter | null>(null);
  readonly activeFilter = signal<ActiveStatusFilter>('all');
  readonly selectedOrdering = signal<string>('code');
  readonly currentPage = signal<number>(1);
  readonly hasNextPage = signal<boolean>(false);
  readonly hasPrevPage = signal<boolean>(false);

  // Draft filters edited inside dropdown before clicking "Appliquer"
  readonly draftPartyType = signal<PartyTypeFilter | null>(null);
  readonly draftActive = signal<ActiveStatusFilter>('all');
  readonly draftOrdering = signal<string>('code');

  partySearch = '';

  readonly partyTypeOptions: readonly SelectOption<PartyTypeFilter>[] = [
    { value: 'CLIENT', label: 'Client', badge: '4111' },
    { value: 'FOURNISSEUR', label: 'Fournisseur', badge: '4011' },
  ];

  readonly activeStatusOptions: readonly SelectOption<ActiveStatusFilter>[] = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'true', label: 'Actifs uniquement', badge: 'ACTIF' },
    { value: 'false', label: 'Inactifs uniquement', badge: 'INACTIF' },
  ];

  readonly orderingOptions: readonly SelectOption<string>[] = [
    { value: 'code', label: 'Compte auxiliaire (croissant)', badge: 'A→Z' },
    { value: '-code', label: 'Compte auxiliaire (décroissant)', badge: 'Z→A' },
    { value: 'name', label: 'Raison sociale (A → Z)' },
    { value: '-name', label: 'Raison sociale (Z → A)' },
    { value: '-created_at', label: 'Plus récents d’abord' },
    { value: 'created_at', label: 'Plus anciens d’abord' },
  ];

  readonly activeFilterCount = computed(() => {
    let count = 0;
    if (this.selectedPartyType() !== null) count++;
    if (this.activeFilter() !== 'all') count++;
    if (this.selectedOrdering() !== 'code') count++;
    return count;
  });

  readonly selectedPartyTypeLabel = computed(() => {
    const type = this.selectedPartyType();
    if (!type) return null;
    return type === 'CLIENT' ? 'Clients (4111)' : 'Fournisseurs (4011)';
  });

  readonly selectedOrderingLabel = computed(() => {
    const ord = this.selectedOrdering();
    if (ord === 'code') return null;
    return this.orderingOptions.find((o) => o.value === ord)?.label ?? ord;
  });

  newParty = {
    party_type: 'CLIENT' as PartyTypeFilter,
    name: '',
    tax_identifier: '',
    email: '',
    phone: '',
  };

  constructor() {
    effect(() => {
      const c = this.fin.activeCompany();
      if (c && this.isBrowser) {
        this.currentPage.set(1);
        this.loadThirdParties();
        this.fetchNextCode();
      }
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.loadThirdParties();
    this.fetchNextCode();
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
    if (this.createDialogOpen()) {
      this.closeCreateDialog();
    } else if (this.filtersOpen()) {
      this.cancelFilters();
    }
  }

  // ---------- Create Dialog ----------
  openCreateDialog(): void {
    this.filtersOpen.set(false);
    this.fetchNextCode();
    this.createDialogOpen.set(true);
  }

  closeCreateDialog(): void {
    this.createDialogOpen.set(false);
  }

  // ---------- Filter Dropdown ----------
  toggleFilters(): void {
    if (this.filtersOpen()) {
      this.cancelFilters();
    } else {
      this.syncDraftFromApplied();
      this.filtersOpen.set(true);
    }
  }

  private syncDraftFromApplied(): void {
    this.draftPartyType.set(this.selectedPartyType());
    this.draftActive.set(this.activeFilter());
    this.draftOrdering.set(this.selectedOrdering());
  }

  applyFilters(): void {
    this.selectedPartyType.set(this.draftPartyType());
    this.activeFilter.set(this.draftActive());
    this.selectedOrdering.set(this.draftOrdering() || 'code');
    this.currentPage.set(1);
    this.filtersOpen.set(false);
    this.loadThirdParties();
  }

  cancelFilters(): void {
    this.syncDraftFromApplied();
    this.filtersOpen.set(false);
  }

  resetFilters(): void {
    this.selectedPartyType.set(null);
    this.activeFilter.set('all');
    this.selectedOrdering.set('code');
    this.syncDraftFromApplied();
    this.currentPage.set(1);
    this.filtersOpen.set(false);
    this.loadThirdParties();
  }

  clearPartyTypeFilter(): void {
    this.selectedPartyType.set(null);
    this.draftPartyType.set(null);
    this.currentPage.set(1);
    this.loadThirdParties();
  }

  clearActiveFilter(): void {
    this.activeFilter.set('all');
    this.draftActive.set('all');
    this.currentPage.set(1);
    this.loadThirdParties();
  }

  clearOrderingFilter(): void {
    this.selectedOrdering.set('code');
    this.draftOrdering.set('code');
    this.currentPage.set(1);
    this.loadThirdParties();
  }

  onSearchChange(): void {
    this.currentPage.set(1);
    this.loadThirdParties();
  }

  goToPage(page: number): void {
    if (page < 1) return;
    this.currentPage.set(page);
    this.loadThirdParties();
  }

  // ---------- API Calls ----------
  loadThirdParties(): void {
    const cid = this.fin.activeCompany()?.id;
    const act = this.activeFilter();
    const isActive = act === 'all' ? undefined : act === 'true';

    this.isLoading.set(true);
    this.thirdPartiesApi
      .list({
        company: cid,
        party_type: this.selectedPartyType() ?? undefined,
        is_active: isActive,
        ordering: this.selectedOrdering() || undefined,
        page: this.currentPage(),
        search: this.partySearch.trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.thirdParties.set(res.results);
          this.totalCount.set(res.count);
          this.hasNextPage.set(Boolean(res.next));
          this.hasPrevPage.set(Boolean(res.previous));
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  fetchNextCode(): void {
    const cid = this.fin.activeCompany()?.id;
    if (!cid) return;
    this.thirdPartiesApi
      .nextCodeRetrieve({ company_id: cid, party_type: this.newParty.party_type })
      .subscribe({
        next: (res) => {
          const code = (res as unknown as Record<string, unknown>)['next_code'];
          if (typeof code === 'string') {
            this.nextAuxCode.set(code);
          }
        },
      });
  }

  createThirdParty(event: Event): void {
    event.preventDefault();
    const cid = this.fin.activeCompany()?.id;
    if (!cid || !this.newParty.name.trim() || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.thirdPartiesApi
      .create({
        company: cid,
        party_type: this.newParty.party_type,
        code:
          this.nextAuxCode() || (this.newParty.party_type === 'CLIENT' ? '41110099' : '40110099'),
        name: this.newParty.name.trim(),
        tax_identifier: this.newParty.tax_identifier.trim() || undefined,
        email: this.newParty.email.trim() || undefined,
        phone: this.newParty.phone.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this.newParty.name = '';
          this.newParty.tax_identifier = '';
          this.newParty.email = '';
          this.newParty.phone = '';
          this.createDialogOpen.set(false);
          this.loadThirdParties();
          this.fetchNextCode();
          this.toast.show(
            `Tiers « ${created.name} » créé avec le compte auxiliaire ${created.code}.`,
            'success',
            'user-check',
          );
        },
        error: (err: ApiError) => {
          this.isSubmitting.set(false);
          this.toast.show(err.message, 'error', 'alert-circle');
        },
      });
  }

  deleteThirdParty(tp: ThirdParty): void {
    this.thirdPartiesApi.destroy(tp.id).subscribe({
      next: () => {
        this.loadThirdParties();
        this.fetchNextCode();
        this.toast.show(`Tiers « ${tp.name} » supprimé.`, 'info', 'trash-2');
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }
}
