import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { LucideIconComponent } from '../../../core/lucide-icon.component';
import { GouvernanceTenantsStore } from '../gouvernance-tenants.store';
import { TenantsSubscriptionsTabComponent } from '../subscriptions-tab.component';

@Component({
  selector: 'app-abonnements-packs-page',
  standalone: true,
  imports: [CommonModule, LucideIconComponent, TenantsSubscriptionsTabComponent],
  template: `
    <div class="flex w-full flex-col gap-5">
      <div class="relative overflow-hidden rounded-2xl border border-surface-container bg-white p-6 shadow-sm">
        <div
          class="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-brand-teal/15 via-primary/10 to-transparent blur-2xl"
        ></div>
        <div class="relative z-10 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div class="max-w-3xl">
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <span
                class="inline-flex items-center gap-1.5 rounded-full border border-brand-teal/20 bg-brand-teal/15 px-2.5 py-0.5 font-mono text-xs font-bold text-primary"
              >
                <lucide-icon name="credit-card" size="13" />
                Abonnements &amp; Packs
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 font-mono text-xs text-secondary">
                Abonnements : <strong class="text-primary">{{ store.subscriptions().length }}</strong>
                <span class="text-outline-variant">/</span>
                Packs : <strong class="text-on-surface">{{ store.plans().length }}</strong>
              </span>
              @if (store.fin.activeCompany(); as ac) {
                <span class="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 font-mono text-xs text-secondary">
                  <span class="h-1.5 w-1.5 rounded-full bg-brand-teal"></span>
                  Dossier actif : <strong class="text-on-surface">{{ ac.name }}</strong> ({{ ac.tax_regime }})
                </span>
              }
            </div>
            <h1 class="text-headline-lg font-bold tracking-tight text-on-surface">
              Abonnements, Packs &amp; Droits d'Accès
            </h1>
            <p class="mt-1 text-body-md text-secondary">
              Pilotage des souscriptions périodiques, catalogue des offres SaaS et contrôle des quotas / modules activés.
            </p>
          </div>

          <button
            type="button"
            (click)="store.loadAll()"
            [disabled]="store.loading()"
            class="inline-flex items-center gap-2 self-start rounded-xl border border-surface-container bg-surface-container-low px-4 py-2 text-xs font-bold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50 xl:self-center"
          >
            <lucide-icon
              [name]="store.loading() ? 'loader-2' : 'refresh-cw'"
              size="15"
              [class.animate-spin]="store.loading()"
            />
            <span>{{ store.loading() ? 'Synchronisation…' : 'Actualiser' }}</span>
          </button>
        </div>
      </div>

      <app-tenants-subscriptions-tab
        [organizations]="store.organizations()"
        [subscriptions]="store.subscriptions()"
        [plans]="store.plans()"
        [entitlements]="store.entitlements()"
        (changed)="store.onDataChanged()"
      />
    </div>
  `,
})
export class AbonnementsPacksPage implements OnInit {
  protected readonly store = inject(GouvernanceTenantsStore);

  ngOnInit(): void {
    this.store.ensureLoaded();
  }
}
