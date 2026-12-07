import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Branch,
  Company,
  Organization,
  RoleEnum,
  TenantsApiService,
  UserMembership,
  UserMembershipRequest,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import { ROLE_SELECT_OPTIONS, extractApiErrorMessage } from './tenants-reference';

@Component({
  selector: 'app-tenants-memberships-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  template: `
    <div class="space-y-5">
      <!-- Toolbar -->
      <div
        class="flex flex-col gap-3 rounded-2xl border border-surface-container bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex flex-1 flex-wrap items-center gap-2.5">
          <div class="relative min-w-[220px] flex-1 max-w-md">
            <lucide-icon
              name="search"
              size="15"
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
            />
            <input
              type="text"
              [ngModel]="searchTerm()"
              (ngModelChange)="searchTerm.set($event)"
              placeholder="Rechercher un collaborateur (nom, email, organisation)..."
              class="h-9 w-full rounded-xl border border-surface-container bg-surface-container-low pl-9 pr-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div class="w-56">
            <app-select
              [options]="roleFilterOptions"
              [ngModel]="roleFilter()"
              (ngModelChange)="roleFilter.set($event)"
              size="sm"
              placeholder="Tous les rôles RBAC"
            />
          </div>
        </div>

        <button
          type="button"
          (click)="openModal()"
          class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
        >
          <lucide-icon name="user-plus" size="14" />
          <span>Ajouter un Collaborateur</span>
        </button>
      </div>

      <!-- Memberships Table -->
      <div class="overflow-hidden rounded-2xl border border-surface-container bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr
                class="border-b border-surface-container bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-secondary"
              >
                <th class="px-4 py-3">Collaborateur</th>
                <th class="px-4 py-3">Rôle RBAC</th>
                <th class="px-4 py-3">Périmètre (Organisation / Société / Site)</th>
                <th class="px-4 py-3">Statut</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container text-xs">
              @for (m of filteredMemberships(); track m.id) {
                <tr class="hover:bg-surface-container-low/50 transition-colors">
                  <td class="px-4 py-3.5">
                    <div class="flex items-center gap-2.5">
                      <div
                        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary"
                      >
                        {{ initials(m.full_name) }}
                      </div>
                      <div>
                        <div class="font-bold text-on-surface">{{ m.full_name }}</div>
                        <div class="font-mono text-[11px] text-secondary">{{ m.email }}</div>
                      </div>
                    </div>
                  </td>

                  <td class="px-4 py-3.5">
                    <span
                      class="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-primary"
                    >
                      {{ m.role || 'COMPTABLE_SAISIE' }}
                    </span>
                    <div class="mt-0.5 text-[11px] text-secondary">{{ m.role_label }}</div>
                  </td>

                  <td class="px-4 py-3.5">
                    <div class="font-semibold text-on-surface">{{ m.organization_name }}</div>
                    <div class="text-[11px] text-secondary">
                      @if (m.company_name) {
                        Société : {{ m.company_name }}
                      } @else {
                        Périmètre Organisation (toutes sociétés)
                      }
                      @if (m.branch_name) {
                        · Site : {{ m.branch_name }}
                      }
                    </div>
                  </td>

                  <td class="px-4 py-3.5">
                    <span
                      class="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold"
                      [class]="
                        m.is_active !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      "
                    >
                      {{ m.is_active !== false ? 'Actif' : 'Désactivé' }}
                    </span>
                  </td>

                  <td class="px-4 py-3.5 text-right">
                    <div class="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        (click)="toggleActive(m)"
                        class="rounded-lg px-2 py-1 text-[11px] font-semibold text-secondary hover:bg-surface-container hover:text-on-surface cursor-pointer"
                      >
                        {{ m.is_active !== false ? 'Suspendre' : 'Activer' }}
                      </button>
                      <button
                        type="button"
                        (click)="openModal(m)"
                        title="Modifier l'habilitation"
                        class="rounded-lg p-1.5 text-secondary hover:bg-surface-container hover:text-on-surface cursor-pointer"
                      >
                        <lucide-icon name="file-edit" size="15" />
                      </button>
                      <button
                        type="button"
                        (click)="deleteMembership(m)"
                        title="Révoquer l'habilitation"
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
                    Aucune habilitation utilisateur trouvée.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL: CREATE / EDIT MEMBERSHIP -->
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
              {{ editingId() ? "Modifier l'Habilitation RBAC" : 'Ajouter un Collaborateur RBAC' }}
            </h3>
            <button
              type="button"
              (click)="modalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="saveMembership($event)">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Nom complet *</label>
                <input
                  type="text"
                  [(ngModel)]="form.full_name"
                  name="uName"
                  required
                  placeholder="Ex: Koné Aminata"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Email professionnel *</label>
                <input
                  type="email"
                  [(ngModel)]="form.email"
                  name="uEmail"
                  required
                  placeholder="a.kone@entreprise.ci"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Rôle RBAC *</label>
                <app-select
                  [options]="roleOptions"
                  [(ngModel)]="form.role"
                  name="uRole"
                  size="sm"
                />
              </div>

              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Organisation *</label>
                <app-select
                  [options]="orgOptions()"
                  [(ngModel)]="form.organization"
                  name="uOrg"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Société (optionnel)</label>
                <app-select
                  [options]="companyOptionalOptions()"
                  [(ngModel)]="form.company"
                  name="uCompany"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Établissement (optionnel)</label>
                <app-select
                  [options]="branchOptionalOptions()"
                  [(ngModel)]="form.branch"
                  name="uBranch"
                  size="sm"
                />
              </div>
            </div>

            <label class="flex items-center gap-2 pt-1 text-xs font-medium text-on-surface cursor-pointer">
              <input
                type="checkbox"
                [(ngModel)]="form.is_active"
                name="uActive"
                class="h-4 w-4 rounded text-primary"
              />
              <span>Habilitation active</span>
            </label>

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
                <span>{{ editingId() ? 'Mettre à jour' : 'Attribuer le rôle' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class TenantsMembershipsTabComponent {
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly memberships = input.required<readonly UserMembership[]>();
  readonly organizations = input.required<readonly Organization[]>();
  readonly companies = input.required<readonly Company[]>();
  readonly branches = input.required<readonly Branch[]>();

  readonly changed = output<void>();

  readonly roleOptions = ROLE_SELECT_OPTIONS;
  readonly roleFilterOptions: readonly SelectOption<string>[] = [
    { value: '', label: 'Tous les rôles RBAC' },
    ...ROLE_SELECT_OPTIONS,
  ];

  readonly searchTerm = signal('');
  readonly roleFilter = signal('');
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editingId = signal<string | null>(null);

  form: {
    organization: string;
    company: string;
    branch: string;
    full_name: string;
    email: string;
    role: RoleEnum;
    is_active: boolean;
  } = {
    organization: '',
    company: '',
    branch: '',
    full_name: '',
    email: '',
    role: 'COMPTABLE_SAISIE',
    is_active: true,
  };

  readonly orgOptions = computed<readonly SelectOption<string>[]>(() =>
    this.organizations().map((o) => ({ value: o.id, label: o.name, badge: o.org_type })),
  );

  readonly companyOptionalOptions = computed<readonly SelectOption<string>[]>(() => [
    { value: '', label: 'Toute l’organisation' },
    ...this.companies().map((c) => ({ value: c.id, label: c.name, badge: c.tax_regime })),
  ]);

  readonly branchOptionalOptions = computed<readonly SelectOption<string>[]>(() => [
    { value: '', label: 'Tous les sites' },
    ...this.branches().map((b) => ({ value: b.id, label: b.name, badge: b.code })),
  ]);

  readonly filteredMemberships = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();
    return this.memberships().filter((m) => {
      if (role && m.role !== role) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.organization_name ?? '').toLowerCase().includes(q) ||
        (m.company_name ?? '').toLowerCase().includes(q)
      );
    });
  });

  initials(name: string): string {
    const parts = (name || 'U').split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  openModal(m?: UserMembership): void {
    if (m) {
      this.editingId.set(m.id);
      this.form = {
        organization: m.organization,
        company: m.company ?? '',
        branch: m.branch ?? '',
        full_name: m.full_name,
        email: m.email,
        role: m.role ?? 'COMPTABLE_SAISIE',
        is_active: m.is_active !== false,
      };
    } else {
      this.editingId.set(null);
      this.form = {
        organization: this.organizations()[0]?.id ?? '',
        company: '',
        branch: '',
        full_name: '',
        email: '',
        role: 'COMPTABLE_SAISIE',
        is_active: true,
      };
    }
    this.modalOpen.set(true);
  }

  saveMembership(event: Event): void {
    event.preventDefault();
    if (!this.form.organization || !this.form.full_name.trim() || !this.form.email.trim() || this.saving()) {
      return;
    }

    const payload: UserMembershipRequest = {
      organization: this.form.organization,
      company: this.form.company || null,
      branch: this.form.branch || null,
      full_name: this.form.full_name.trim(),
      email: this.form.email.trim(),
      role: this.form.role,
      is_active: this.form.is_active,
    };

    this.saving.set(true);
    const id = this.editingId();
    const req$ = id
      ? this.tenantsApi.membershipsUpdate(id, payload)
      : this.tenantsApi.membershipsCreate(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(
          id
            ? `Habilitation de « ${saved.full_name} » mise à jour.`
            : `Collaborateur « ${saved.full_name} » habilité (${saved.role}).`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement de l'habilitation."));
      },
    });
  }

  toggleActive(m: UserMembership): void {
    const nextActive = m.is_active === false;
    this.tenantsApi.membershipsPartialUpdate(m.id, { is_active: nextActive }).subscribe({
      next: () => {
        this.toast.success(
          nextActive ? `Accès de « ${m.full_name} » réactivé.` : `Accès de « ${m.full_name} » suspendu.`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, "Impossible de modifier le statut de l'habilitation."));
      },
    });
  }

  async deleteMembership(m: UserMembership): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: "Révoquer l'habilitation RBAC",
      message: `Révoquer et supprimer l'accès de « ${m.full_name} » (${m.email}) ?`,
      description: 'Cet utilisateur ne pourra plus accéder au périmètre assigné.',
      tone: 'danger',
      confirmText: 'Révoquer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.membershipsDestroy(m.id).subscribe({
      next: () => {
        this.toast.success(`Habilitation de « ${m.full_name} » révoquée.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, "Impossible de révoquer cette habilitation."));
      },
    });
  }
}
