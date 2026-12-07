import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Branch,
  BranchRequest,
  BusinessSectorEnum,
  Company,
  CompanyRequest,
  CompanyTaxRegimeEnum,
  Country,
  Currency,
  Organization,
  RniSubCategoryEnum,
  TenantsApiService,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import {
  BUSINESS_SECTOR_SELECT_OPTIONS,
  RNI_SUB_CATEGORY_OPTIONS,
  TAX_REGIME_SELECT_OPTIONS,
  extractApiErrorMessage,
} from './tenants-reference';

@Component({
  selector: 'app-tenants-companies-branches-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  template: `
    <div class="space-y-6">
      <!-- SECTION 1: DOSSIERS SOCIÉTÉS -->
      <section class="rounded-2xl border border-surface-container bg-white p-5 shadow-sm space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-base font-bold text-on-surface">
              Dossiers Sociétés & Paramètres Fiscaux ({{ filteredCompanies().length }})
            </h2>
            <p class="text-xs text-secondary">
              Gestion des entreprises clientes, filiales et adhérents (régime OHADA, secteur, exonérations CGA / Startup / BRVM)
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="relative w-56">
              <lucide-icon
                name="search"
                size="14"
                class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
              />
              <input
                type="text"
                [ngModel]="companySearch()"
                (ngModelChange)="companySearch.set($event)"
                placeholder="Filtrer sociétés, NCC..."
                class="h-9 w-full rounded-xl border border-surface-container bg-surface-container-low pl-8 pr-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <button
              type="button"
              (click)="openCompanyModal()"
              class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
            >
              <lucide-icon name="plus" size="14" />
              <span>Nouveau Dossier Société</span>
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr
                class="border-b border-surface-container bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-secondary"
              >
                <th class="px-3 py-2.5 rounded-l-lg">Société & Organisation</th>
                <th class="px-3 py-2.5">Pays & Devise</th>
                <th class="px-3 py-2.5">Régime & Secteur</th>
                <th class="px-3 py-2.5">Statuts Fiscaux</th>
                <th class="px-3 py-2.5 text-right rounded-r-lg">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container text-xs">
              @for (c of filteredCompanies(); track c.id) {
                <tr
                  class="transition-colors hover:bg-surface-container-low/50"
                  [class.bg-teal-50/40]="activeCompanyId() === c.id"
                >
                  <td class="px-3 py-3">
                    <div class="flex items-center gap-2.5">
                      <div
                        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold"
                        [class.bg-primary]="activeCompanyId() === c.id"
                        [class.text-white]="activeCompanyId() === c.id"
                        [class.bg-surface-container]="activeCompanyId() !== c.id"
                        [class.text-primary]="activeCompanyId() !== c.id"
                      >
                        {{ (c.country_code || 'CI').slice(0, 2) }}
                      </div>
                      <div>
                        <div class="flex items-center gap-1.5">
                          <span class="font-bold text-on-surface">{{ c.name }}</span>
                          @if (activeCompanyId() === c.id) {
                            <span
                              class="rounded-full bg-brand-teal/20 px-2 py-0.5 text-[10px] font-bold text-primary"
                            >
                              Actif
                            </span>
                          }
                        </div>
                        <div class="text-[11px] text-secondary">
                          {{ c.organization_name || 'Organisation' }} · NCC :
                          <span class="font-mono">{{ c.tax_number || '—' }}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td class="px-3 py-3">
                    <div class="font-medium text-on-surface">{{ c.country_name || c.country_code }}</div>
                    <div class="font-mono text-[11px] text-secondary">
                      {{ c.currency_code }} ({{ c.currency_symbol || 'FCFA' }})
                    </div>
                  </td>

                  <td class="px-3 py-3">
                    <div class="flex items-center gap-1.5">
                      <span
                        class="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-bold text-primary"
                      >
                        {{ c.tax_regime || 'RSI' }}
                      </span>
                      @if (c.is_vat_subject) {
                        <span
                          class="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700"
                          >TVA</span
                        >
                      }
                    </div>
                    <div class="mt-0.5 text-[11px] text-secondary">
                      {{ c.business_sector_label || c.business_sector || 'Standard' }}
                    </div>
                  </td>

                  <td class="px-3 py-3">
                    <div class="flex flex-wrap gap-1">
                      @if (c.is_cga_member) {
                        <span
                          class="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700 border border-teal-200"
                          >CGA</span
                        >
                      }
                      @if (c.is_labeled_startup) {
                        <span
                          class="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200"
                          >Startup</span
                        >
                      }
                      @if (c.is_brvm_listed) {
                        <span
                          class="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200"
                          >BRVM</span
                        >
                      }
                      @if (c.is_first_fiscal_year) {
                        <span
                          class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                          >1er Ex.</span
                        >
                      }
                      @if (!c.is_cga_member && !c.is_labeled_startup && !c.is_brvm_listed && !c.is_first_fiscal_year) {
                        <span class="text-[11px] text-secondary">Standard</span>
                      }
                    </div>
                  </td>

                  <td class="px-3 py-3 text-right">
                    <div class="inline-flex items-center justify-end gap-1">
                      @if (activeCompanyId() !== c.id) {
                        <button
                          type="button"
                          (click)="activateCompany.emit(c.id)"
                          class="rounded-lg bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                        >
                          Activer
                        </button>
                      }
                      <button
                        type="button"
                        (click)="openCompanyModal(c)"
                        title="Modifier le dossier"
                        class="rounded-lg p-1.5 text-secondary hover:bg-surface-container hover:text-on-surface cursor-pointer"
                      >
                        <lucide-icon name="file-edit" size="15" />
                      </button>
                      <button
                        type="button"
                        (click)="deleteCompany(c)"
                        title="Supprimer le dossier"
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
                    Aucun dossier société trouvé.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION 2: ÉTABLISSEMENTS & SUCCURSALES (BRANCHES) -->
      <section class="rounded-2xl border border-surface-container bg-white p-5 shadow-sm space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-base font-bold text-on-surface">
              Établissements, Agences & Succursales ({{ filteredBranches().length }})
            </h2>
            <p class="text-xs text-secondary">
              Sièges sociaux et agences régionales (contrôle automatique FeatureKey MULTI_BRANCH)
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="w-56">
              <app-select
                [options]="companyFilterOptions()"
                [ngModel]="branchCompanyFilter()"
                (ngModelChange)="branchCompanyFilter.set($event)"
                size="sm"
                placeholder="Toutes les sociétés"
              />
            </div>
            <button
              type="button"
              (click)="openBranchModal()"
              class="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-high px-3.5 py-2 text-xs font-bold text-on-surface hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="plus" size="14" />
              <span>Ajouter un Établissement</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          @for (b of filteredBranches(); track b.id) {
            <div
              class="rounded-xl border border-surface-container bg-surface-container-low/60 p-4 flex flex-col justify-between gap-3"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="truncate text-xs font-bold text-on-surface">{{ b.name }}</span>
                    @if (b.is_headquarters) {
                      <span
                        class="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary"
                        >Siège</span
                      >
                    }
                  </div>
                  <div class="mt-1 font-mono text-[11px] text-secondary">
                    Code : {{ b.code || '—' }} · {{ b.city || 'Ville non renseignée' }}
                  </div>
                  <div class="mt-0.5 text-[11px] text-secondary">
                    Société : {{ companyNameById(b.company) }}
                  </div>
                </div>
                <span
                  class="h-2 w-2 shrink-0 rounded-full mt-1"
                  [class.bg-emerald-500]="b.is_active !== false"
                  [class.bg-slate-300]="b.is_active === false"
                  [title]="b.is_active !== false ? 'Actif' : 'Inactif'"
                ></span>
              </div>

              <div class="flex items-center justify-end gap-1 border-t border-surface-container pt-2">
                <button
                  type="button"
                  (click)="openBranchModal(b)"
                  class="rounded-lg px-2 py-1 text-[11px] font-semibold text-secondary hover:bg-white hover:text-on-surface cursor-pointer"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  (click)="deleteBranch(b)"
                  class="rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          } @empty {
            <div class="col-span-full py-6 text-center text-xs text-secondary">
              Aucun établissement trouvé pour ce filtre.
            </div>
          }
        </div>
      </section>

      <!-- SECTION 3: RÉFÉRENTIELS PAYS OHADA & DEVISES ISO 4217 -->
      <section class="rounded-2xl border border-surface-container bg-white p-5 shadow-sm">
        <button
          type="button"
          (click)="showReferences.set(!showReferences())"
          class="flex w-full items-center justify-between text-left cursor-pointer"
        >
          <div>
            <h2 class="text-sm font-bold text-on-surface">
              Référentiels Pays OHADA/UEMOA ({{ countries().length }}) & Devises ISO 4217 ({{ currencies().length }})
            </h2>
            <p class="text-xs text-secondary">
              Taux de TVA standard, libellés d'identifiants fiscaux et devises configurés sur le serveur
            </p>
          </div>
          <lucide-icon
            [name]="showReferences() ? 'chevron-down' : 'chevron-right'"
            size="18"
            class="text-secondary"
          />
        </button>

        @if (showReferences()) {
          <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <h3 class="mb-2 text-xs font-bold uppercase text-secondary">Pays de Référence</h3>
              <div class="space-y-1.5">
                @for (country of countries(); track country.id) {
                  <div
                    class="flex items-center justify-between rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-xs"
                  >
                    <div>
                      <span class="font-mono font-bold text-primary">{{ country.code }}</span>
                      <span class="ml-2 font-semibold text-on-surface">{{ country.name }}</span>
                      <span class="ml-2 text-[11px] text-secondary">{{ country.region }}</span>
                    </div>
                    <div class="font-mono text-[11px] text-secondary">
                      TVA {{ country.vat_standard_rate || '18' }}% · {{ country.currency }}
                    </div>
                  </div>
                }
              </div>
            </div>

            <div>
              <h3 class="mb-2 text-xs font-bold uppercase text-secondary">Devises ISO 4217</h3>
              <div class="space-y-1.5">
                @for (cur of currencies(); track cur.id) {
                  <div
                    class="flex items-center justify-between rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-xs"
                  >
                    <div>
                      <span class="font-mono font-bold text-primary">{{ cur.code }}</span>
                      <span class="ml-2 font-semibold text-on-surface">{{ cur.name }}</span>
                    </div>
                    <div class="font-mono text-[11px] text-secondary">
                      Symbole : {{ cur.symbol }} · {{ cur.decimal_places ?? 0 }} déc.
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </section>
    </div>

    <!-- MODAL: CREATE / EDIT COMPANY -->
    @if (companyModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="companyModalOpen.set(false)"
      >
        <div
          class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <div>
              <h3 class="text-base font-bold text-on-surface">
                {{ editingCompanyId() ? 'Modifier le Dossier Société' : 'Nouveau Dossier Société' }}
              </h3>
              <p class="text-xs text-secondary">
                Initialise automatiquement le Siège, l'Exercice et les 6 Journaux SYSCOHADA lors de la création
              </p>
            </div>
            <button
              type="button"
              (click)="companyModalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-4" (submit)="saveCompany($event)">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Raison Sociale *</label>
                <input
                  type="text"
                  [(ngModel)]="companyForm.name"
                  name="cName"
                  required
                  placeholder="Ex: Di-Tech Distribution SARL"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Organisation Parente</label>
                <app-select
                  [options]="orgOptions()"
                  [(ngModel)]="companyForm.organization"
                  name="cOrg"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">N° Contribuable (NCC / IFU)</label>
                <input
                  type="text"
                  [(ngModel)]="companyForm.tax_number"
                  name="cTax"
                  placeholder="CI-2026-0058921-B"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Pays Fiscal</label>
                <app-select
                  [options]="countryOptions()"
                  [(ngModel)]="companyForm.country"
                  name="cCountry"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Devise Comptable</label>
                <app-select
                  [options]="currencyOptions()"
                  [(ngModel)]="companyForm.currency"
                  name="cCurrency"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Régime d'Imposition</label>
                <app-select
                  [options]="taxRegimeOptions"
                  [(ngModel)]="companyForm.tax_regime"
                  name="cRegime"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Secteur d'Activité</label>
                <app-select
                  [options]="businessSectorOptions"
                  [(ngModel)]="companyForm.business_sector"
                  name="cSector"
                  size="sm"
                />
              </div>

              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Sous-catégorie RNI</label>
                <app-select
                  [options]="rniSubCategoryOptions"
                  [(ngModel)]="companyForm.rni_sub_category"
                  name="cRniSub"
                  size="sm"
                />
              </div>
            </div>

            <!-- Fiscal flags -->
            <div class="grid grid-cols-1 gap-2 rounded-xl border border-surface-container bg-surface-container-low p-3.5 sm:grid-cols-2">
              <label class="flex items-start gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="companyForm.is_cga_member"
                  name="cCga"
                  class="mt-0.5 h-4 w-4 rounded text-primary"
                />
                <span>
                  <strong class="block text-on-surface">Adhérent CGA</strong>
                  <span class="text-[11px] text-secondary">Abattements TEE/RME & visa fiscal</span>
                </span>
              </label>

              <label class="flex items-start gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="companyForm.is_labeled_startup"
                  name="cStartup"
                  class="mt-0.5 h-4 w-4 rounded text-primary"
                />
                <span>
                  <strong class="block text-on-surface">Startup Labellisée</strong>
                  <span class="text-[11px] text-secondary">Exonération IS/IMF/Patente 3 ans</span>
                </span>
              </label>

              <label class="flex items-start gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="companyForm.is_brvm_listed"
                  name="cBrvm"
                  class="mt-0.5 h-4 w-4 rounded text-primary"
                />
                <span>
                  <strong class="block text-on-surface">Cotée à la BRVM</strong>
                  <span class="text-[11px] text-secondary">Taux réduit IRVM sur dividendes</span>
                </span>
              </label>

              <label class="flex items-start gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="companyForm.is_first_fiscal_year"
                  name="cFirstFy"
                  class="mt-0.5 h-4 w-4 rounded text-primary"
                />
                <span>
                  <strong class="block text-on-surface">1er Exercice Social</strong>
                  <span class="text-[11px] text-secondary">Exonération d'IMF la 1ère année</span>
                </span>
              </label>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="companyModalOpen.set(false)"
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
                <span>{{ editingCompanyId() ? 'Enregistrer' : 'Créer le dossier' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- MODAL: CREATE / EDIT BRANCH -->
    @if (branchModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="branchModalOpen.set(false)"
      >
        <div
          class="w-full max-w-lg rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <h3 class="text-base font-bold text-on-surface">
              {{ editingBranchId() ? "Modifier l'Établissement" : 'Nouvel Établissement / Succursale' }}
            </h3>
            <button
              type="button"
              (click)="branchModalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="saveBranch($event)">
            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Société de rattachement *</label>
              <app-select
                [options]="companySelectOptions()"
                [(ngModel)]="branchForm.company"
                name="bCompany"
                size="sm"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Nom de l'établissement *</label>
              <input
                type="text"
                [(ngModel)]="branchForm.name"
                name="bName"
                required
                placeholder="Ex: Agence San-Pédro Port"
                class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Code</label>
                <input
                  type="text"
                  [(ngModel)]="branchForm.code"
                  name="bCode"
                  maxlength="20"
                  placeholder="AG-SPD"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Ville</label>
                <input
                  type="text"
                  [(ngModel)]="branchForm.city"
                  name="bCity"
                  placeholder="San-Pédro"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-5 pt-1">
              <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="branchForm.is_headquarters"
                  name="bHq"
                  class="h-4 w-4 rounded text-primary"
                />
                <span>Siège Social</span>
              </label>

              <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="branchForm.is_active"
                  name="bActive"
                  class="h-4 w-4 rounded text-primary"
                />
                <span>Établissement actif</span>
              </label>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="branchModalOpen.set(false)"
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
                <span>{{ editingBranchId() ? 'Mettre à jour' : 'Créer' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class TenantsCompaniesBranchesTabComponent {
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly organizations = input.required<readonly Organization[]>();
  readonly companies = input.required<readonly Company[]>();
  readonly branches = input.required<readonly Branch[]>();
  readonly countries = input.required<readonly Country[]>();
  readonly currencies = input.required<readonly Currency[]>();
  readonly activeCompanyId = input<string | null>(null);

  readonly changed = output<void>();
  readonly activateCompany = output<string>();

  readonly taxRegimeOptions = TAX_REGIME_SELECT_OPTIONS;
  readonly businessSectorOptions = BUSINESS_SECTOR_SELECT_OPTIONS;
  readonly rniSubCategoryOptions = RNI_SUB_CATEGORY_OPTIONS;

  readonly companySearch = signal('');
  readonly branchCompanyFilter = signal('');
  readonly showReferences = signal(false);
  readonly saving = signal(false);

  // Company modal
  readonly companyModalOpen = signal(false);
  readonly editingCompanyId = signal<string | null>(null);
  companyForm: {
    organization: string;
    name: string;
    tax_number: string;
    country: string;
    currency: string;
    tax_regime: CompanyTaxRegimeEnum;
    business_sector: BusinessSectorEnum;
    rni_sub_category: RniSubCategoryEnum;
    is_cga_member: boolean;
    is_labeled_startup: boolean;
    is_brvm_listed: boolean;
    is_first_fiscal_year: boolean;
    is_active: boolean;
  } = {
    organization: '',
    name: '',
    tax_number: '',
    country: 'CI',
    currency: 'XOF',
    tax_regime: 'RSI',
    business_sector: 'STANDARD',
    rni_sub_category: 'SERVICES',
    is_cga_member: false,
    is_labeled_startup: false,
    is_brvm_listed: false,
    is_first_fiscal_year: false,
    is_active: true,
  };

  // Branch modal
  readonly branchModalOpen = signal(false);
  readonly editingBranchId = signal<string | null>(null);
  branchForm: {
    company: string;
    name: string;
    code: string;
    city: string;
    is_headquarters: boolean;
    is_active: boolean;
  } = {
    company: '',
    name: '',
    code: '',
    city: '',
    is_headquarters: false,
    is_active: true,
  };

  readonly orgOptions = computed<readonly SelectOption<string>[]>(() =>
    this.organizations().map((o) => ({ value: o.id, label: o.name, badge: o.org_type })),
  );

  readonly countryOptions = computed<readonly SelectOption<string>[]>(() => {
    const list = this.countries();
    if (list.length === 0) {
      return [
        { value: 'CI', label: "Côte d'Ivoire", badge: 'CI' },
        { value: 'SN', label: 'Sénégal', badge: 'SN' },
        { value: 'BF', label: 'Burkina Faso', badge: 'BF' },
        { value: 'BJ', label: 'Bénin', badge: 'BJ' },
      ];
    }
    return list.map((c) => ({ value: c.code, label: c.name, badge: c.code }));
  });

  readonly currencyOptions = computed<readonly SelectOption<string>[]>(() => {
    const list = this.currencies();
    if (list.length === 0) {
      return [
        { value: 'XOF', label: 'Franc CFA UEMOA (FCFA)', badge: 'XOF' },
        { value: 'XAF', label: 'Franc CFA CEMAC', badge: 'XAF' },
        { value: 'EUR', label: 'Euro', badge: 'EUR' },
      ];
    }
    return list.map((c) => ({ value: c.code, label: `${c.name} (${c.symbol})`, badge: c.code }));
  });

  readonly companySelectOptions = computed<readonly SelectOption<string>[]>(() =>
    this.companies().map((c) => ({ value: c.id, label: c.name, badge: c.tax_regime })),
  );

  readonly companyFilterOptions = computed<readonly SelectOption<string>[]>(() => [
    { value: '', label: 'Toutes les sociétés' },
    ...this.companySelectOptions(),
  ]);

  readonly filteredCompanies = computed(() => {
    const q = this.companySearch().trim().toLowerCase();
    if (!q) return this.companies();
    return this.companies().filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.tax_number ?? '').toLowerCase().includes(q) ||
        (c.organization_name ?? '').toLowerCase().includes(q) ||
        (c.country_name ?? '').toLowerCase().includes(q),
    );
  });

  readonly filteredBranches = computed(() => {
    const cid = this.branchCompanyFilter();
    if (!cid) return this.branches();
    return this.branches().filter((b) => b.company === cid);
  });

  companyNameById(id: string): string {
    return this.companies().find((c) => c.id === id)?.name ?? id.slice(0, 8);
  }

  openCompanyModal(c?: Company): void {
    if (c) {
      this.editingCompanyId.set(c.id);
      this.companyForm = {
        organization: c.organization ?? this.organizations()[0]?.id ?? '',
        name: c.name,
        tax_number: c.tax_number ?? '',
        country: c.country ?? c.country_code ?? 'CI',
        currency: c.currency ?? c.currency_code ?? 'XOF',
        tax_regime: c.tax_regime ?? 'RSI',
        business_sector: c.business_sector ?? 'STANDARD',
        rni_sub_category: c.rni_sub_category ?? 'SERVICES',
        is_cga_member: Boolean(c.is_cga_member),
        is_labeled_startup: Boolean(c.is_labeled_startup),
        is_brvm_listed: Boolean(c.is_brvm_listed),
        is_first_fiscal_year: Boolean(c.is_first_fiscal_year),
        is_active: c.is_active !== false,
      };
    } else {
      this.editingCompanyId.set(null);
      this.companyForm = {
        organization: this.organizations()[0]?.id ?? '',
        name: '',
        tax_number: '',
        country: 'CI',
        currency: 'XOF',
        tax_regime: 'RSI',
        business_sector: 'STANDARD',
        rni_sub_category: 'SERVICES',
        is_cga_member: false,
        is_labeled_startup: false,
        is_brvm_listed: false,
        is_first_fiscal_year: false,
        is_active: true,
      };
    }
    this.companyModalOpen.set(true);
  }

  saveCompany(event: Event): void {
    event.preventDefault();
    if (!this.companyForm.name.trim() || this.saving()) return;

    const payload: CompanyRequest = {
      organization: this.companyForm.organization || null,
      name: this.companyForm.name.trim(),
      tax_number: this.companyForm.tax_number.trim() || null,
      country: this.companyForm.country || 'CI',
      currency: this.companyForm.currency || 'XOF',
      tax_regime: this.companyForm.tax_regime,
      business_sector: this.companyForm.business_sector,
      rni_sub_category: this.companyForm.rni_sub_category,
      is_cga_member: this.companyForm.is_cga_member,
      is_labeled_startup: this.companyForm.is_labeled_startup,
      is_brvm_listed: this.companyForm.is_brvm_listed,
      is_first_fiscal_year: this.companyForm.is_first_fiscal_year,
      is_active: this.companyForm.is_active,
    };

    this.saving.set(true);
    const id = this.editingCompanyId();
    const req$ = id
      ? this.tenantsApi.companiesUpdate(id, payload)
      : this.tenantsApi.companiesCreate(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.companyModalOpen.set(false);
        this.toast.success(
          id
            ? `Dossier société « ${saved.name} » mis à jour.`
            : `Dossier société « ${saved.name} » créé avec Siège, Exercice et Journaux SYSCOHADA.`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement de la société."));
      },
    });
  }

  async deleteCompany(c: Company): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer le dossier société',
      message: `Voulez-vous supprimer « ${c.name} » ?`,
      description: 'Seuls les dossiers sociétés ne comportant aucune écriture verrouillée peuvent être supprimés.',
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.companiesDestroy(c.id).subscribe({
      next: () => {
        this.toast.success(`Dossier « ${c.name} » supprimé.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, 'Impossible de supprimer ce dossier société.'));
      },
    });
  }

  openBranchModal(b?: Branch): void {
    if (b) {
      this.editingBranchId.set(b.id);
      this.branchForm = {
        company: b.company,
        name: b.name,
        code: b.code ?? '',
        city: b.city ?? '',
        is_headquarters: Boolean(b.is_headquarters),
        is_active: b.is_active !== false,
      };
    } else {
      this.editingBranchId.set(null);
      this.branchForm = {
        company: this.branchCompanyFilter() || this.activeCompanyId() || this.companies()[0]?.id || '',
        name: '',
        code: '',
        city: '',
        is_headquarters: false,
        is_active: true,
      };
    }
    this.branchModalOpen.set(true);
  }

  saveBranch(event: Event): void {
    event.preventDefault();
    if (!this.branchForm.name.trim() || !this.branchForm.company || this.saving()) return;

    const payload: BranchRequest = {
      company: this.branchForm.company,
      name: this.branchForm.name.trim(),
      code: this.branchForm.code.trim().toUpperCase() || undefined,
      city: this.branchForm.city.trim() || null,
      is_headquarters: this.branchForm.is_headquarters,
      is_active: this.branchForm.is_active,
    };

    this.saving.set(true);
    const id = this.editingBranchId();
    const req$ = id
      ? this.tenantsApi.branchesUpdate(id, payload)
      : this.tenantsApi.branchesCreate(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.branchModalOpen.set(false);
        this.toast.success(
          id ? `Établissement « ${saved.name} » mis à jour.` : `Établissement « ${saved.name} » créé.`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(
          extractApiErrorMessage(err, "Erreur lors de l'enregistrement de l'établissement (vérifiez MULTI_BRANCH)."),
        );
      },
    });
  }

  async deleteBranch(b: Branch): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: "Supprimer l'établissement",
      message: `Supprimer « ${b.name} » ?`,
      description: 'Cette action supprime définitivement un établissement secondaire non mouvementé.',
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.branchesDestroy(b.id).subscribe({
      next: () => {
        this.toast.success(`Établissement « ${b.name} » supprimé.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, "Impossible de supprimer cet établissement."));
      },
    });
  }
}
