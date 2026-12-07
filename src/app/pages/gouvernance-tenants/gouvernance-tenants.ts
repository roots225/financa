import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { GouvernanceTenantsStore } from './gouvernance-tenants.store';

export type GovernanceTab =
  | 'organizations'
  | 'companies'
  | 'fiscal-journals'
  | 'subscriptions'
  | 'mandates'
  | 'memberships';

const TAB_TO_ROUTE: Record<GovernanceTab, string> = {
  organizations: '/organisations',
  companies: '/societes-sites',
  'fiscal-journals': '/exercices-journaux',
  subscriptions: '/abonnements',
  mandates: '/mandats-b2b',
  memberships: '/equipe-rbac',
};

@Component({
  selector: 'app-gouvernance-tenants',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideIconComponent],
  templateUrl: './gouvernance-tenants.html',
})
export class GouvernanceTenantsPage implements OnInit {
  protected readonly store = inject(GouvernanceTenantsStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const tab = params.get('tab') as GovernanceTab | null;
      if (tab && TAB_TO_ROUTE[tab]) {
        const section = params.get('section');
        void this.router.navigate([TAB_TO_ROUTE[tab]], {
          queryParams: section ? { section } : undefined,
          replaceUrl: true,
        });
      }
    });
  }

  ngOnInit(): void {
    this.store.ensureLoaded();
  }
}
