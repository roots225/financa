import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import {
  Branch,
  Company,
  Country,
  Currency,
  ExternalMandate,
  FiscalYear,
  FiscalYearStatus,
  Journal,
  JournalType,
  Organization,
  Subscription,
  SubscriptionPlan,
  TenantsApiService,
  UserMembership,
} from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { TenantsCompaniesBranchesTabComponent } from './companies-branches-tab.component';
import { TenantsFiscalJournalsTabComponent } from './fiscal-journals-tab.component';
import { TenantsMandatesTabComponent } from './mandates-tab.component';
import { TenantsMembershipsTabComponent } from './memberships-tab.component';
import { TenantsOrgsTabComponent } from './orgs-tab.component';
import { TenantsSubscriptionsTabComponent } from './subscriptions-tab.component';
import { EntitlementsData } from './tenants-reference';

export type GovernanceTab =
  | 'organizations'
  | 'companies'
  | 'fiscal-journals'
  | 'subscriptions'
  | 'mandates'
  | 'memberships';

@Component({
  selector: 'app-gouvernance-tenants',
  standalone: true,
  imports: [
    CommonModule,
    LucideIconComponent,
    TenantsOrgsTabComponent,
    TenantsCompaniesBranchesTabComponent,
    TenantsFiscalJournalsTabComponent,
    TenantsSubscriptionsTabComponent,
    TenantsMandatesTabComponent,
    TenantsMembershipsTabComponent,
  ],
  templateUrl: './gouvernance-tenants.html',
})
export class GouvernanceTenantsPage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly activeTab = signal<GovernanceTab>('organizations');
  readonly loading = signal(false);

  // Live API datasets
  readonly organizations = signal<readonly Organization[]>([]);
  readonly companies = signal<readonly Company[]>([]);
  readonly branches = signal<readonly Branch[]>([]);
  readonly countries = signal<readonly Country[]>([]);
  readonly currencies = signal<readonly Currency[]>([]);
  readonly fiscalYears = signal<readonly FiscalYear[]>([]);
  readonly fiscalYearStatuses = signal<readonly FiscalYearStatus[]>([]);
  readonly journals = signal<readonly Journal[]>([]);
  readonly journalTypes = signal<readonly JournalType[]>([]);
  readonly subscriptions = signal<readonly Subscription[]>([]);
  readonly plans = signal<readonly SubscriptionPlan[]>([]);
  readonly mandates = signal<readonly ExternalMandate[]>([]);
  readonly memberships = signal<readonly UserMembership[]>([]);
  readonly entitlements = signal<EntitlementsData | null>(null);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const tab = params.get('tab') as GovernanceTab | null;
      if (
        tab &&
        (
          [
            'organizations',
            'companies',
            'fiscal-journals',
            'subscriptions',
            'mandates',
            'memberships',
          ] as const
        ).includes(tab)
      ) {
        this.activeTab.set(tab);
      }
    });

    effect(() => {
      const activeCompany = this.fin.activeCompany();
      if (this.isBrowser && activeCompany) {
        this.loadEntitlements(activeCompany.id);
      }
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.loadAll();
  }

  loadAll(): void {
    if (!this.isBrowser) return;
    this.loading.set(true);

    const activeCid = this.fin.activeCompany()?.id;

    forkJoin({
      organizations: this.tenantsApi.organizationsList().pipe(catchError(() => of(null))),
      companies: this.tenantsApi.companiesList().pipe(catchError(() => of(null))),
      branches: this.tenantsApi.branchesList().pipe(catchError(() => of(null))),
      countries: this.tenantsApi.countriesList().pipe(catchError(() => of(null))),
      currencies: this.tenantsApi.currenciesList().pipe(catchError(() => of(null))),
      fiscalYears: this.tenantsApi.fiscalYearsList().pipe(catchError(() => of(null))),
      fiscalYearStatuses: this.tenantsApi.fiscalYearStatusesList().pipe(catchError(() => of(null))),
      journals: this.tenantsApi.journalsList().pipe(catchError(() => of(null))),
      journalTypes: this.tenantsApi.journalTypesList().pipe(catchError(() => of(null))),
      subscriptions: this.tenantsApi.subscriptionsList().pipe(catchError(() => of(null))),
      plans: this.tenantsApi.plansList({ ordering: 'display_order' }).pipe(catchError(() => of(null))),
      mandates: this.tenantsApi.mandatesList().pipe(catchError(() => of(null))),
      memberships: this.tenantsApi.membershipsList().pipe(catchError(() => of(null))),
      entitlements: this.tenantsApi
        .entitlementsRetrieve(activeCid ? { company_id: activeCid } : undefined)
        .pipe(catchError(() => of(null))),
    }).subscribe((res) => {
      this.organizations.set(res.organizations?.results ?? []);
      const companyList = res.companies?.results ?? [];
      this.companies.set(companyList);
      if (companyList.length > 0) {
        this.fin.companies.set(companyList);
      }
      this.branches.set(res.branches?.results ?? []);
      this.countries.set(res.countries?.results ?? []);
      this.currencies.set(res.currencies?.results ?? []);
      const fyList = res.fiscalYears?.results ?? [];
      this.fiscalYears.set(fyList);
      if (fyList.length > 0) {
        this.fin.fiscalYears.set(fyList);
      }
      this.fiscalYearStatuses.set(res.fiscalYearStatuses?.results ?? []);
      this.journals.set(res.journals?.results ?? []);
      this.journalTypes.set(res.journalTypes?.results ?? []);
      this.subscriptions.set(res.subscriptions?.results ?? []);
      this.plans.set(res.plans?.results ?? []);
      this.mandates.set(res.mandates?.results ?? []);
      this.memberships.set(res.memberships?.results ?? []);
      if (res.entitlements) {
        this.entitlements.set(res.entitlements as unknown as EntitlementsData);
      }
      this.loading.set(false);
    });
  }

  loadEntitlements(companyId?: string): void {
    this.tenantsApi
      .entitlementsRetrieve(companyId ? { company_id: companyId } : undefined)
      .pipe(catchError(() => of(null)))
      .subscribe((ent) => {
        if (ent) {
          this.entitlements.set(ent as unknown as EntitlementsData);
        }
      });
  }

  onActivateCompany(companyId: string): void {
    this.fin.selectCompany(companyId);
    const c = this.companies().find((x) => x.id === companyId);
    if (c) {
      this.toast.success(`Dossier actif basculé sur « ${c.name} » (${c.tax_regime}).`);
    }
    this.loadEntitlements(companyId);
  }

  onDataChanged(): void {
    this.loadAll();
    this.fin.refreshCurrentCompany();
  }
}
