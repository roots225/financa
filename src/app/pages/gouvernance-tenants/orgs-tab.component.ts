import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BillingCycleEnum,
  CompanyTaxRegimeEnum,
  Country,
  OrgTypeEnum,
  Organization,
  OrganizationRequest,
  SubscriptionPlan,
  TenantsApiService,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { FcfaPipe } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import {
  BILLING_CYCLE_OPTIONS,
  ORG_TYPE_SELECT_OPTIONS,
  OrganizationPortfolioData,
  PAYMENT_METHOD_OPTIONS,
  TAX_REGIME_SELECT_OPTIONS,
  extractApiErrorMessage,
  orgTypeBadgeClass,
  subscriptionStatusClass,
} from './tenants-reference';

@Component({
  selector: 'app-tenants-orgs-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent, FcfaPipe],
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
              placeholder="Rechercher une organisation (nom, NCC, RCCM, email)..."
              class="h-9 w-full rounded-xl border border-surface-container bg-surface-container-low pl-9 pr-3 text-xs text-on-surface focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div class="w-52">
            <app-select
              [options]="orgTypeFilterOptions"
              [ngModel]="typeFilter()"
              (ngModelChange)="typeFilter.set($event)"
              size="sm"
              placeholder="Tous les types"
            />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="openOnboardModal()"
            class="inline-flex items-center gap-1.5 rounded-xl bg-brand-teal/15 px-3.5 py-2 text-xs font-bold text-primary hover:bg-brand-teal/25 transition-colors cursor-pointer"
          >
            <lucide-icon name="zap" size="14" />
            <span>Onboarding 1-clic</span>
          </button>
          <button
            type="button"
            (click)="openOrgModal()"
            class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
          >
            <lucide-icon name="plus" size="14" />
            <span>Nouvelle Organisation</span>
          </button>
        </div>
      </div>

      <!-- Organizations Grid / Table -->
      <div class="overflow-hidden rounded-2xl border border-surface-container bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr
                class="border-b border-surface-container bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-secondary"
              >
                <th class="px-4 py-3">Organisation & Type</th>
                <th class="px-4 py-3">Identifiants (RCCM / NCC)</th>
                <th class="px-4 py-3">Facturation</th>
                <th class="px-4 py-3">Abonnement Actif</th>
                <th class="px-4 py-3 text-center">Dossiers / Mandats</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container text-xs">
              @for (org of filteredOrganizations(); track org.id) {
                <tr class="hover:bg-surface-container-low/50 transition-colors">
                  <td class="px-4 py-3.5">
                    <div class="flex items-start gap-2.5">
                      <div
                        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-xs font-bold text-primary"
                      >
                        {{ (org.country || 'CI').slice(0, 2).toUpperCase() }}
                      </div>
                      <div class="min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="truncate font-bold text-on-surface">{{ org.name }}</span>
                          @if (org.is_active === false) {
                            <span
                              class="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700"
                              >Inactive</span
                            >
                          }
                        </div>
                        <span
                          class="mt-1 inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold"
                          [class]="orgTypeBadgeClass(org.org_type)"
                        >
                          {{ org.org_type_label || org.org_type }}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td class="px-4 py-3.5 font-mono text-[11px] text-secondary">
                    <div>RCCM : {{ org.registration_number || '—' }}</div>
                    <div>NCC : {{ org.tax_number || '—' }}</div>
                  </td>

                  <td class="px-4 py-3.5">
                    <div class="text-on-surface font-medium">{{ org.billing_email || '—' }}</div>
                    <div class="font-mono text-[11px] text-secondary">
                      {{ org.billing_phone || '—' }}
                    </div>
                  </td>

                  <td class="px-4 py-3.5">
                    @if (org.subscription_detail) {
                      <div class="font-semibold text-on-surface">
                        {{ org.subscription_detail.plan_name }}
                      </div>
                      <div class="mt-0.5 flex items-center gap-1.5">
                        <span
                          class="inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold"
                          [class]="subscriptionStatusClass(org.subscription_detail.status)"
                        >
                          {{ org.subscription_detail.status }}
                        </span>
                        <span class="font-mono text-[10px] text-secondary">
                          {{ org.subscription_detail.billing_cycle }}
                        </span>
                      </div>
                    } @else {
                      <span class="text-secondary italic">Aucun contrat</span>
                    }
                  </td>

                  <td class="px-4 py-3.5 text-center">
                    <div class="inline-flex items-center gap-2 font-mono text-xs">
                      <span
                        class="rounded-lg bg-surface-container px-2 py-1 font-bold text-on-surface"
                        title="Dossiers sociétés gérés"
                      >
                        {{ org.companies_count }} soc.
                      </span>
                      <span
                        class="rounded-lg bg-teal-50 px-2 py-1 font-bold text-primary"
                        title="Mandats externes"
                      >
                        {{ org.mandates_count }} mand.
                      </span>
                    </div>
                  </td>

                  <td class="px-4 py-3.5 text-right">
                    <div class="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        (click)="openPortfolio(org)"
                        title="Portail Consolidé Multi-Dossiers"
                        class="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                      >
                        <lucide-icon name="landmark" size="13" />
                        <span>Portail</span>
                      </button>
                      <button
                        type="button"
                        (click)="openOrgModal(org)"
                        title="Modifier l'organisation"
                        class="rounded-lg p-1.5 text-secondary hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                      >
                        <lucide-icon name="file-edit" size="15" />
                      </button>
                      <button
                        type="button"
                        (click)="deleteOrg(org)"
                        title="Supprimer l'organisation"
                        class="rounded-lg p-1.5 text-secondary hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <lucide-icon name="trash-2" size="15" />
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="px-6 py-10 text-center text-secondary">
                    Aucune organisation ne correspond à vos critères.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- CONSOLIDATED PORTFOLIO PANEL (GET /api/tenants/organizations/{id}/portfolio/) -->
      @if (portfolioOrg()) {
        <section
          class="rounded-2xl border-2 border-primary/20 bg-white p-5 shadow-md space-y-4"
        >
          <div class="flex flex-wrap items-start justify-between gap-3 border-b border-surface-container pb-3">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                <lucide-icon name="landmark" size="18" />
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-bold text-on-surface">
                    Portail Consolidé — {{ portfolioOrg()?.name }}
                  </h3>
                  <span
                    class="rounded-full border px-2 py-0.5 text-[10px] font-bold"
                    [class]="orgTypeBadgeClass(portfolioOrg()?.org_type)"
                  >
                    {{ portfolioOrg()?.org_type }}
                  </span>
                </div>
                <p class="text-xs text-secondary">
                  Agrégation temps réel des filiales, dossiers adhérents CGA / Cabinet et quotas d'abonnement
                </p>
              </div>
            </div>
            <button
              type="button"
              (click)="portfolioOrg.set(null); portfolioData.set(null)"
              class="rounded-lg p-1.5 text-secondary hover:bg-surface-container hover:text-on-surface cursor-pointer"
              aria-label="Fermer le portail"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          @if (portfolioLoading()) {
            <div class="flex items-center justify-center gap-2 py-8 text-xs text-secondary">
              <lucide-icon name="loader-2" size="18" class="animate-spin text-primary" />
              <span>Chargement du portail consolidé…</span>
            </div>
          } @else if (portfolioData(); as pf) {
            <!-- Consolidated KPIs -->
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div class="rounded-xl border border-surface-container bg-surface-container-low p-3.5">
                <div class="text-[11px] font-semibold uppercase text-secondary">Dossiers Gérés</div>
                <div class="mt-1 font-mono text-xl font-bold text-on-surface">
                  {{ pf.consolidated_kpis?.total_managed_companies ?? pf.companies_portfolio?.length ?? 0 }}
                </div>
                @if (pf.subscription) {
                  <div class="mt-1 text-[11px] text-secondary">
                    Quota : {{ pf.subscription.companies_used ?? 0 }} / {{ pf.subscription.companies_limit ?? '∞' }}
                  </div>
                }
              </div>

              <div class="rounded-xl border border-surface-container bg-surface-container-low p-3.5">
                <div class="text-[11px] font-semibold uppercase text-secondary">CA Consolidé HT</div>
                <div class="mt-1 font-mono text-xl font-bold text-primary">
                  {{ (pf.consolidated_kpis?.total_consolidated_turnover_ht ?? 0) | fcfa }}
                </div>
                <div class="mt-1 text-[11px] text-secondary">Agrégat multi-dossiers</div>
              </div>

              <div class="rounded-xl border border-surface-container bg-surface-container-low p-3.5">
                <div class="text-[11px] font-semibold uppercase text-secondary">Trésorerie Consolidée</div>
                <div class="mt-1 font-mono text-xl font-bold text-on-surface">
                  {{ (pf.consolidated_kpis?.total_consolidated_treasury ?? 0) | fcfa }}
                </div>
                <div class="mt-1 text-[11px] text-secondary">Solde banques & caisses</div>
              </div>

              <div class="rounded-xl border border-surface-container bg-surface-container-low p-3.5">
                <div class="text-[11px] font-semibold uppercase text-secondary">Équipe & Quotas</div>
                <div class="mt-1 font-mono text-xl font-bold text-on-surface">
                  {{ pf.subscription?.users_used ?? pf.team_members?.length ?? 0 }}
                  <span class="text-xs font-normal text-secondary">
                    / {{ pf.subscription?.users_limit ?? '∞' }} util.
                  </span>
                </div>
                <div class="mt-1 text-[11px] text-secondary">
                  {{ pf.subscription?.plan_name || 'Plan actif' }}
                </div>
              </div>
            </div>

            <!-- Portfolio Companies List -->
            @if ((pf.companies_portfolio?.length ?? 0) > 0) {
              <div>
                <h4 class="mb-2 text-xs font-bold uppercase tracking-wider text-secondary">
                  Portefeuille des Sociétés ({{ pf.companies_portfolio?.length }})
                </h4>
                <div class="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                  @for (item of pf.companies_portfolio; track $index) {
                    <div
                      class="rounded-xl border border-surface-container bg-surface-container-low/60 p-3 flex flex-col justify-between gap-2"
                    >
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <div class="text-xs font-bold text-on-surface">
                            {{ strField(item, 'name') || strField(item, 'company_name') || 'Société' }}
                          </div>
                          <div class="font-mono text-[11px] text-secondary">
                            {{ strField(item, 'tax_regime') || '—' }} · {{ strField(item, 'country_code') || 'CI' }}
                          </div>
                        </div>
                        @if (strField(item, 'access_type') || strField(item, 'relation_type')) {
                          <span class="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-primary border border-surface-container">
                            {{ strField(item, 'access_type') || strField(item, 'relation_type') }}
                          </span>
                        }
                      </div>
                      <div class="flex items-center justify-between border-t border-surface-container pt-2 text-[11px] font-mono">
                        <span class="text-secondary">NCC : {{ strField(item, 'tax_number') || 'N/A' }}</span>
                        @if (strField(item, 'id')) {
                          <button
                            type="button"
                            (click)="activateCompany.emit(strField(item, 'id'))"
                            class="font-sans font-bold text-primary hover:underline cursor-pointer"
                          >
                            Ouvrir →
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          }
        </section>
      }
    </div>

    <!-- MODAL: CREATE / EDIT ORGANIZATION -->
    @if (orgModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="closeOrgModal()"
      >
        <div
          class="w-full max-w-xl rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <div>
              <h3 class="text-base font-bold text-on-surface">
                {{ editingOrgId() ? "Modifier l'Organisation" : 'Enregistrer une Organisation' }}
              </h3>
              <p class="text-xs text-secondary">
                PME Autonome, Holding Groupe, Centre de Gestion Agréé (CGA) ou Cabinet Comptable
              </p>
            </div>
            <button
              type="button"
              (click)="closeOrgModal()"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="saveOrg($event)">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface"
                  >Dénomination de l'Organisation *</label
                >
                <input
                  type="text"
                  [(ngModel)]="orgForm.name"
                  name="orgName"
                  required
                  placeholder="Ex: Groupe Centrafin Holding SA"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface"
                  >Type d'Organisation</label
                >
                <app-select
                  [options]="orgTypeOptions"
                  [(ngModel)]="orgForm.org_type"
                  name="orgType"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Pays (Code ISO)</label>
                <app-select
                  [options]="countryOptions()"
                  [(ngModel)]="orgForm.country"
                  name="orgCountry"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">N° RCCM / Agrément</label>
                <input
                  type="text"
                  [(ngModel)]="orgForm.registration_number"
                  name="orgRccm"
                  placeholder="CI-ABJ-2025-B-14890"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">N° Contribuable (NCC / IFU)</label>
                <input
                  type="text"
                  [(ngModel)]="orgForm.tax_number"
                  name="orgTax"
                  placeholder="CI-2025-0058921-B"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Email de Facturation</label>
                <input
                  type="email"
                  [(ngModel)]="orgForm.billing_email"
                  name="orgEmail"
                  placeholder="facturation@organisation.ci"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Téléphone</label>
                <input
                  type="text"
                  [(ngModel)]="orgForm.billing_phone"
                  name="orgPhone"
                  placeholder="+225 07 00 00 00 00"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <label class="flex items-center gap-2 pt-1 text-xs font-medium text-on-surface cursor-pointer">
              <input
                type="checkbox"
                [(ngModel)]="orgForm.is_active"
                name="orgActive"
                class="h-4 w-4 rounded border-surface-container text-primary focus:ring-primary/30"
              />
              <span>Organisation active</span>
            </label>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="closeOrgModal()"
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
                <span>{{ editingOrgId() ? 'Mettre à jour' : 'Créer' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- MODAL: 1-CLICK ONBOARDING (POST /api/tenants/organizations/onboard/) -->
    @if (onboardModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="onboardModalOpen.set(false)"
      >
        <div
          class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <div class="flex items-center gap-2.5">
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-teal/15 text-primary">
                <lucide-icon name="zap" size="18" />
              </div>
              <div>
                <h3 class="text-base font-bold text-on-surface">
                  Souscription & Provisionnement en 1 Clic
                </h3>
                <p class="text-xs text-secondary">
                  Crée atomiquement : Organisation + Abonnement + 1er Dossier Société + Exercice + Admin RBAC
                </p>
              </div>
            </div>
            <button
              type="button"
              (click)="onboardModalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="submitOnboard($event)">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Nom de l'Organisation *</label>
                <input
                  type="text"
                  [(ngModel)]="onboardForm.organization_name"
                  name="obOrgName"
                  required
                  placeholder="Ex: Cabinet Ivoire Expertise"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Nom du 1er Dossier Société</label>
                <input
                  type="text"
                  [(ngModel)]="onboardForm.company_name"
                  name="obCompName"
                  placeholder="Laisser vide = idem Organisation"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Type d'Organisation</label>
                <app-select
                  [options]="orgTypeOptions"
                  [(ngModel)]="onboardForm.org_type"
                  name="obOrgType"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Pack d'Abonnement</label>
                <app-select
                  [options]="planSelectOptions()"
                  [(ngModel)]="onboardForm.plan_code"
                  name="obPlan"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Périodicité</label>
                <app-select
                  [options]="billingCycleOptions"
                  [(ngModel)]="onboardForm.billing_cycle"
                  name="obCycle"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Moyen de paiement</label>
                <app-select
                  [options]="paymentMethodOptions"
                  [(ngModel)]="onboardForm.payment_method"
                  name="obPay"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Pays fiscal</label>
                <app-select
                  [options]="countryOptions()"
                  [(ngModel)]="onboardForm.country_code"
                  name="obCountry"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Régime fiscal</label>
                <app-select
                  [options]="taxRegimeOptions"
                  [(ngModel)]="onboardForm.tax_regime"
                  name="obRegime"
                  size="sm"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Nom complet Administrateur *</label>
                <input
                  type="text"
                  [(ngModel)]="onboardForm.admin_full_name"
                  name="obAdminName"
                  required
                  placeholder="Ex: Kouassi Jean-Marc"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Email Administrateur *</label>
                <input
                  type="email"
                  [(ngModel)]="onboardForm.admin_email"
                  name="obAdminEmail"
                  required
                  placeholder="admin@entreprise.ci"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">N° NCC / IFU</label>
                <input
                  type="text"
                  [(ngModel)]="onboardForm.tax_number"
                  name="obTaxNum"
                  placeholder="CI-2026-0001234-A"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Téléphone</label>
                <input
                  type="text"
                  [(ngModel)]="onboardForm.billing_phone"
                  name="obPhone"
                  placeholder="+225 07 00 00 00 00"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="onboardModalOpen.set(false)"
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
                  [name]="saving() ? 'loader-2' : 'zap'"
                  size="14"
                  [class.animate-spin]="saving()"
                />
                <span>Provisionner l'entité</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class TenantsOrgsTabComponent {
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly organizations = input.required<readonly Organization[]>();
  readonly countries = input.required<readonly Country[]>();
  readonly plans = input.required<readonly SubscriptionPlan[]>();

  readonly changed = output<void>();
  readonly activateCompany = output<string>();

  readonly orgTypeOptions = ORG_TYPE_SELECT_OPTIONS;
  readonly orgTypeFilterOptions: readonly SelectOption<string>[] = [
    { value: '', label: 'Tous les types d’organisation' },
    ...ORG_TYPE_SELECT_OPTIONS,
  ];
  readonly billingCycleOptions = BILLING_CYCLE_OPTIONS;
  readonly paymentMethodOptions = PAYMENT_METHOD_OPTIONS;
  readonly taxRegimeOptions = TAX_REGIME_SELECT_OPTIONS;

  readonly orgTypeBadgeClass = orgTypeBadgeClass;
  readonly subscriptionStatusClass = subscriptionStatusClass;

  readonly searchTerm = signal('');
  readonly typeFilter = signal('');
  readonly saving = signal(false);

  // Portfolio state
  readonly portfolioOrg = signal<Organization | null>(null);
  readonly portfolioLoading = signal(false);
  readonly portfolioData = signal<OrganizationPortfolioData | null>(null);

  // Create/Edit modal state
  readonly orgModalOpen = signal(false);
  readonly editingOrgId = signal<string | null>(null);
  orgForm: {
    name: string;
    org_type: OrgTypeEnum;
    registration_number: string;
    tax_number: string;
    billing_email: string;
    billing_phone: string;
    country: string;
    is_active: boolean;
  } = {
    name: '',
    org_type: 'SINGLE_COMPANY',
    registration_number: '',
    tax_number: '',
    billing_email: '',
    billing_phone: '',
    country: 'CI',
    is_active: true,
  };

  // Onboard modal state
  readonly onboardModalOpen = signal(false);
  onboardForm: {
    organization_name: string;
    company_name: string;
    org_type: OrgTypeEnum;
    plan_code: string;
    billing_cycle: BillingCycleEnum;
    payment_method: string;
    country_code: string;
    tax_regime: CompanyTaxRegimeEnum;
    tax_number: string;
    billing_phone: string;
    admin_full_name: string;
    admin_email: string;
  } = {
    organization_name: '',
    company_name: '',
    org_type: 'SINGLE_COMPANY',
    plan_code: 'PACK_PME_RSI',
    billing_cycle: 'ANNUEL',
    payment_method: 'WAVE',
    country_code: 'CI',
    tax_regime: 'RSI',
    tax_number: '',
    billing_phone: '',
    admin_full_name: '',
    admin_email: '',
  };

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

  readonly planSelectOptions = computed<readonly SelectOption<string>[]>(() => {
    const list = this.plans();
    if (list.length === 0) {
      return [
        { value: 'PACK_ENTREPRENANT_TEE', label: 'Pack Entreprenant (TEE)', badge: 'TEE' },
        { value: 'PACK_PME_RSI', label: 'Pack PME (RSI)', badge: 'RSI' },
        { value: 'PACK_BUSINESS_RNI', label: 'Pack Business (RNI)', badge: 'RNI' },
        { value: 'PACK_CGA_50', label: 'Pack Partenaire CGA', badge: 'CGA' },
      ];
    }
    return list.map((p) => ({ value: p.code, label: p.name, badge: p.code }));
  });

  readonly filteredOrganizations = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const t = this.typeFilter();
    return this.organizations().filter((org) => {
      if (t && org.org_type !== t) return false;
      if (!q) return true;
      return (
        org.name.toLowerCase().includes(q) ||
        (org.tax_number ?? '').toLowerCase().includes(q) ||
        (org.registration_number ?? '').toLowerCase().includes(q) ||
        (org.billing_email ?? '').toLowerCase().includes(q)
      );
    });
  });

  strField(obj: Record<string, unknown>, key: string): string {
    const v = obj[key];
    return typeof v === 'string' ? v : '';
  }

  openOrgModal(org?: Organization): void {
    if (org) {
      this.editingOrgId.set(org.id);
      this.orgForm = {
        name: org.name,
        org_type: org.org_type ?? 'SINGLE_COMPANY',
        registration_number: org.registration_number ?? '',
        tax_number: org.tax_number ?? '',
        billing_email: org.billing_email ?? '',
        billing_phone: org.billing_phone ?? '',
        country: org.country ?? 'CI',
        is_active: org.is_active !== false,
      };
    } else {
      this.editingOrgId.set(null);
      this.orgForm = {
        name: '',
        org_type: 'SINGLE_COMPANY',
        registration_number: '',
        tax_number: '',
        billing_email: '',
        billing_phone: '',
        country: 'CI',
        is_active: true,
      };
    }
    this.orgModalOpen.set(true);
  }

  closeOrgModal(): void {
    this.orgModalOpen.set(false);
    this.editingOrgId.set(null);
  }

  saveOrg(event: Event): void {
    event.preventDefault();
    if (!this.orgForm.name.trim() || this.saving()) return;

    const payload: OrganizationRequest = {
      name: this.orgForm.name.trim(),
      org_type: this.orgForm.org_type,
      registration_number: this.orgForm.registration_number.trim() || null,
      tax_number: this.orgForm.tax_number.trim() || null,
      billing_email: this.orgForm.billing_email.trim() || null,
      billing_phone: this.orgForm.billing_phone.trim() || null,
      country: this.orgForm.country || 'CI',
      is_active: this.orgForm.is_active,
    };

    this.saving.set(true);
    const id = this.editingOrgId();
    const req$ = id
      ? this.tenantsApi.organizationsUpdate(id, payload)
      : this.tenantsApi.organizationsCreate(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.closeOrgModal();
        this.toast.success(
          id
            ? `Organisation « ${saved.name} » mise à jour.`
            : `Organisation « ${saved.name} » créée avec succès.`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement de l'organisation."));
      },
    });
  }

  async deleteOrg(org: Organization): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: "Supprimer l'organisation",
      message: `Voulez-vous supprimer « ${org.name} » ?`,
      description:
        "La suppression n'est autorisée que pour les organisations ne comportant aucun dossier comptable verrouillé.",
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.organizationsDestroy(org.id).subscribe({
      next: () => {
        this.toast.success(`Organisation « ${org.name} » supprimée.`);
        if (this.portfolioOrg()?.id === org.id) {
          this.portfolioOrg.set(null);
          this.portfolioData.set(null);
        }
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, "Impossible de supprimer cette organisation."));
      },
    });
  }

  openPortfolio(org: Organization): void {
    this.portfolioOrg.set(org);
    this.portfolioLoading.set(true);
    this.portfolioData.set(null);

    this.tenantsApi.organizationsPortfolioRetrieve(org.id).subscribe({
      next: (res) => {
        this.portfolioData.set(res as unknown as OrganizationPortfolioData);
        this.portfolioLoading.set(false);
      },
      error: (err) => {
        this.portfolioLoading.set(false);
        this.toast.error(extractApiErrorMessage(err, 'Impossible de charger le portail consolidé.'));
      },
    });
  }

  openOnboardModal(): void {
    const defaultPlan = this.plans()[0]?.code ?? 'PACK_PME_RSI';
    this.onboardForm = {
      organization_name: '',
      company_name: '',
      org_type: 'SINGLE_COMPANY',
      plan_code: defaultPlan,
      billing_cycle: 'ANNUEL',
      payment_method: 'WAVE',
      country_code: 'CI',
      tax_regime: 'RSI',
      tax_number: '',
      billing_phone: '',
      admin_full_name: '',
      admin_email: '',
    };
    this.onboardModalOpen.set(true);
  }

  submitOnboard(event: Event): void {
    event.preventDefault();
    if (
      !this.onboardForm.organization_name.trim() ||
      !this.onboardForm.admin_full_name.trim() ||
      !this.onboardForm.admin_email.trim() ||
      this.saving()
    ) {
      return;
    }

    const payload: Record<string, unknown> = {
      org_type: this.onboardForm.org_type,
      organization_name: this.onboardForm.organization_name.trim(),
      company_name:
        this.onboardForm.company_name.trim() || this.onboardForm.organization_name.trim(),
      plan_code: this.onboardForm.plan_code,
      billing_cycle: this.onboardForm.billing_cycle,
      payment_method: this.onboardForm.payment_method,
      country_code: this.onboardForm.country_code,
      tax_regime: this.onboardForm.tax_regime,
      tax_number: this.onboardForm.tax_number.trim() || undefined,
      billing_email: this.onboardForm.admin_email.trim(),
      billing_phone: this.onboardForm.billing_phone.trim() || undefined,
      admin_full_name: this.onboardForm.admin_full_name.trim(),
      admin_email: this.onboardForm.admin_email.trim(),
    };

    this.saving.set(true);
    this.tenantsApi.organizationsOnboardCreate(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.onboardModalOpen.set(false);
        this.toast.success(
          `Souscription 1-clic réussie : « ${this.onboardForm.organization_name} » provisionnée.`,
        );
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Échec de l'onboarding en 1 clic."));
      },
    });
  }
}
