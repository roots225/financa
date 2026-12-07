import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Company,
  ExternalMandate,
  ExternalMandateRequest,
  MandateTypeEnum,
  Organization,
  TenantsApiService,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import { MANDATE_TYPE_OPTIONS, extractApiErrorMessage, orgTypeBadgeClass } from './tenants-reference';

@Component({
  selector: 'app-tenants-mandates-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  template: `
    <div class="space-y-5">
      <!-- Toolbar -->
      <div
        class="flex flex-col gap-3 rounded-2xl border border-surface-container bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 class="text-base font-bold text-on-surface">
            Mandats Externes B2B ({{ mandates().length }})
          </h2>
          <p class="text-xs text-secondary">
            Supervision par Centre de Gestion Agréé (CGA), Tenue/Révision par Cabinet d'Expertise Comptable ou Audit Légal CAC
          </p>
        </div>
        <button
          type="button"
          (click)="openMandateModal()"
          class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
        >
          <lucide-icon name="plus" size="14" />
          <span>Accorder un Mandat Externe</span>
        </button>
      </div>

      <!-- Mandates Table -->
      <div class="overflow-hidden rounded-2xl border border-surface-container bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr
                class="border-b border-surface-container bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-secondary"
              >
                <th class="px-4 py-3">Société Mandante</th>
                <th class="px-4 py-3">Partenaire (CGA / Cabinet / CAC)</th>
                <th class="px-4 py-3">Mission & Droits</th>
                <th class="px-4 py-3">Période & Statut</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container text-xs">
              @for (m of mandates(); track m.id) {
                <tr class="hover:bg-surface-container-low/50 transition-colors">
                  <td class="px-4 py-3.5 font-bold text-on-surface">
                    {{ m.company_name }}
                  </td>

                  <td class="px-4 py-3.5">
                    <div class="font-semibold text-on-surface">{{ m.partner_organization_name }}</div>
                    <span
                      class="mt-1 inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold"
                      [class]="orgTypeBadgeClass(m.partner_organization_type)"
                    >
                      {{ m.partner_organization_type }}
                    </span>
                  </td>

                  <td class="px-4 py-3.5">
                    <div class="font-medium text-on-surface">{{ m.mandate_type_label || m.mandate_type }}</div>
                    <div class="mt-1 flex flex-wrap gap-1">
                      <span
                        class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        [class]="
                          m.can_post_entries
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        "
                      >
                        {{ m.can_post_entries ? 'Saisie autorisée' : 'Lecture seule' }}
                      </span>
                      @if (m.can_close_fiscal_year) {
                        <span class="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          Clôture exercice
                        </span>
                      }
                    </div>
                  </td>

                  <td class="px-4 py-3.5">
                    <div class="font-mono text-[11px] text-secondary">
                      {{ m.start_date }} → {{ m.end_date || 'Indéterminée' }}
                    </div>
                    <span
                      class="mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold"
                      [class]="
                        m.is_active !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      "
                    >
                      {{ m.is_active !== false ? 'Mandat Actif' : 'Révoqué' }}
                    </span>
                  </td>

                  <td class="px-4 py-3.5 text-right">
                    <div class="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        (click)="toggleMandateActive(m)"
                        class="rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                        [class]="
                          m.is_active !== false
                            ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        "
                      >
                        {{ m.is_active !== false ? 'Révoquer' : 'Réactiver' }}
                      </button>
                      <button
                        type="button"
                        (click)="openMandateModal(m)"
                        title="Modifier"
                        class="rounded-lg p-1.5 text-secondary hover:bg-surface-container hover:text-on-surface cursor-pointer"
                      >
                        <lucide-icon name="file-edit" size="15" />
                      </button>
                      <button
                        type="button"
                        (click)="deleteMandate(m)"
                        title="Supprimer"
                        class="rounded-lg p-1.5 text-secondary hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <lucide-icon name="trash-2" size="15" />
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="px-6 py-10 text-center text-secondary">
                    Aucun mandat externe B2B configuré.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL: CREATE / EDIT MANDATE -->
    @if (modalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="modalOpen.set(false)"
      >
        <div
          class="w-full max-w-lg rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <h3 class="text-base font-bold text-on-surface">
              {{ editingId() ? 'Modifier le Mandat Externe' : 'Accorder un Mandat Externe B2B' }}
            </h3>
            <button
              type="button"
              (click)="modalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="saveMandate($event)">
            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Société Mandante *</label>
              <app-select
                [options]="companyOptions()"
                [(ngModel)]="form.company"
                name="mCompany"
                size="sm"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface"
                >Organisation Partenaire (CGA / Cabinet / CAC) *</label
              >
              <app-select
                [options]="orgOptions()"
                [(ngModel)]="form.partner_organization"
                name="mPartner"
                size="sm"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Type de Mission</label>
              <app-select
                [options]="mandateTypeOptions"
                [(ngModel)]="form.mandate_type"
                name="mType"
                size="sm"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Date de début *</label>
                <input
                  type="date"
                  [(ngModel)]="form.start_date"
                  name="mStart"
                  required
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Date de fin (optionnel)</label>
                <input
                  type="date"
                  [(ngModel)]="form.end_date"
                  name="mEnd"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
            </div>

            <div class="space-y-2 rounded-xl border border-surface-container bg-surface-container-low p-3">
              <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="form.can_post_entries"
                  name="mPost"
                  class="h-4 w-4 rounded text-primary"
                />
                <span>Autoriser la saisie & validation d'écritures comptables</span>
              </label>

              <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="form.can_close_fiscal_year"
                  name="mCloseFy"
                  class="h-4 w-4 rounded text-primary"
                />
                <span>Autoriser la clôture d'exercice fiscal</span>
              </label>

              <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="form.is_active"
                  name="mActive"
                  class="h-4 w-4 rounded text-primary"
                />
                <span>Mandat actif</span>
              </label>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="modalOpen.set(false)"
                class="rounded-xl border border-surface-container px-4 py-2 text-xs font-semibold text-secondary hover:bg-surface-container-low cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                [disabled]="saving()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
              >
                <lucide-icon [name]="saving() ? 'loader-2' : 'save'" size="14" [class.animate-spin]="saving()" />
                <span>{{ editingId() ? 'Mettre à jour' : 'Accorder le mandat' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class TenantsMandatesTabComponent {
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly mandates = input.required<readonly ExternalMandate[]>();
  readonly companies = input.required<readonly Company[]>();
  readonly organizations = input.required<readonly Organization[]>();
  readonly activeCompanyId = input<string | null>(null);

  readonly changed = output<void>();

  readonly mandateTypeOptions = MANDATE_TYPE_OPTIONS;
  readonly orgTypeBadgeClass = orgTypeBadgeClass;

  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editingId = signal<string | null>(null);

  form: {
    company: string;
    partner_organization: string;
    mandate_type: MandateTypeEnum;
    can_post_entries: boolean;
    can_close_fiscal_year: boolean;
    start_date: string;
    end_date: string;
    is_active: boolean;
  } = {
    company: '',
    partner_organization: '',
    mandate_type: 'MANDAT_CGA',
    can_post_entries: true,
    can_close_fiscal_year: false,
    start_date: '2026-01-01',
    end_date: '',
    is_active: true,
  };

  readonly companyOptions = computed<readonly SelectOption<string>[]>(() =>
    this.companies().map((c) => ({ value: c.id, label: c.name, badge: c.tax_regime })),
  );

  readonly orgOptions = computed<readonly SelectOption<string>[]>(() =>
    this.organizations().map((o) => ({ value: o.id, label: o.name, badge: o.org_type })),
  );

  openMandateModal(m?: ExternalMandate): void {
    if (m) {
      this.editingId.set(m.id);
      this.form = {
        company: m.company,
        partner_organization: m.partner_organization,
        mandate_type: m.mandate_type ?? 'MANDAT_CGA',
        can_post_entries: Boolean(m.can_post_entries),
        can_close_fiscal_year: Boolean(m.can_close_fiscal_year),
        start_date: m.start_date,
        end_date: m.end_date ?? '',
        is_active: m.is_active !== false,
      };
    } else {
      this.editingId.set(null);
      const partnerOrg =
        this.organizations().find((o) => o.org_type === 'CGA' || o.org_type === 'ACCOUNTING_FIRM') ??
        this.organizations()[0];
      this.form = {
        company: this.activeCompanyId() || this.companies()[0]?.id || '',
        partner_organization: partnerOrg?.id ?? '',
        mandate_type: 'MANDAT_CGA',
        can_post_entries: true,
        can_close_fiscal_year: false,
        start_date: new Date().toISOString().slice(0, 10),
        end_date: '',
        is_active: true,
      };
    }
    this.modalOpen.set(true);
  }

  saveMandate(event: Event): void {
    event.preventDefault();
    if (!this.form.company || !this.form.partner_organization || this.saving()) return;

    const payload: ExternalMandateRequest = {
      company: this.form.company,
      partner_organization: this.form.partner_organization,
      mandate_type: this.form.mandate_type,
      can_post_entries: this.form.can_post_entries,
      can_close_fiscal_year: this.form.can_close_fiscal_year,
      start_date: this.form.start_date,
      end_date: this.form.end_date || null,
      is_active: this.form.is_active,
    };

    this.saving.set(true);
    const id = this.editingId();
    const req$ = id
      ? this.tenantsApi.mandatesUpdate(id, payload)
      : this.tenantsApi.mandatesCreate(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(id ? 'Mandat externe mis à jour.' : 'Mandat externe accordé avec succès.');
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement du mandat."));
      },
    });
  }

  toggleMandateActive(m: ExternalMandate): void {
    const nextActive = m.is_active === false;
    this.tenantsApi.mandatesPartialUpdate(m.id, { is_active: nextActive }).subscribe({
      next: () => {
        this.toast.success(nextActive ? 'Mandat réactivé.' : 'Mandat révoqué.');
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, 'Impossible de modifier ce mandat.'));
      },
    });
  }

  async deleteMandate(m: ExternalMandate): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer le mandat externe',
      message: `Supprimer définitivement le mandat de « ${m.partner_organization_name} » sur « ${m.company_name} » ?`,
      description: "L'accès externe du partenaire sera immédiatement révoqué.",
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.mandatesDestroy(m.id).subscribe({
      next: () => {
        this.toast.success('Mandat externe supprimé.');
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, 'Impossible de supprimer ce mandat.'));
      },
    });
  }
}
