import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  BillingCycleEnum,
  CompanyTaxRegimeEnum,
  OrgTypeEnum,
  SubscriptionPlan,
  TenantsApiService,
} from '../../core/api';
import { FcfaPipe } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';
import {
  EXTRA_OCR_PACK_MONTHLY_XOF,
  FALLBACK_PLANS,
  FEATURE_MODULES,
  FISCAL_SECTORS,
  OHADA_COUNTRIES,
  ORG_TYPE_OPTIONS,
  OhadaCountryProfile,
  PAYMENT_METHODS,
  PaymentMethodOption,
  TAX_REGIMES,
  billingCycleBadge,
  billingMultiplier,
  billingPeriodLabel,
} from './subscription-catalog';

export interface OnboardingSuccessState {
  readonly organizationName: string;
  readonly companyName: string;
  readonly planName: string;
  readonly billingCycleLabel: string;
  readonly netTtc: number;
  readonly paymentMethodLabel: string;
  readonly adminEmail: string;
  readonly countryName: string;
  readonly taxRegime: string;
  readonly rawResponse?: Readonly<Record<string, unknown>>;
}

@Component({
  selector: 'app-subscription-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideIconComponent, FcfaPipe, SelectComponent],
  templateUrl: './subscription-wizard.html',
})
export class SubscriptionWizardComponent implements OnInit {
  private readonly tenantsApi = inject(TenantsApiService);
  private readonly toast = inject(ToastService);
  private readonly platformId = inject(PLATFORM_ID);

  // Static reference catalogs
  readonly orgTypes = ORG_TYPE_OPTIONS;
  readonly featureModules = FEATURE_MODULES;
  readonly countries = OHADA_COUNTRIES;
  readonly taxRegimes = TAX_REGIMES;
  readonly fiscalSectors = FISCAL_SECTORS;
  readonly paymentMethods = PAYMENT_METHODS;

  readonly taxRegimeOptions: readonly SelectOption<CompanyTaxRegimeEnum>[] = TAX_REGIMES.map(
    (r) => ({
      value: r.code,
      label: r.label,
      badge: r.code,
    }),
  );

  readonly fiscalSectorOptions: readonly SelectOption<string>[] = FISCAL_SECTORS.map((s) => ({
    value: s,
    label: s,
  }));

  // Plans state
  readonly plans = signal<readonly SubscriptionPlan[]>(FALLBACK_PLANS);
  readonly plansLoading = signal<boolean>(true);
  readonly plansSource = signal<'api' | 'fallback'>('fallback');

  // Step 1: Organization Type
  readonly selectedOrgType = signal<OrgTypeEnum>('SINGLE_COMPANY');

  // Step 2: Plan & Billing Cycle
  readonly billingCycle = signal<BillingCycleEnum>('ANNUEL');
  readonly selectedPlanCode = signal<string>('PACK_PME_RSI');

  // Step 3: Extra quotas & À la carte Add-ons
  readonly extraCompanies = signal<number>(0);
  readonly extraOcrBlocks = signal<number>(0);
  readonly selectedAddons = signal<ReadonlySet<string>>(new Set());

  // Step 4: OHADA Country, Fiscal Profile & Admin
  readonly selectedCountryCode = signal<'CI' | 'BF' | 'SN' | 'BJ'>('CI');
  readonly organizationName = signal<string>('');
  readonly companyName = signal<string>('');
  readonly taxNumber = signal<string>('');
  readonly registrationNumber = signal<string>('');
  readonly taxRegime = signal<CompanyTaxRegimeEnum>('RSI');
  readonly fiscalSector = signal<string>(FISCAL_SECTORS[0]);
  readonly adminFullName = signal<string>('');
  readonly adminEmail = signal<string>('');
  readonly phone = signal<string>('');
  readonly isCgaMember = signal<boolean>(false);
  readonly isStartupLabeled = signal<boolean>(false);
  readonly paymentMethod = signal<PaymentMethodOption['id']>('WAVE');

  // Submission state
  readonly submitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);
  readonly onboardingSuccess = signal<OnboardingSuccessState | null>(null);

  // Computed helpers
  readonly selectedPlan = computed<SubscriptionPlan>(() => {
    const list = this.plans();
    const code = this.selectedPlanCode();
    return list.find((p) => p.code === code) ?? list[0] ?? FALLBACK_PLANS[2];
  });

  readonly selectedCountry = computed<OhadaCountryProfile>(() => {
    const code = this.selectedCountryCode();
    return this.countries.find((c) => c.code === code) ?? this.countries[0];
  });

  readonly periodLabel = computed(() => billingPeriodLabel(this.billingCycle()));
  readonly periodBadge = computed(() => billingCycleBadge(this.billingCycle()));

  readonly basePriceHt = computed<number>(() => {
    return this.getPlanPrice(this.selectedPlan(), this.billingCycle());
  });

  readonly extraCompanyUnitMonthly = computed<number>(() => {
    return this.parseAmount(this.selectedPlan().extra_company_monthly_xof);
  });

  readonly extraCompaniesCostHt = computed<number>(() => {
    const count = Math.max(0, Math.floor(this.extraCompanies()));
    if (count === 0) return 0;
    return Math.round(count * this.extraCompanyUnitMonthly() * billingMultiplier(this.billingCycle()));
  });

  readonly extraOcrCostHt = computed<number>(() => {
    const blocks = Math.max(0, Math.floor(this.extraOcrBlocks()));
    if (blocks === 0) return 0;
    return Math.round(blocks * EXTRA_OCR_PACK_MONTHLY_XOF * billingMultiplier(this.billingCycle()));
  });

  readonly activeAddonKeys = computed<readonly string[]>(() => {
    const planFeatures = this.getFeaturesMap(this.selectedPlan());
    const chosen = this.selectedAddons();
    return Array.from(chosen).filter((key) => !planFeatures[key]);
  });

  readonly addonsCostHt = computed<number>(() => {
    const count = this.activeAddonKeys().length;
    if (count === 0) return 0;
    return Math.round(count * 10000 * billingMultiplier(this.billingCycle()));
  });

  readonly totalHt = computed<number>(() => {
    return (
      this.basePriceHt() +
      this.extraCompaniesCostHt() +
      this.extraOcrCostHt() +
      this.addonsCostHt()
    );
  });

  readonly vatRatePercent = computed<number>(() => Math.round(this.selectedCountry().vatRate * 100));

  readonly vatAmount = computed<number>(() => {
    return Math.round(this.totalHt() * this.selectedCountry().vatRate);
  });

  readonly netTtc = computed<number>(() => this.totalHt() + this.vatAmount());

  readonly totalCompaniesQuota = computed<number>(() => {
    return (this.selectedPlan().max_companies ?? 1) + Math.max(0, Math.floor(this.extraCompanies()));
  });

  readonly totalOcrQuota = computed<number>(() => {
    return (
      (this.selectedPlan().monthly_ocr_quota ?? 0) +
      Math.max(0, Math.floor(this.extraOcrBlocks())) * 100
    );
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPlans();
    } else {
      this.plansLoading.set(false);
    }
  }

  loadPlans(): void {
    this.plansLoading.set(true);
    this.tenantsApi.plansList({ ordering: 'display_order' }).subscribe({
      next: (response) => {
        const active = [...(response.results ?? [])]
          .filter((p) => p.is_active !== false)
          .sort((a, b) => (a.display_order ?? 99) - (b.display_order ?? 99));
        if (active.length > 0) {
          this.plans.set(active);
          this.plansSource.set('api');
          // Keep current selection if it exists in API results
          if (!active.some((p) => p.code === this.selectedPlanCode())) {
            this.selectedPlanCode.set(active[0].code);
          }
        }
        this.plansLoading.set(false);
      },
      error: () => {
        this.plans.set(FALLBACK_PLANS);
        this.plansSource.set('fallback');
        this.plansLoading.set(false);
      },
    });
  }

  selectOrgType(orgType: OrgTypeEnum): void {
    this.selectedOrgType.set(orgType);
    const option = this.orgTypes.find((o) => o.id === orgType);
    if (option) {
      const targetPlan =
        this.plans().find((p) => p.code === option.defaultPlanCode) ??
        this.plans().find((p) => p.target_org_type === orgType);
      if (targetPlan) {
        this.selectPlan(targetPlan);
      }
    }
  }

  selectPlan(plan: SubscriptionPlan): void {
    this.selectedPlanCode.set(plan.code);
    // Prune any add-ons that are now natively included in the selected plan
    const map = this.getFeaturesMap(plan);
    const nextAddons = new Set<string>();
    for (const key of this.selectedAddons()) {
      if (!map[key]) {
        nextAddons.add(key);
      }
    }
    this.selectedAddons.set(nextAddons);

    // Sync default tax regime from plan recommendations
    const recommended = (plan.recommended_tax_regimes ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const validRegimes: readonly CompanyTaxRegimeEnum[] = ['TCE', 'TEE', 'RME', 'RSI', 'RNI'];
    const firstValid = recommended.find((r): r is CompanyTaxRegimeEnum =>
      validRegimes.includes(r as CompanyTaxRegimeEnum),
    );
    if (firstValid) {
      this.taxRegime.set(firstValid);
    }
  }

  setBillingCycle(cycle: BillingCycleEnum): void {
    this.billingCycle.set(cycle);
  }

  isPlanRecommended(plan: SubscriptionPlan): boolean {
    const org = this.selectedOrgType();
    if (org === 'NGO_INSTITUTION') {
      return plan.code === 'PACK_PME_RSI' || plan.code === 'PACK_BUSINESS_RNI';
    }
    return plan.target_org_type === org;
  }

  getPlanPrice(plan: SubscriptionPlan, cycle: BillingCycleEnum): number {
    switch (cycle) {
      case 'MENSUEL':
        return this.parseAmount(plan.price_monthly_xof);
      case 'TRIMESTRIEL':
        return this.parseAmount(plan.price_quarterly_xof);
      case 'ANNUEL':
        return this.parseAmount(plan.price_annual_xof);
    }
  }

  getExtraCompanyPrice(plan: SubscriptionPlan): number {
    return this.parseAmount(plan.extra_company_monthly_xof);
  }

  getIncludedModulesCount(plan: SubscriptionPlan): number {
    const map = this.getFeaturesMap(plan);
    return Object.values(map).filter(Boolean).length;
  }

  isFeatureIncluded(key: string): boolean {
    const map = this.getFeaturesMap(this.selectedPlan());
    return Boolean(map[key]);
  }

  isAddonSelected(key: string): boolean {
    return this.selectedAddons().has(key);
  }

  toggleAddon(key: string): void {
    if (this.isFeatureIncluded(key)) return;
    const next = new Set(this.selectedAddons());
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    this.selectedAddons.set(next);
  }

  updateExtraCompanies(val: number | string): void {
    const parsed = Math.max(0, Math.min(500, Math.floor(Number(val) || 0)));
    this.extraCompanies.set(parsed);
  }

  updateExtraOcrBlocks(val: number | string): void {
    const parsed = Math.max(0, Math.min(200, Math.floor(Number(val) || 0)));
    this.extraOcrBlocks.set(parsed);
  }

  selectCountry(code: 'CI' | 'BF' | 'SN' | 'BJ'): void {
    this.selectedCountryCode.set(code);
  }

  selectPaymentMethod(id: PaymentMethodOption['id']): void {
    this.paymentMethod.set(id);
  }

  submitSubscription(event: Event): void {
    event.preventDefault();
    this.submitError.set(null);

    const orgName = this.organizationName().trim();
    const adminName = this.adminFullName().trim();
    const email = this.adminEmail().trim();

    if (!orgName) {
      this.submitError.set("Veuillez renseigner le nom de l'Organisation / Groupe / CGA / Cabinet.");
      return;
    }
    if (!adminName) {
      this.submitError.set("Veuillez renseigner les nom et prénoms de l'Administrateur.");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.submitError.set('Veuillez saisir une adresse email professionnelle valide.');
      return;
    }

    const plan = this.selectedPlan();
    const resolvedCompanyName = this.companyName().trim() || orgName;
    const addonFeaturesObj: Record<string, boolean> = {};
    for (const key of this.activeAddonKeys()) {
      addonFeaturesObj[key] = true;
    }

    const payload: Record<string, unknown> = {
      org_type: this.selectedOrgType(),
      organization_name: orgName,
      company_name: resolvedCompanyName,
      plan_code: plan.code,
      billing_cycle: this.billingCycle(),
      payment_method: this.paymentMethod(),
      country_code: this.selectedCountryCode(),
      tax_regime: this.taxRegime(),
      tax_number: this.taxNumber().trim() || undefined,
      registration_number: this.registrationNumber().trim() || undefined,
      activity_sector: this.fiscalSector(),
      admin_full_name: adminName,
      admin_email: email,
      billing_email: email,
      billing_phone: this.phone().trim() || undefined,
      is_cga_member: this.isCgaMember(),
      is_startup_labeled: this.isStartupLabeled(),
      extra_companies_purchased: this.extraCompanies(),
      extra_ocr_quota_purchased: this.extraOcrBlocks() * 100,
      addon_features: addonFeaturesObj,
    };

    this.submitting.set(true);
    this.tenantsApi.organizationsOnboardCreate(payload).subscribe({
      next: (res) => {
        this.submitting.set(false);
        const pmLabel =
          this.paymentMethods.find((p) => p.id === this.paymentMethod())?.label ??
          this.paymentMethod();
        this.onboardingSuccess.set({
          organizationName: orgName,
          companyName: resolvedCompanyName,
          planName: plan.name,
          billingCycleLabel: this.periodBadge(),
          netTtc: this.netTtc(),
          paymentMethodLabel: pmLabel,
          adminEmail: email,
          countryName: this.selectedCountry().name,
          taxRegime: this.taxRegime(),
          rawResponse: res,
        });
        this.toast.success(
          `Abonnement ${plan.name} activé et dossier « ${resolvedCompanyName} » provisionné avec succès.`,
        );
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        const message =
          err && typeof err === 'object' && 'message' in err && typeof err.message === 'string'
            ? err.message
            : "Impossible de finaliser l'activation sur le serveur pour le moment. Vérifiez vos informations et réessayez.";
        this.submitError.set(message);
        this.toast.error(message);
      },
    });
  }

  resetAfterSuccess(): void {
    this.onboardingSuccess.set(null);
    this.submitError.set(null);
  }

  private getFeaturesMap(plan: SubscriptionPlan): Record<string, boolean> {
    if (!plan.features || typeof plan.features !== 'object') {
      return {};
    }
    const result: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(plan.features as Record<string, unknown>)) {
      result[k] = Boolean(v);
    }
    return result;
  }

  private parseAmount(val: string | number | undefined | null): number {
    if (val == null) return 0;
    const n = typeof val === 'number' ? val : Number.parseFloat(val);
    return Number.isFinite(n) ? Math.round(n) : 0;
  }
}
