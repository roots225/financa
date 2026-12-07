import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BillingCycleEnum,
  Organization,
  Subscription,
  SubscriptionPlan,
  SubscriptionPlanRequest,
  SubscriptionRequest,
  SubscriptionStatusEnum,
  TargetOrgTypeEnum,
  TenantsApiService,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { FcfaPipe } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import {
  BILLING_CYCLE_OPTIONS,
  EntitlementsData,
  ORG_TYPE_SELECT_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  SUBSCRIPTION_STATUS_OPTIONS,
  TENANT_FEATURE_CATALOG,
  extractApiErrorMessage,
  subscriptionStatusClass,
} from './tenants-reference';

@Component({
  selector: 'app-tenants-subscriptions-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent, FcfaPipe],
  template: `
    <div class="space-y-6">
      <!-- SECTION 1: DROITS SAAS TEMPS RÉEL (ENTITLEMENTS) -->
      @if (entitlements(); as ent) {
        <section class="rounded-2xl border border-primary/20 bg-white p-5 shadow-sm space-y-4">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-surface-container pb-3">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <lucide-icon name="sparkles" size="20" />
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h2 class="text-base font-bold text-on-surface">
                    Droits SaaS & Quotas Temps Réel — {{ ent.company?.name || ent.organization?.name }}
                  </h2>
                  @if (ent.subscription?.status) {
                    <span
                      class="rounded-full border px-2.5 py-0.5 text-[10px] font-bold"
                      [class]="subscriptionStatusClass(ent.subscription?.status)"
                    >
                      {{ ent.subscription?.status_label || ent.subscription?.status }}
                    </span>
                  }
                  @if (ent.subscription?.is_write_allowed === false) {
                    <span class="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                      Lecture seule
                    </span>
                  }
                </div>
                <p class="text-xs text-secondary">
                  Pack actif : <strong>{{ ent.subscription?.plan_name || '—' }}</strong>
                  @if (ent.subscription?.current_period_end) {
                    · Échéance le <span class="font-mono">{{ ent.subscription?.current_period_end }}</span>
                  }
                </p>
              </div>
            </div>

            @if (activeSubscription(); as activeSub) {
              <button
                type="button"
                (click)="openChangePlanModal(activeSub)"
                class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-primary/90 cursor-pointer"
              >
                <lucide-icon name="zap" size="14" />
                <span>Changer de Pack / Quotas</span>
              </button>
            }
          </div>

          <!-- Quota Gauges -->
          @if (quotaEntries().length > 0) {
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              @for (q of quotaEntries(); track q.key) {
                <div class="rounded-xl border border-surface-container bg-surface-container-low p-3">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-semibold text-secondary">{{ q.label }}</span>
                    <span class="font-mono font-bold text-on-surface">{{ q.used }} / {{ q.limit }}</span>
                  </div>
                  <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
                    <div
                      class="h-full rounded-full transition-all"
                      [class.bg-primary]="q.pct < 85"
                      [class.bg-amber-500]="q.pct >= 85 && q.pct < 100"
                      [class.bg-rose-600]="q.pct >= 100"
                      [style.width.%]="q.pct"
                    ></div>
                  </div>
                </div>
              }
            </div>
          }

          <!-- 15 FeatureKeys Matrix with 1-click Add-on toggle -->
          <div>
            <div class="mb-2 flex items-center justify-between">
              <h3 class="text-xs font-bold uppercase tracking-wider text-secondary">
                Matrice des 15 Fonctionnalités (FeatureKeys & Add-ons à la carte)
              </h3>
              <span class="text-[11px] text-secondary">
                Cliquez sur une fonctionnalité hors-pack pour activer/désactiver en add-on
              </span>
            </div>
            <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              @for (feat of featureCatalog; track feat.key) {
                @let enabled = isEntitlementEnabled(feat.key);
                @let isAddon = isEntitlementAddon(feat.key);
                <div
                  class="flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs transition-colors"
                  [class.border-teal-200]="enabled"
                  [class.bg-teal-50/40]="enabled"
                  [class.border-surface-container]="!enabled"
                  [class.bg-surface-container-low/50]="!enabled"
                >
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <lucide-icon
                        [name]="enabled ? 'check-circle-2' : 'lock'"
                        size="14"
                        [class]="enabled ? 'text-primary shrink-0' : 'text-secondary shrink-0'"
                      />
                      <span class="truncate font-bold text-on-surface">{{ feat.label }}</span>
                    </div>
                    <div class="mt-0.5 truncate text-[10px] text-secondary">{{ feat.description }}</div>
                  </div>
                  @if (activeSubscription(); as activeSub) {
                    <button
                      type="button"
                      (click)="toggleAddon(activeSub, feat.key)"
                      [disabled]="togglingAddonKey() === feat.key"
                      class="shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                      [class]="
                        isAddon
                          ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                          : enabled
                            ? 'bg-white text-primary border border-teal-200 hover:bg-teal-50'
                            : 'bg-primary/10 text-primary hover:bg-primary/20'
                      "
                    >
                      @if (togglingAddonKey() === feat.key) {
                        …
                      } @else if (isAddon) {
                        Retirer Add-on
                      } @else if (enabled) {
                        Inclus
                      } @else {
                        + Add-on
                      }
                    </button>
                  }
                </div>
              }
            </div>
          </div>
        </section>
      }

      <!-- SECTION 2: CONTRATS D'ABONNEMENT -->
      <section class="rounded-2xl border border-surface-container bg-white p-5 shadow-sm space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-base font-bold text-on-surface">
              Contrats d'Abonnement Périodiques ({{ subscriptions().length }})
            </h2>
            <p class="text-xs text-secondary">
              Gestion des périodicités (Mensuel, Trimestriel, Annuel), statuts, quotas additionnels et renouvellements
            </p>
          </div>
          <button
            type="button"
            (click)="openSubModal()"
            class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
          >
            <lucide-icon name="plus" size="14" />
            <span>Nouvel Abonnement</span>
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr
                class="border-b border-surface-container bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-secondary"
              >
                <th class="px-3 py-2.5 rounded-l-lg">Organisation</th>
                <th class="px-3 py-2.5">Pack & Cycle</th>
                <th class="px-3 py-2.5">Statut & Échéance</th>
                <th class="px-3 py-2.5">Quotas Effectifs</th>
                <th class="px-3 py-2.5 text-right rounded-r-lg">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container text-xs">
              @for (sub of subscriptions(); track sub.id) {
                <tr class="hover:bg-surface-container-low/50 transition-colors">
                  <td class="px-3 py-3">
                    <div class="font-bold text-on-surface">{{ sub.organization_name }}</div>
                    <div class="font-mono text-[11px] text-secondary">
                      Paiement : {{ sub.payment_method || 'WAVE' }} ·
                      {{ sub.auto_renew ? 'Auto-renouvellement' : 'Manuel' }}
                    </div>
                  </td>

                  <td class="px-3 py-3">
                    <div class="font-semibold text-on-surface">{{ sub.plan_name }}</div>
                    <div class="font-mono text-[11px] text-secondary">
                      {{ sub.plan_code }} · {{ sub.billing_cycle_label || sub.billing_cycle }}
                    </div>
                  </td>

                  <td class="px-3 py-3">
                    <span
                      class="inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold"
                      [class]="subscriptionStatusClass(sub.status)"
                    >
                      {{ sub.status }}
                    </span>
                    <div class="mt-1 font-mono text-[11px] text-secondary">
                      {{ sub.start_date }} → {{ sub.current_period_end }}
                    </div>
                  </td>

                  <td class="px-3 py-3 font-mono text-[11px] text-on-surface">
                    <div>{{ sub.effective_max_companies }} soc. · {{ sub.effective_max_users }} util.</div>
                    <div class="text-secondary">
                      OCR : {{ sub.ocr_scans_used_current_month ?? 0 }} / {{ sub.effective_monthly_ocr_quota }}
                    </div>
                  </td>

                  <td class="px-3 py-3 text-right">
                    <div class="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        (click)="openChangePlanModal(sub)"
                        title="Changer de Pack / Quotas en 1 clic"
                        class="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/20 cursor-pointer"
                      >
                        <lucide-icon name="zap" size="12" />
                        <span>Pack</span>
                      </button>
                      <button
                        type="button"
                        (click)="openSubModal(sub)"
                        title="Modifier le contrat"
                        class="rounded-lg p-1.5 text-secondary hover:bg-surface-container hover:text-on-surface cursor-pointer"
                      >
                        <lucide-icon name="file-edit" size="15" />
                      </button>
                      <button
                        type="button"
                        (click)="deleteSub(sub)"
                        title="Résilier / supprimer"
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
                    Aucun contrat d'abonnement enregistré.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION 3: CATALOGUE DES PACKS D'ABONNEMENT -->
      <section class="rounded-2xl border border-surface-container bg-white p-5 shadow-sm space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-base font-bold text-on-surface">
              Catalogue des Packs Finança ({{ plans().length }})
            </h2>
            <p class="text-xs text-secondary">
              Tarifs XOF (Mensuel / Trimestriel / Annuel), plafonds de dossiers, utilisateurs et quotas OCR
            </p>
          </div>
          <button
            type="button"
            (click)="openPlanModal()"
            class="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-high px-3.5 py-2 text-xs font-bold text-on-surface hover:bg-surface-container cursor-pointer"
          >
            <lucide-icon name="package" size="14" />
            <span>Créer un Pack sur mesure</span>
          </button>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          @for (p of plans(); track p.id) {
            <div
              class="flex flex-col justify-between rounded-xl border border-surface-container bg-surface-container-low/60 p-4 gap-3"
            >
              <div>
                <div class="flex items-start justify-between gap-2">
                  <span class="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
                    {{ p.code }}
                  </span>
                  <span class="text-[10px] font-semibold text-secondary">{{ p.recommended_tax_regimes || 'Tous' }}</span>
                </div>
                <h3 class="mt-2 text-xs font-bold text-on-surface">{{ p.name }}</h3>
                <p class="mt-1 line-clamp-2 text-[11px] text-secondary">{{ p.description || p.target_org_type_label }}</p>

                <div class="mt-3 space-y-1 border-t border-surface-container pt-2 font-mono text-[11px]">
                  <div class="flex justify-between">
                    <span class="text-secondary">Mensuel</span>
                    <strong class="text-on-surface">{{ toNum(p.price_monthly_xof) | fcfa }}</strong>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-secondary">Annuel</span>
                    <strong class="text-primary">{{ toNum(p.price_annual_xof) | fcfa }}</strong>
                  </div>
                  <div class="flex justify-between text-[10px] text-secondary pt-1">
                    <span>{{ p.max_companies ?? 1 }} soc. · {{ p.max_users ?? 1 }} util.</span>
                    <span>{{ p.monthly_ocr_quota ?? 0 }} OCR/m</span>
                  </div>
                </div>
              </div>

              <div class="flex items-center justify-end gap-1 border-t border-surface-container pt-2">
                <button
                  type="button"
                  (click)="openPlanModal(p)"
                  class="rounded-lg px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10 cursor-pointer"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  (click)="deletePlan(p)"
                  class="rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          }
        </div>
      </section>
    </div>

    <!-- MODAL: CHANGE PLAN & QUOTAS (POST /api/tenants/subscriptions/{id}/change-plan/) -->
    @if (changePlanSub(); as sub) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="changePlanSub.set(null)"
      >
        <div
          class="w-full max-w-lg rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <div>
              <h3 class="text-base font-bold text-on-surface">Changer de Pack & Ajuster les Quotas</h3>
              <p class="text-xs text-secondary">{{ sub.organization_name }}</p>
            </div>
            <button
              type="button"
              (click)="changePlanSub.set(null)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="submitChangePlan($event)">
            <div>
              <label class="mb-1 block text-xs font-semibold text-on-surface">Nouveau Pack</label>
              <app-select
                [options]="planCodeOptions()"
                [(ngModel)]="changePlanForm.plan_code"
                name="cpPlan"
                size="sm"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Périodicité</label>
                <app-select
                  [options]="billingCycleOptions"
                  [(ngModel)]="changePlanForm.billing_cycle"
                  name="cpCycle"
                  size="sm"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Statut</label>
                <app-select
                  [options]="subStatusOptions"
                  [(ngModel)]="changePlanForm.status"
                  name="cpStatus"
                  size="sm"
                />
              </div>
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Sociétés suppl.</label>
                <input
                  type="number"
                  min="0"
                  [(ngModel)]="changePlanForm.extra_companies_purchased"
                  name="cpExtraComp"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Utilisateurs suppl.</label>
                <input
                  type="number"
                  min="0"
                  [(ngModel)]="changePlanForm.extra_users_purchased"
                  name="cpExtraUsers"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">OCR suppl.</label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  [(ngModel)]="changePlanForm.extra_ocr_quota_purchased"
                  name="cpExtraOcr"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="changePlanSub.set(null)"
                class="rounded-xl border border-surface-container px-4 py-2 text-xs font-semibold text-secondary hover:bg-surface-container-low cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                [disabled]="saving()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
              >
                <lucide-icon [name]="saving() ? 'loader-2' : 'zap'" size="14" [class.animate-spin]="saving()" />
                <span>Appliquer la bascule</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- MODAL: CREATE / EDIT SUBSCRIPTION -->
    @if (subModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="subModalOpen.set(false)"
      >
        <div
          class="w-full max-w-xl rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <h3 class="text-base font-bold text-on-surface">
              {{ editingSubId() ? "Modifier le Contrat d'Abonnement" : "Nouveau Contrat d'Abonnement" }}
            </h3>
            <button
              type="button"
              (click)="subModalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="saveSub($event)">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Organisation *</label>
                <app-select
                  [options]="orgOptions()"
                  [(ngModel)]="subForm.organization"
                  name="sOrg"
                  size="sm"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Pack *</label>
                <app-select
                  [options]="planIdOptions()"
                  [(ngModel)]="subForm.plan"
                  name="sPlan"
                  size="sm"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Périodicité</label>
                <app-select
                  [options]="billingCycleOptions"
                  [(ngModel)]="subForm.billing_cycle"
                  name="sCycle"
                  size="sm"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Statut</label>
                <app-select
                  [options]="subStatusOptions"
                  [(ngModel)]="subForm.status"
                  name="sStatus"
                  size="sm"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Date de début *</label>
                <input
                  type="date"
                  [(ngModel)]="subForm.start_date"
                  name="sStart"
                  required
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Fin de période *</label>
                <input
                  type="date"
                  [(ngModel)]="subForm.current_period_end"
                  name="sEnd"
                  required
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Moyen de paiement</label>
                <app-select
                  [options]="paymentMethodOptions"
                  [(ngModel)]="subForm.payment_method"
                  name="sPay"
                  size="sm"
                />
              </div>
              <div class="flex items-end pb-2">
                <label class="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    [(ngModel)]="subForm.auto_renew"
                    name="sAutoRenew"
                    class="h-4 w-4 rounded text-primary"
                  />
                  <span>Renouvellement automatique</span>
                </label>
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="subModalOpen.set(false)"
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
                <span>Enregistrer</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- MODAL: CREATE / EDIT PLAN -->
    @if (planModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4 backdrop-blur-xs"
        (click)="planModalOpen.set(false)"
      >
        <div
          class="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-surface-container bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
            <h3 class="text-base font-bold text-on-surface">
              {{ editingPlanId() ? 'Modifier le Pack' : 'Créer un Pack sur mesure' }}
            </h3>
            <button
              type="button"
              (click)="planModalOpen.set(false)"
              class="rounded-lg p-1 text-secondary hover:bg-surface-container cursor-pointer"
            >
              <lucide-icon name="x" size="18" />
            </button>
          </div>

          <form class="space-y-3.5" (submit)="savePlan($event)">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Code Pack *</label>
                <input
                  type="text"
                  [(ngModel)]="planForm.code"
                  name="pCode"
                  required
                  placeholder="PACK_SUR_MESURE"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs uppercase"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Cible Organisation</label>
                <app-select
                  [options]="orgTypeOptions"
                  [(ngModel)]="planForm.target_org_type"
                  name="pTarget"
                  size="sm"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Nom commercial *</label>
                <input
                  type="text"
                  [(ngModel)]="planForm.name"
                  name="pName"
                  required
                  placeholder="Ex: Pack Holding Enterprise 25 Dossiers"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Tarif Mensuel (XOF)</label>
                <input
                  type="text"
                  [(ngModel)]="planForm.price_monthly_xof"
                  name="pMonthly"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Tarif Annuel (XOF)</label>
                <input
                  type="text"
                  [(ngModel)]="planForm.price_annual_xof"
                  name="pAnnual"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Max Sociétés</label>
                <input
                  type="number"
                  min="1"
                  [(ngModel)]="planForm.max_companies"
                  name="pMaxComp"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Max Utilisateurs</label>
                <input
                  type="number"
                  min="1"
                  [(ngModel)]="planForm.max_users"
                  name="pMaxUsers"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Quota OCR / mois</label>
                <input
                  type="number"
                  min="0"
                  [(ngModel)]="planForm.monthly_ocr_quota"
                  name="pOcr"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-on-surface">Régimes recommandés</label>
                <input
                  type="text"
                  [(ngModel)]="planForm.recommended_tax_regimes"
                  name="pRegimes"
                  placeholder="RSI,RNI"
                  class="h-10 w-full rounded-xl border border-surface-container bg-surface-container-low px-3 font-mono text-xs"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="mb-1 block text-xs font-semibold text-on-surface">Description</label>
                <textarea
                  [(ngModel)]="planForm.description"
                  name="pDesc"
                  rows="2"
                  class="w-full rounded-xl border border-surface-container bg-surface-container-low p-3 text-xs"
                ></textarea>
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                (click)="planModalOpen.set(false)"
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
                <span>Enregistrer le Pack</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class TenantsSubscriptionsTabComponent {
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly organizations = input.required<readonly Organization[]>();
  readonly subscriptions = input.required<readonly Subscription[]>();
  readonly plans = input.required<readonly SubscriptionPlan[]>();
  readonly entitlements = input<EntitlementsData | null>(null);

  readonly changed = output<void>();

  readonly featureCatalog = TENANT_FEATURE_CATALOG;
  readonly billingCycleOptions = BILLING_CYCLE_OPTIONS;
  readonly subStatusOptions = SUBSCRIPTION_STATUS_OPTIONS;
  readonly paymentMethodOptions = PAYMENT_METHOD_OPTIONS;
  readonly orgTypeOptions = ORG_TYPE_SELECT_OPTIONS;
  readonly subscriptionStatusClass = subscriptionStatusClass;

  readonly saving = signal(false);
  readonly togglingAddonKey = signal<string | null>(null);

  // Change Plan modal
  readonly changePlanSub = signal<Subscription | null>(null);
  changePlanForm: {
    plan_code: string;
    billing_cycle: BillingCycleEnum;
    status: SubscriptionStatusEnum;
    extra_companies_purchased: number;
    extra_users_purchased: number;
    extra_ocr_quota_purchased: number;
  } = {
    plan_code: '',
    billing_cycle: 'ANNUEL',
    status: 'ACTIF',
    extra_companies_purchased: 0,
    extra_users_purchased: 0,
    extra_ocr_quota_purchased: 0,
  };

  // Subscription CRUD modal
  readonly subModalOpen = signal(false);
  readonly editingSubId = signal<string | null>(null);
  subForm: {
    organization: string;
    plan: number;
    billing_cycle: BillingCycleEnum;
    status: SubscriptionStatusEnum;
    start_date: string;
    current_period_end: string;
    payment_method: string;
    auto_renew: boolean;
  } = {
    organization: '',
    plan: 1,
    billing_cycle: 'ANNUEL',
    status: 'ACTIF',
    start_date: '2026-01-01',
    current_period_end: '2026-12-31',
    payment_method: 'WAVE',
    auto_renew: true,
  };

  // Plan CRUD modal
  readonly planModalOpen = signal(false);
  readonly editingPlanId = signal<number | null>(null);
  planForm: {
    code: string;
    name: string;
    target_org_type: TargetOrgTypeEnum;
    recommended_tax_regimes: string;
    description: string;
    price_monthly_xof: string;
    price_annual_xof: string;
    max_companies: number;
    max_users: number;
    monthly_ocr_quota: number;
  } = {
    code: '',
    name: '',
    target_org_type: 'SINGLE_COMPANY',
    recommended_tax_regimes: 'RSI,RNI',
    description: '',
    price_monthly_xof: '35000',
    price_annual_xof: '350000',
    max_companies: 1,
    max_users: 5,
    monthly_ocr_quota: 200,
  };

  readonly activeSubscription = computed<Subscription | null>(() => {
    const subId = this.entitlements()?.subscription?.id;
    if (subId) {
      return this.subscriptions().find((s) => s.id === subId) ?? null;
    }
    return this.subscriptions()[0] ?? null;
  });

  readonly orgOptions = computed<readonly SelectOption<string>[]>(() =>
    this.organizations().map((o) => ({ value: o.id, label: o.name, badge: o.org_type })),
  );

  readonly planCodeOptions = computed<readonly SelectOption<string>[]>(() =>
    this.plans().map((p) => ({ value: p.code, label: p.name, badge: p.code })),
  );

  readonly planIdOptions = computed<readonly SelectOption<number>[]>(() =>
    this.plans().map((p) => ({ value: p.id, label: p.name, badge: p.code })),
  );

  readonly quotaEntries = computed(() => {
    const raw = this.entitlements()?.quotas;
    if (!raw || typeof raw !== 'object') return [];
    const labels: Record<string, string> = {
      companies: 'Dossiers Sociétés',
      branches_for_company: 'Établissements',
      users: 'Utilisateurs RBAC',
      monthly_ocr_scans: 'Scans OCR / mois',
      monthly_invoices: 'Factures / mois',
    };
    const entries: { key: string; label: string; used: number; limit: number; pct: number }[] = [];
    for (const [key, val] of Object.entries(raw)) {
      if (val && typeof val === 'object') {
        const rec = val as Record<string, unknown>;
        const used = Number(rec['used'] ?? rec['current'] ?? 0);
        const limit = Number(rec['limit'] ?? rec['max'] ?? 0);
        const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
        entries.push({ key, label: labels[key] ?? key, used, limit, pct });
      }
    }
    return entries;
  });

  toNum(val: string | number | undefined | null): number {
    if (val == null) return 0;
    const n = typeof val === 'number' ? val : parseFloat(val);
    return Number.isFinite(n) ? n : 0;
  }

  isEntitlementEnabled(key: string): boolean {
    const map = this.entitlements()?.features_map;
    if (map && key in map) return Boolean(map[key]);
    const list = this.entitlements()?.features_list;
    const found = list?.find((f) => f.key === key);
    return Boolean(found?.enabled);
  }

  isEntitlementAddon(key: string): boolean {
    const sub = this.activeSubscription();
    if (!sub?.addon_features) return false;
    if (Array.isArray(sub.addon_features)) {
      return (sub.addon_features as unknown[]).includes(key);
    }
    if (typeof sub.addon_features === 'object') {
      return Boolean((sub.addon_features as Record<string, unknown>)[key]);
    }
    return false;
  }

  toggleAddon(sub: Subscription, featureKey: string): void {
    this.togglingAddonKey.set(featureKey);
    this.tenantsApi
      .subscriptionsToggleAddonCreate(sub.id, { feature_key: featureKey })
      .subscribe({
        next: () => {
          this.togglingAddonKey.set(null);
          this.toast.success(`Option « ${featureKey} » mise à jour sur l'abonnement.`);
          this.changed.emit();
        },
        error: (err) => {
          this.togglingAddonKey.set(null);
          this.toast.error(extractApiErrorMessage(err, "Impossible de basculer cet add-on."));
        },
      });
  }

  openChangePlanModal(sub: Subscription): void {
    this.changePlanForm = {
      plan_code: sub.plan_code,
      billing_cycle: sub.billing_cycle ?? 'ANNUEL',
      status: sub.status ?? 'ACTIF',
      extra_companies_purchased: sub.extra_companies_purchased ?? 0,
      extra_users_purchased: sub.extra_users_purchased ?? 0,
      extra_ocr_quota_purchased: sub.extra_ocr_quota_purchased ?? 0,
    };
    this.changePlanSub.set(sub);
  }

  submitChangePlan(event: Event): void {
    event.preventDefault();
    const sub = this.changePlanSub();
    if (!sub || this.saving()) return;

    this.saving.set(true);
    this.tenantsApi
      .subscriptionsChangePlanCreate(sub.id, {
        plan_code: this.changePlanForm.plan_code,
        billing_cycle: this.changePlanForm.billing_cycle,
        status: this.changePlanForm.status,
        extra_companies_purchased: Number(this.changePlanForm.extra_companies_purchased) || 0,
        extra_users_purchased: Number(this.changePlanForm.extra_users_purchased) || 0,
        extra_ocr_quota_purchased: Number(this.changePlanForm.extra_ocr_quota_purchased) || 0,
      })
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.changePlanSub.set(null);
          this.toast.success(`Abonnement basculé sur « ${updated.plan_name} » (${updated.billing_cycle}).`);
          this.changed.emit();
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error(extractApiErrorMessage(err, 'Échec du changement de pack.'));
        },
      });
  }

  openSubModal(sub?: Subscription): void {
    if (sub) {
      this.editingSubId.set(sub.id);
      this.subForm = {
        organization: sub.organization,
        plan: sub.plan,
        billing_cycle: sub.billing_cycle ?? 'ANNUEL',
        status: sub.status ?? 'ACTIF',
        start_date: sub.start_date,
        current_period_end: sub.current_period_end,
        payment_method: sub.payment_method ?? 'WAVE',
        auto_renew: sub.auto_renew !== false,
      };
    } else {
      this.editingSubId.set(null);
      const today = new Date().toISOString().slice(0, 10);
      const nextYear = new Date(Date.now() + 365 * 86400_000).toISOString().slice(0, 10);
      this.subForm = {
        organization: this.organizations()[0]?.id ?? '',
        plan: this.plans()[0]?.id ?? 1,
        billing_cycle: 'ANNUEL',
        status: 'ACTIF',
        start_date: today,
        current_period_end: nextYear,
        payment_method: 'WAVE',
        auto_renew: true,
      };
    }
    this.subModalOpen.set(true);
  }

  saveSub(event: Event): void {
    event.preventDefault();
    if (!this.subForm.organization || this.saving()) return;

    const payload: SubscriptionRequest = {
      organization: this.subForm.organization,
      plan: Number(this.subForm.plan),
      billing_cycle: this.subForm.billing_cycle,
      status: this.subForm.status,
      start_date: this.subForm.start_date,
      current_period_end: this.subForm.current_period_end,
      payment_method: this.subForm.payment_method,
      auto_renew: this.subForm.auto_renew,
    };

    this.saving.set(true);
    const id = this.editingSubId();
    const req$ = id
      ? this.tenantsApi.subscriptionsUpdate(id, payload)
      : this.tenantsApi.subscriptionsCreate(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.subModalOpen.set(false);
        this.toast.success(id ? "Contrat d'abonnement mis à jour." : "Contrat d'abonnement créé.");
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement de l'abonnement."));
      },
    });
  }

  async deleteSub(sub: Subscription): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: "Résilier l'abonnement",
      message: `Supprimer le contrat d'abonnement de « ${sub.organization_name} » ?`,
      description: 'Cette action résilie définitivement le contrat associé.',
      tone: 'danger',
      confirmText: 'Résilier',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.subscriptionsDestroy(sub.id).subscribe({
      next: () => {
        this.toast.success(`Abonnement de « ${sub.organization_name} » supprimé.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, "Impossible de résilier cet abonnement."));
      },
    });
  }

  openPlanModal(p?: SubscriptionPlan): void {
    if (p) {
      this.editingPlanId.set(p.id);
      this.planForm = {
        code: p.code,
        name: p.name,
        target_org_type: p.target_org_type ?? 'SINGLE_COMPANY',
        recommended_tax_regimes: p.recommended_tax_regimes ?? '',
        description: p.description ?? '',
        price_monthly_xof: String(p.price_monthly_xof ?? '0'),
        price_annual_xof: String(p.price_annual_xof ?? '0'),
        max_companies: p.max_companies ?? 1,
        max_users: p.max_users ?? 5,
        monthly_ocr_quota: p.monthly_ocr_quota ?? 100,
      };
    } else {
      this.editingPlanId.set(null);
      this.planForm = {
        code: '',
        name: '',
        target_org_type: 'SINGLE_COMPANY',
        recommended_tax_regimes: 'RSI,RNI',
        description: '',
        price_monthly_xof: '35000',
        price_annual_xof: '350000',
        max_companies: 1,
        max_users: 5,
        monthly_ocr_quota: 200,
      };
    }
    this.planModalOpen.set(true);
  }

  savePlan(event: Event): void {
    event.preventDefault();
    if (!this.planForm.code.trim() || !this.planForm.name.trim() || this.saving()) return;

    const payload: SubscriptionPlanRequest = {
      code: this.planForm.code.trim().toUpperCase(),
      name: this.planForm.name.trim(),
      target_org_type: this.planForm.target_org_type,
      recommended_tax_regimes: this.planForm.recommended_tax_regimes.trim(),
      description: this.planForm.description.trim() || null,
      price_monthly_xof: this.planForm.price_monthly_xof,
      price_annual_xof: this.planForm.price_annual_xof,
      max_companies: Number(this.planForm.max_companies) || 1,
      max_users: Number(this.planForm.max_users) || 1,
      monthly_ocr_quota: Number(this.planForm.monthly_ocr_quota) || 0,
      is_active: true,
    };

    this.saving.set(true);
    const id = this.editingPlanId();
    const req$ = id ? this.tenantsApi.plansUpdate(id, payload) : this.tenantsApi.plansCreate(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.planModalOpen.set(false);
        this.toast.success(id ? `Pack « ${saved.name} » mis à jour.` : `Pack « ${saved.name} » créé.`);
        this.changed.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(extractApiErrorMessage(err, "Erreur lors de l'enregistrement du pack."));
      },
    });
  }

  async deletePlan(p: SubscriptionPlan): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer le Pack',
      message: `Supprimer le pack « ${p.name} » (${p.code}) ?`,
      description: 'Cette action désactive ou supprime ce pack du catalogue commercial.',
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
    });
    if (!confirmed) return;

    this.tenantsApi.plansDestroy(p.id).subscribe({
      next: () => {
        this.toast.success(`Pack « ${p.name} » supprimé.`);
        this.changed.emit();
      },
      error: (err) => {
        this.toast.error(extractApiErrorMessage(err, 'Impossible de supprimer ce pack.'));
      },
    });
  }
}
