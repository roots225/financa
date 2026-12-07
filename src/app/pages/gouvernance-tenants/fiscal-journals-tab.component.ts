import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Company,
  FiscalYear,
  FiscalYearRequest,
  FiscalYearStatus,
  Journal,
  JournalRequest,
  JournalType,
  TenantsApiService,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import { extractApiErrorMessage } from './tenants-reference';

@Component({
  selector: 'app-tenants-fiscal-journals-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  template: `
    <div class="space-y-6">
      <!-- Company Scope Filter Bar -->
      <div
        class="flex flex-col gap-3 rounded-2xl border border-surface-container bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex items-center gap-2.5">
          <lucide-icon name="filter" size="16" class="text-primary" />
          <span class="text-xs font-bold text-on-surface">Périmètre Société :</span>
          <div class="w-64">
            <app-select
              [options]="companyFilterOptions()"
              [ngModel]="companyFilter()"
              (ngModelChange)="companyFilter.set($event)"
              size="sm"
              placeholder="Toutes les sociétés"
            />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="openFyModal()"
            class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
          >
            <lucide-icon name="calendar" size="14" />
            <span>Ouvrir un Exercice</span>
          </button>
          <button
            type="button"
            (click)="openJournalModal()"
            class="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-high px-3.5 py-2 text-xs font-bold text-on-surface hover:bg-surface-container cursor-pointer"
          >
            <lucide-icon name="book-open" size="14" />
            <span>Nouveau Journal</span>
          </button>
        </div>
      </div>

      <!-- SECTION 1: EXERCICES COMPTABLES -->
      <section class="rounded-2xl border border-surface-container bg-white p-5 shadow-sm space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-base font-bold text-on-surface">
              Exercices Comptables ({{ filteredFiscalYears().length }})
            </h2>
            <p class="text-xs text-secondary">
              Ouverture, période légale OHADA (01/01 — 31/12), statut et verrouillage de clôture
            </p>
          </div>
          <div class="hidden sm:flex items-center gap-1.5">
            @for (st of fiscalYearStatuses(); track st.id) {
              <span
                class="rounded-full border border-surface-container bg-surface-container-low px-2.5 py-0.5 font-mono text-[10px] font-semibold text-secondary"
              >
                {{ st.code }} : {{ st.label }}
              </span>
            }
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr
                class="border-b border-surface-container bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-secondary"
              >
                <th class="px-3 py-2.5 rounded-l-lg">Exercice & Société</th>
                <th class="px-3 py-2.5">Période Fiscale</th>
                <th class="px-3 py-2.5">Statut</th>
                <th class="px-3 py-2.5">Verrouillage</th>
                <th class="px-3 py-2.5 text-right rounded-r-lg">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container text-xs">
              @for (fy of filteredFiscalYears(); track fy.id) {
                <tr class="hover:bg-surface-container-low/50 transition-colors">
                  <td class="px-3 py-3">
                    <div class="font-bold text-on-surface">{{ fy.name }}</div>
                    <div class="text-[11px] text-secondary">{{ companyNameById(fy.company) }}</div>
                  </td>
                  <td class="px-3 py-3 font-mono text-[11px] text-on-surface">
                    {{ fy.start_date }} → {{ fy.end_date }}
                  </td>
                  <td class="px-3 py-3">
                    <span
                      class="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold"
                      [class]="
                        fy.is_closed
                          ? 'bg-slate-100 text-slate-700 border-slate-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      "
                    >
                      {{ fy.status_label || fy.status_code }}
                    </span>
                  </td>
                  <td class="px-3 py-3">
                    @if (fy.is_closed) {
                      <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                        <lucide-icon name="lock" size="13" />
                        Clôturé
                      </span>
                    } @else {
                      <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                        <lucide-icon name="unlock" size="13" />
                        Ouvert à la saisie
                      </span>
                    }
                  </td>
                  <td class="px-3 py-3 text-right">
                    <div class="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        (click)="openFyModal(fy)"
                        title="Modifier l'exercice"
                        class="rounded-lg p-1.5 text-secondary hover:bg-surface-container hover:text-on-surface cursor-pointer"
                      >
                        <lucide-icon name="file-edit" size="15" />
                      </button>
                      <button
                        type="button"
                        (click)="deleteFiscalYear(fy)"
                        title="Supprimer l'exercice vierge"
                        class="rounded-lg p-1.5 text-secondary hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <lucide-icon name="trash-2" size="15" />
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="px-4 py-8 text-center text-secondary">
                    Aucun exercice comptable pour ce filtre.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION 2: JOURNAUX COMPTABLES AUXILIAIRES SYSCOHADA -->
      <section class="rounded-2xl border border-surface-container bg-white p-5 shadow-sm space-y-4">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-base font-bold text-on-surface">
              Journaux Comptables Auxiliaires SYSCOHADA ({{ filteredJournals().length }})
            </h2>
            <p class="text-xs text-secondary">
              Achats (ACH), Ventes (VTE), Banques (BQ), Caisse (CA), Opérations Diverses (OD) et À-Nouveaux (AN)
            </p>
          </div>
          <div class="relative w-56">
            <lucide-icon
              name="search"
              size="14"
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
            />
            <input
              type="text"
              [ngModel]="journalSearch()"
              (ngModelChange)="journalSearch.set($event)"
              placeholder="Code ou libellé..."
              class="h-9 w-full rounded-xl border border-surface-container bg-surface-container-low pl-8 pr-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          @for (j of filteredJournals(); track j.id) {
            <div
              class="rounded-xl border border-surface-container bg-surface-container-low/60 p-4 flex flex-col justify-between gap-3"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-start gap-2.5 min-w-0">
                  <span
                    class="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs font-bold text-primary"
                  >
                    {{ j.code }}
                  </span>
                  <div class="min-w-0">
                    <div class="truncate text-xs font-bold text-on-surface">{{ j.name }}</div>
                    <div class="text-[11px] text-secondary">{{ j.journal_type_name || j.journal_type_code }}</div>
                    <div class="mt-0.5 text-[10px] text-secondary truncate">
                      {{ companyNameById(j.company) }}
                    </div>
                  </div>
                </div>
                <div class="flex flex-col items-end gap-1 shrink-0">
                  @if (j.is_financial) {
                    <span class="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                      Trésorerie
                    </span>
                  }
                  <span
                    class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    [class]="
                      j.is_active !== false
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    "
                  >
                    {{ j.is_active !== false ? 'Actif' : 'Inactif' }}
                  </span>
                </div>
              </div>

              <div class="flex items-center justify-end gap-1 border-t border-surface-container pt-2">
                <button
                  type="button"
                  (click)="toggleJournalActive(j)"
                  class="rounded-lg px-2 py-1 text-[11px] font-semibold text-secondary hover:bg-white hover:text-on-surface cursor-pointer"
                >
                  {{ j.is_active !== false ? 'Désactiver' : 'Activer' }}
                </button>
                <button
                  type="button"
                  (click)="openJournalModal(j)"
                  class="rounded-lg px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10 cursor-pointer"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  (click)="deleteJournal(j)"
                  class="rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          } @empty {
            <div class="col-span-full py-6 text-center text-xs text-secondary">
              Aucun journal comptable trouvé.
            </div>
          }
        </div>
      </section>
    </div>

    <!-- MODAL: CREATE / EDIT FISCAL YEAR -->
    @if (fyModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="fyModalOpen.set(false)"
      >
        <div
          class="w-full max-w-lg rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <h3 class="text-base font-bold text-on-surface">
              {{ editingFyId() ? "Modifier l'Exercice Comptable" : 'Ouvrir un Nouvel Exercice Comptable' }}
            </h3>
            <button
              type="button"
              (click)="fyModalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="saveFiscalYear($event)">
            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Société *</label>
              <app-select
                [options]="companySelectOptions()"
                [(ngModel)]="fyForm.company"
                name="fyCompany"
                size="sm"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Intitulé de l'exercice *</label>
              <input
                type="text"
                [(ngModel)]="fyForm.name"
                name="fyName"
                required
                placeholder="Ex: Exercice 2027"
                class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Date d'ouverture *</label>
                <input
                  type="date"
                  [(ngModel)]="fyForm.start_date"
                  name="fyStart"
                  required
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Date de clôture *</label>
                <input
                  type="date"
                  [(ngModel)]="fyForm.end_date"
                  name="fyEnd"
                  required
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Statut d'exercice *</label>
              <app-select
                [options]="fyStatusOptions()"
                [(ngModel)]="fyForm.status"
                name="fyStatus"
                size="sm"
              />
            </div>

            <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
              <input
                type="checkbox"
                [(ngModel)]="fyForm.is_closed"
                name="fyClosed"
                class="h-4 w-4 rounded text-primary"
              />
              <span>Verrouiller définitivement l'exercice (clôturé)</span>
            </label>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="fyModalOpen.set(false)"
                class="rounded-xl border border-surface-container px-4 py-2 text-xs font-semibold text-secondary hover:bg-surface-container-low cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                [disabled]="saving()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
              >
                <lucide-icon
                  [name]="saving() ? 'loader-2' : 'save'"
                  size="14"
                  [class.animate-spin]="saving()"
                />
                <span>{{ editingFyId() ? 'Enregistrer' : 'Ouvrir' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- MODAL: CREATE / EDIT JOURNAL -->
    @if (journalModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="journalModalOpen.set(false)"
      >
        <div
          class="w-full max-w-lg rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <h3 class="text-base font-bold text-on-surface">
              {{ editingJournalId() ? 'Modifier le Journal Comptable' : 'Nouveau Journal Comptable Auxiliaire' }}
            </h3>
            <button
              type="button"
              (click)="journalModalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="saveJournal($event)">
            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Société *</label>
              <app-select
                [options]="companySelectOptions()"
                [(ngModel)]="journalForm.company"
                name="jCompany"
                size="sm"
              />
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Code *</label>
                <input
                  type="text"
                  [(ngModel)]="journalForm.code"
                  name="jCode"
                  required
                  maxlength="10"
                  placeholder="BQ2"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div class="col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Intitulé *</label>
                <input
                  type="text"
                  [(ngModel)]="journalForm.name"
                  name="jName"
                  required
                  placeholder="Ex: Banque Ecobank CI"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Type de journal SYSCOHADA *</label>
              <app-select
                [options]="journalTypeOptions()"
                [(ngModel)]="journalForm.journal_type"
                name="jType"
                size="sm"
              />
            </div>

            <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
              <input
                type="checkbox"
                [(ngModel)]="journalForm.is_active"
                name="jActive"
                class="h-4 w-4 rounded text-primary"
              />
              <span>Journal actif</span>
            </label>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="journalModalOpen.set(false)"
                class="rounded-xl border border-surface-container px-4 py-2 text-xs font-semibold text-secondary hover:bg-surface-container-low cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                [disabled]="saving()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
              >
                <lucide-icon
                  [name]="saving() ? 'loader-2' : 'save'"
                  size="14"
                  [class.animate-spin]="saving()"
                />
                <span>{{ editingJournalId() ? 'Enregistrer' : 'Créer le journal' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class TenantsFiscalJournalsTabComponent {
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly companies = input.required<readonly Company[]>();
  readonly fiscalYears = input.required<readonly FiscalYear[]>();
  readonly fiscalYearStatuses = input.required<readonly FiscalYearStatus[]>();
  readonly journals = input.required<readonly Journal[]>();
  readonly journalTypes = input.required<readonly JournalType[]>();
  readonly activeCompanyId = input<string | null>(null);

  readonly changed = output<void>();

  readonly companyFilter = signal('');
  readonly journalSearch = signal('');
  readonly saving = signal(false);

  // Fiscal year modal
  readonly fyModalOpen = signal(false);
  readonly editingFyId = signal<string | null>(null);
  fyForm: {
    company: string;
    name: string;
    start_date: string;
    end_date: string;
    status: number;
    is_closed: boolean;
  } = {
    company: '',
    name: 'Exercice 2026',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    status: 1,
    is_closed: false,
  };

  // Journal modal
  readonly journalModalOpen = signal(false);
  readonly editingJournalId = signal<string | null>(null);
  journalForm: {
    company: string;
    code: string;
    name: string;
    journal_type: number;
    is_active: boolean;
  } = {
    company: '',
    code: '',
    name: '',
    journal_type: 1,
    is_active: true,
  };

  readonly companySelectOptions = computed<readonly SelectOption<string>[]>(() =>
    this.companies().map((c) => ({ value: c.id, label: c.name, badge: c.tax_regime })),
  );

  readonly companyFilterOptions = computed<readonly SelectOption<string>[]>(() => [
    { value: '', label: 'Toutes les sociétés' },
    ...this.companySelectOptions(),
  ]);

  readonly fyStatusOptions = computed<readonly SelectOption<number>[]>(() => {
    const list = this.fiscalYearStatuses();
    if (list.length === 0) {
      return [
        { value: 1, label: 'En cours / Ouvert', badge: 'OUVERT' },
        { value: 2, label: 'En clôture', badge: 'CLOTURE' },
        { value: 3, label: 'Clôturé définitivement', badge: 'CLOS' },
      ];
    }
    return list.map((s) => ({ value: s.id, label: s.label, badge: s.code }));
  });

  readonly journalTypeOptions = computed<readonly SelectOption<number>[]>(() => {
    const list = this.journalTypes();
    if (list.length === 0) {
      return [
        { value: 1, label: 'Journal des Achats', badge: 'ACH' },
        { value: 2, label: 'Journal des Ventes', badge: 'VTE' },
        { value: 3, label: 'Journal de Banque', badge: 'BQ' },
        { value: 4, label: 'Journal de Caisse', badge: 'CA' },
        { value: 5, label: 'Opérations Diverses', badge: 'OD' },
        { value: 6, label: 'Report à Nouveau', badge: 'AN' },
      ];
    }
    return list.map((t) => ({ value: t.id, label: t.name, badge: t.code }));
  });

  readonly filteredFiscalYears = computed(() => {
    const cid = this.companyFilter();
    if (!cid) return this.fiscalYears();
    return this.fiscalYears().filter((f) => f.company === cid);
  });

  readonly filteredJournals = computed(() => {
    const cid = this.companyFilter();
    const q = this.journalSearch().trim().toLowerCase();
    return this.journals().filter((j) => {
      if (cid && j.company !== cid) return false;
      if (!q) return true;
      return (
        j.code.toLowerCase().includes(q) ||
        j.name.toLowerCase().includes(q) ||
        (j.journal_type_name ?? '').toLowerCase().includes(q)
      );
    });
  });

  companyNameById(id: string): string {
    return this.companies().find((c) => c.id === id)?.name ?? id.slice(0, 8);
  }

  openFyModal(fy?: FiscalYear): void {
    if (fy) {
      this.editingFyId.set(fy.id);
      this.fyForm = {
        company: fy.company,
        name: fy.name,
        start_date: fy.start_date,
        end_date: fy.end_date,
        status: fy.status,
        is_closed: Boolean(fy.is_closed),
      };
    } else {
      this.editingFyId.set(null);
      const nextYear = new Date().getFullYear() + 1;
      this.fyForm = {
        company: this.companyFilter() || this.activeCompanyId() || this.companies()[0]?.id || '',
        name: `Exercice ${nextYear}`,
        start_date: `${nextYear}-01-01`,
        end_date: `${nextYear}-12-31`,
        status: this.fiscalYearStatuses()[0]?.id ?? 1,
        is_closed: false,
      };
    }
    this.fyModalOpen.set(true);
  }

  saveFiscalYear(event: Event): void {
    event.preventDefault();
    if (!this.fyForm.company || !this.fyForm.name.trim() || this.saving()) return;

    const payload: FiscalYearRequest = {
      company: this.fyForm.company,
      name: this.fyForm.name.trim(),
      start_date: this.fyForm.start_date,
      end_date: this.fyForm.end_date,
      status: Number(this.fyForm.status),
      is_closed: this.fyForm.is_closed,
    };

    this.saving.set(true);
    const id = this.editingFyId();
    const req$ = id
      ? this.tenantsApi.fiscalYearsUpdate(id, payload)
      : this.tenantsApi.fiscalYearsCreate(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.fyModalOpen.set(false);
        this.toast.success(
          id ? `Exercice « ${saved.name} » mis à jour.` : `Exercice « ${saved.name} » ouvert.`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement de l'exercice."));
      },
    });
  }

  async deleteFiscalYear(fy: FiscalYear): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: "Supprimer l'exercice comptable",
      message: `Supprimer « ${fy.name} » ?`,
      description: 'Seuls les exercices comptables vierges sans écriture peuvent être supprimés.',
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.fiscalYearsDestroy(fy.id).subscribe({
      next: () => {
        this.toast.success(`Exercice « ${fy.name} » supprimé.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, "Impossible de supprimer cet exercice."));
      },
    });
  }

  openJournalModal(j?: Journal): void {
    if (j) {
      this.editingJournalId.set(j.id);
      this.journalForm = {
        company: j.company,
        code: j.code,
        name: j.name,
        journal_type: j.journal_type,
        is_active: j.is_active !== false,
      };
    } else {
      this.editingJournalId.set(null);
      this.journalForm = {
        company: this.companyFilter() || this.activeCompanyId() || this.companies()[0]?.id || '',
        code: '',
        name: '',
        journal_type: this.journalTypes()[0]?.id ?? 1,
        is_active: true,
      };
    }
    this.journalModalOpen.set(true);
  }

  saveJournal(event: Event): void {
    event.preventDefault();
    if (!this.journalForm.company || !this.journalForm.code.trim() || !this.journalForm.name.trim() || this.saving()) {
      return;
    }

    const payload: JournalRequest = {
      company: this.journalForm.company,
      code: this.journalForm.code.trim().toUpperCase(),
      name: this.journalForm.name.trim(),
      journal_type: Number(this.journalForm.journal_type),
      is_active: this.journalForm.is_active,
    };

    this.saving.set(true);
    const id = this.editingJournalId();
    const req$ = id
      ? this.tenantsApi.journalsUpdate(id, payload)
      : this.tenantsApi.journalsCreate(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.journalModalOpen.set(false);
        this.toast.success(
          id
            ? `Journal « ${saved.code} — ${saved.name} » mis à jour.`
            : `Journal « ${saved.code} — ${saved.name} » créé.`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement du journal."));
      },
    });
  }

  toggleJournalActive(j: Journal): void {
    const nextActive = j.is_active === false;
    this.tenantsApi.journalsPartialUpdate(j.id, { is_active: nextActive }).subscribe({
      next: () => {
        this.toast.success(`Journal ${j.code} ${nextActive ? 'activé' : 'désactivé'}.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, 'Impossible de modifier le statut du journal.'));
      },
    });
  }

  async deleteJournal(j: Journal): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer le journal comptable',
      message: `Supprimer le journal « ${j.code} — ${j.name} » ?`,
      description: 'Seuls les journaux non mouvementés peuvent être supprimés.',
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.journalsDestroy(j.id).subscribe({
      next: () => {
        this.toast.success(`Journal ${j.code} supprimé.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, 'Impossible de supprimer ce journal.'));
      },
    });
  }
}
