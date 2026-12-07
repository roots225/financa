import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  AccountClass,
  ApiError,
  LedgerApiService,
  Lettering,
  SyscohadaAccount,
  SyscohadaApiService,
  ThirdPartiesApiService,
  ThirdParty,
  VatDeclaration,
} from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';

type ReferentielTab = 'third-parties' | 'syscohada' | 'vat-lettering';

@Component({
  selector: 'app-tiers-plan-comptable',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div class="flex items-center gap-2">
            <span
              class="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-primary uppercase tracking-wider"
            >
              Référentiel OHADA & Auxiliaire
            </span>
            <span class="text-xs font-mono text-secondary">{{ fin.entity.name }}</span>
          </div>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-on-surface">Tiers Auxiliaires</h1>
          <p class="text-sm text-secondary">
            Numérotation séquentielle automatique des tiers, explorateur des 9 classes SYSCOHADA
            Révisé, lettrage 1-to-1 et liquidation mensuelle de TVA.
          </p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          (click)="activeTab.set('third-parties')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'third-parties'"
          [class.text-white]="activeTab() === 'third-parties'"
          [class.bg-white]="activeTab() !== 'third-parties'"
          [class.text-slate-700]="activeTab() !== 'third-parties'"
        >
          <lucide-icon name="user-check" size="15" />
          <span>1. Tiers Clients & Fournisseurs ({{ thirdParties().length }})</span>
        </button>

        <button
          type="button"
          (click)="activeTab.set('syscohada')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'syscohada'"
          [class.text-white]="activeTab() === 'syscohada'"
          [class.bg-white]="activeTab() !== 'syscohada'"
          [class.text-slate-700]="activeTab() !== 'syscohada'"
        >
          <lucide-icon name="book-open" size="15" />
          <span>2. Plan Comptable SYSCOHADA Révisé ({{ accountsTotal() }} comptes)</span>
        </button>

        <button
          type="button"
          (click)="activeTab.set('vat-lettering')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'vat-lettering'"
          [class.text-white]="activeTab() === 'vat-lettering'"
          [class.bg-white]="activeTab() !== 'vat-lettering'"
          [class.text-slate-700]="activeTab() !== 'vat-lettering'"
        >
          <lucide-icon name="percent" size="15" />
          <span>3. Lettrage Auxiliaire & Liquidation TVA ({{ vatDeclarations().length }})</span>
        </button>
      </div>

      <!-- TAB 1: THIRD PARTIES -->
      @if (activeTab() === 'third-parties') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Create Third Party Form -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-bold text-slate-900">Nouveau Tiers Auxiliaire</h2>
              @if (nextAuxCode()) {
                <span
                  class="rounded-lg bg-teal-50 px-2.5 py-1 font-mono text-xs font-bold text-primary"
                >
                  Prochain : {{ nextAuxCode() }}
                </span>
              }
            </div>
            <p class="mt-0.5 text-xs text-secondary">
              Génération automatique 4111xxxx (Client) / 4011xxxx (Fournisseur)
            </p>

            <form class="mt-4 space-y-3" (submit)="createThirdParty($event)">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1"
                  >Catégorie de tiers</label
                >
                <app-select
                  [options]="partyTypeOptions"
                  [(ngModel)]="newParty.party_type"
                  (ngModelChange)="fetchNextCode()"
                  name="ptype"
                  size="sm"
                  searchPlaceholder="Client ou Fournisseur..."
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700"
                  >Raison sociale / Nom complet</label
                >
                <input
                  type="text"
                  [(ngModel)]="newParty.name"
                  name="name"
                  required
                  placeholder="Ex: SODECI Distribution Abidjan"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700"
                  >NCC / RCCM / Identifiant Fiscal</label
                >
                <input
                  type="text"
                  [(ngModel)]="newParty.tax_identifier"
                  name="taxId"
                  placeholder="Ex: CI-ABJ-2024-B-9912"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    [(ngModel)]="newParty.email"
                    name="email"
                    placeholder="contact@tiers.ci"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Téléphone</label>
                  <input
                    type="text"
                    [(ngModel)]="newParty.phone"
                    name="phone"
                    placeholder="+225 27 21 00 00"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                class="w-full rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
              >
                Créer le tiers & compte auxiliaire
              </button>
            </form>
          </div>

          <!-- Third Parties List -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="partyFilterType = ''; loadThirdParties()"
                  class="rounded-lg px-3 py-1 text-xs font-bold cursor-pointer"
                  [class.bg-navy]="partyFilterType === ''"
                  [class.text-white]="partyFilterType === ''"
                  [class.bg-slate-100]="partyFilterType !== ''"
                >
                  Tous
                </button>
                <button
                  type="button"
                  (click)="partyFilterType = 'CLIENT'; loadThirdParties()"
                  class="rounded-lg px-3 py-1 text-xs font-bold cursor-pointer"
                  [class.bg-navy]="partyFilterType === 'CLIENT'"
                  [class.text-white]="partyFilterType === 'CLIENT'"
                  [class.bg-slate-100]="partyFilterType !== 'CLIENT'"
                >
                  Clients (4111)
                </button>
                <button
                  type="button"
                  (click)="partyFilterType = 'FOURNISSEUR'; loadThirdParties()"
                  class="rounded-lg px-3 py-1 text-xs font-bold cursor-pointer"
                  [class.bg-navy]="partyFilterType === 'FOURNISSEUR'"
                  [class.text-white]="partyFilterType === 'FOURNISSEUR'"
                  [class.bg-slate-100]="partyFilterType !== 'FOURNISSEUR'"
                >
                  Fournisseurs (4011)
                </button>
              </div>

              <input
                type="search"
                [(ngModel)]="partySearch"
                (ngModelChange)="loadThirdParties()"
                placeholder="Rechercher nom, code 4111/4011..."
                class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              />
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead
                  class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary"
                >
                  <tr>
                    <th class="pb-2 pr-3">Compte Auxiliaire</th>
                    <th class="pb-2 pr-3">Raison Sociale</th>
                    <th class="pb-2 pr-3">Type</th>
                    <th class="pb-2 pr-3">NCC / RCCM</th>
                    <th class="pb-2 pr-3">Contact</th>
                    <th class="pb-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (tp of thirdParties(); track tp.id) {
                    <tr class="hover:bg-slate-50/80">
                      <td class="py-3 pr-3 font-mono font-bold text-primary">
                        {{ tp.code }}
                      </td>
                      <td class="py-3 pr-3 font-bold text-slate-900">{{ tp.name }}</td>
                      <td class="py-3 pr-3">
                        <span
                          class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                          [class.bg-blue-100]="tp.party_type === 'CLIENT'"
                          [class.text-blue-800]="tp.party_type === 'CLIENT'"
                          [class.bg-amber-100]="tp.party_type === 'FOURNISSEUR'"
                          [class.text-amber-800]="tp.party_type === 'FOURNISSEUR'"
                        >
                          {{ tp.party_type_label || tp.party_type }}
                        </span>
                      </td>
                      <td class="py-3 pr-3 font-mono text-secondary">
                        {{ tp.tax_identifier || '—' }}
                      </td>
                      <td class="py-3 pr-3 text-secondary">{{ tp.email || tp.phone || '—' }}</td>
                      <td class="py-3 text-right">
                        <button
                          type="button"
                          (click)="deleteThirdParty(tp)"
                          class="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="py-8 text-center text-xs text-secondary">
                        Aucun tiers trouvé.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: SYSCOHADA CHART OF ACCOUNTS -->
      @if (activeTab() === 'syscohada') {
        <div class="space-y-4">
          <!-- 9 Classes pills -->
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              (click)="selectedClass.set(null); loadSyscohadaAccounts()"
              class="rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer"
              [class.bg-navy]="selectedClass() === null"
              [class.text-white]="selectedClass() === null"
              [class.bg-white]="selectedClass() !== null"
              [class.border]="selectedClass() !== null"
              [class.border-slate-200]="selectedClass() !== null"
            >
              Toutes les classes (1 à 9)
            </button>
            @for (cls of syscohadaClasses(); track cls.code) {
              <button
                type="button"
                (click)="selectedClass.set(cls.code); loadSyscohadaAccounts()"
                class="rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer"
                [class.bg-primary]="selectedClass() === cls.code"
                [class.text-white]="selectedClass() === cls.code"
                [class.bg-white]="selectedClass() !== cls.code"
                [class.border]="selectedClass() !== cls.code"
                [class.border-slate-200]="selectedClass() !== cls.code"
              >
                Classe {{ cls.code }} · {{ cls.name }}
              </button>
            }
          </div>

          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 class="text-sm font-bold text-slate-900">
                Comptes du Plan Comptable SYSCOHADA Révisé ({{ accountsTotal() }} comptes)
              </h2>
              <input
                type="search"
                [(ngModel)]="accountSearch"
                (ngModelChange)="loadSyscohadaAccounts()"
                placeholder="Ex: 521, 411, 701, marchandises..."
                class="w-72 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              />
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead
                  class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary"
                >
                  <tr>
                    <th class="pb-2 pr-3">Numéro</th>
                    <th class="pb-2 pr-3">Intitulé officiel SYSCOHADA</th>
                    <th class="pb-2 pr-3">Classe</th>
                    <th class="pb-2 pr-3">Catégorie / Sens</th>
                    <th class="pb-2 text-right">Lettrable</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (acc of syscohadaAccounts(); track acc.id) {
                    <tr class="hover:bg-slate-50/80">
                      <td class="py-2.5 pr-3 font-mono font-bold text-primary">{{ acc.code }}</td>
                      <td class="py-2.5 pr-3 font-medium text-slate-900">{{ acc.name }}</td>
                      <td class="py-2.5 pr-3 text-secondary">
                        Classe {{ acc.account_class }} — {{ acc.class_name }}
                      </td>
                      <td class="py-2.5 pr-3">
                        <span
                          class="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold"
                        >
                          {{ acc.category }} · Niveau {{ acc.level }}
                        </span>
                      </td>
                      <td class="py-2.5 text-right">
                        @if (acc.is_reconcilable) {
                          <span
                            class="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-primary"
                          >
                            Lettrable
                          </span>
                        } @else {
                          <span class="text-slate-400">—</span>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 3: LETTERING & VAT DECLARATIONS -->
      @if (activeTab() === 'vat-lettering') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <!-- Auto-Lettering Card -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Lettrage Auxiliaire (4111 / 4011)</h2>
                <p class="text-xs text-secondary">
                  Rapprochement Débit/Crédit des factures et règlements
                </p>
              </div>
              <button
                type="button"
                (click)="runAutoLettering()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
              >
                <lucide-icon name="wand-2" size="14" />
                <span>Lettrage Auto 1-to-1</span>
              </button>
            </div>

            <div class="overflow-x-auto mt-4">
              <table class="w-full text-left text-xs">
                <thead
                  class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary"
                >
                  <tr>
                    <th class="pb-2 pr-3">Code Lettrage</th>
                    <th class="pb-2 pr-3">Tiers</th>
                    <th class="pb-2 pr-3">Lignes</th>
                    <th class="pb-2 text-right">Date</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (lt of letterings(); track lt.id) {
                    <tr>
                      <td class="py-2.5 pr-3 font-mono font-bold text-primary">
                        {{ lt.letter_code }}
                      </td>
                      <td class="py-2.5 pr-3 font-medium">
                        {{ lt.third_party_name || 'Tiers auxiliaire' }}
                      </td>
                      <td class="py-2.5 pr-3">{{ lt.lines_count }} écritures</td>
                      <td class="py-2.5 text-right text-secondary">
                        {{ lt.reconciled_at.slice(0, 10) }}
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="py-6 text-center text-xs text-secondary">
                        Aucun groupe de lettrage enregistré. Lancez le lettrage automatique 1-to-1.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Monthly VAT Declaration & Liquidation -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">
              Liquidation Mensuelle de TVA OHADA (18% / 9%)
            </h2>
            <p class="text-xs text-secondary">
              Calcul TVA collectée (443) - TVA déductible (445) = TVA à décaisser (4441)
            </p>

            <div class="mt-4 flex flex-wrap items-end gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700">Mois</label>
                <input
                  type="number"
                  [(ngModel)]="vatMonth"
                  min="1"
                  max="12"
                  class="mt-1 w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700">Année</label>
                <input
                  type="number"
                  [(ngModel)]="vatYear"
                  min="2024"
                  max="2027"
                  class="mt-1 w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                />
              </div>
              <button
                type="button"
                (click)="calculateVat()"
                class="rounded-xl bg-navy px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-raised cursor-pointer"
              >
                Calculer TVA
              </button>
              <button
                type="button"
                (click)="postVatLiquidation()"
                class="rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-primary/90 cursor-pointer"
              >
                Comptabiliser Liquidation (OD)
              </button>
            </div>

            <div class="overflow-x-auto mt-4">
              <table class="w-full text-left text-xs">
                <thead
                  class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary"
                >
                  <tr>
                    <th class="pb-2 pr-3">Période</th>
                    <th class="pb-2 pr-3 text-right">TVA Collectée</th>
                    <th class="pb-2 pr-3 text-right">TVA Déductible</th>
                    <th class="pb-2 pr-3 text-right">Net à Payer</th>
                    <th class="pb-2 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (v of vatDeclarations(); track v.id) {
                    <tr>
                      <td class="py-2.5 pr-3 font-mono font-bold">
                        {{ v.period_month }}/{{ v.period_year }}
                      </td>
                      <td class="py-2.5 pr-3 text-right font-mono">
                        {{ v.total_collected_goods || '0.00' }}
                      </td>
                      <td class="py-2.5 pr-3 text-right font-mono">
                        {{ v.total_deductible_goods || '0.00' }}
                      </td>
                      <td class="py-2.5 pr-3 text-right font-mono font-bold text-primary">
                        {{ v.net_vat_due || '0.00' }} FCFA
                      </td>
                      <td class="py-2.5 text-right">
                        <span
                          class="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-primary"
                        >
                          {{ v.status_label || v.status }}
                        </span>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="py-6 text-center text-xs text-secondary">
                        Aucune déclaration de TVA pour cette période. Cliquez sur « Calculer TVA ».
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class TiersPlanComptablePage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly thirdPartiesApi = inject(ThirdPartiesApiService);
  private readonly syscohadaApi = inject(SyscohadaApiService);
  private readonly ledgerApi = inject(LedgerApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly activeTab = signal<ReferentielTab>('third-parties');

  readonly thirdParties = signal<readonly ThirdParty[]>([]);
  readonly nextAuxCode = signal<string | null>(null);
  readonly syscohadaClasses = signal<readonly AccountClass[]>([]);
  readonly syscohadaAccounts = signal<readonly SyscohadaAccount[]>([]);
  readonly accountsTotal = signal(0);
  readonly selectedClass = signal<number | null>(null);
  readonly letterings = signal<readonly Lettering[]>([]);
  readonly vatDeclarations = signal<readonly VatDeclaration[]>([]);

  partyFilterType = '';
  partySearch = '';
  accountSearch = '';
  vatMonth = 10;
  vatYear = 2026;

  readonly partyTypeOptions: readonly SelectOption<'CLIENT' | 'FOURNISSEUR'>[] = [
    { value: 'CLIENT', label: 'Client', badge: '4111' },
    { value: 'FOURNISSEUR', label: 'Fournisseur', badge: '4011' },
  ];

  newParty = {
    party_type: 'CLIENT' as 'CLIENT' | 'FOURNISSEUR',
    name: '',
    tax_identifier: '',
    email: '',
    phone: '',
  };

  private readonly route = inject(ActivatedRoute);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const tab = params.get('tab') as ReferentielTab | null;
      if (tab && (['third-parties', 'syscohada', 'vat-lettering'] as const).includes(tab)) {
        this.activeTab.set(tab);
      }
    });

    effect(() => {
      const c = this.fin.activeCompany();
      if (c && this.isBrowser) {
        this.loadThirdParties();
        this.fetchNextCode();
        this.loadVatAndLetterings();
      }
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.loadThirdParties();
    this.fetchNextCode();
    this.syscohadaApi.classesList().subscribe({
      next: (classes) => this.syscohadaClasses.set(classes),
    });
    this.loadSyscohadaAccounts();
    this.loadVatAndLetterings();
  }

  loadThirdParties(): void {
    const cid = this.fin.activeCompany()?.id;
    this.thirdPartiesApi
      .list({
        company: cid,
        party_type: this.partyFilterType || undefined,
        search: this.partySearch || undefined,
      })
      .subscribe({
        next: (res) => this.thirdParties.set(res.results),
      });
  }

  fetchNextCode(): void {
    const cid = this.fin.activeCompany()?.id;
    if (!cid) return;
    this.thirdPartiesApi
      .nextCodeRetrieve({ company_id: cid, party_type: this.newParty.party_type })
      .subscribe({
        next: (res) => {
          const code = (res as unknown as Record<string, unknown>)['next_code'];
          if (typeof code === 'string') {
            this.nextAuxCode.set(code);
          }
        },
      });
  }

  createThirdParty(event: Event): void {
    event.preventDefault();
    const cid = this.fin.activeCompany()?.id;
    if (!cid || !this.newParty.name.trim()) return;

    this.thirdPartiesApi
      .create({
        company: cid,
        party_type: this.newParty.party_type,
        code:
          this.nextAuxCode() || (this.newParty.party_type === 'CLIENT' ? '41110099' : '40110099'),
        name: this.newParty.name.trim(),
        tax_identifier: this.newParty.tax_identifier.trim() || undefined,
        email: this.newParty.email.trim() || undefined,
        phone: this.newParty.phone.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.newParty.name = '';
          this.newParty.tax_identifier = '';
          this.loadThirdParties();
          this.fetchNextCode();
          this.toast.show(
            `Tiers « ${created.name} » créé avec le compte auxiliaire ${created.code}.`,
            'success',
            'user-check',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
  }

  deleteThirdParty(tp: ThirdParty): void {
    this.thirdPartiesApi.destroy(tp.id).subscribe({
      next: () => {
        this.loadThirdParties();
        this.fetchNextCode();
        this.toast.show(`Tiers « ${tp.name} » supprimé.`, 'info', 'trash-2');
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  loadSyscohadaAccounts(): void {
    this.syscohadaApi
      .accountsList({
        account_class: this.selectedClass() ?? undefined,
        search: this.accountSearch || undefined,
      })
      .subscribe({
        next: (res) => {
          this.syscohadaAccounts.set(res.results);
          this.accountsTotal.set(res.count);
        },
      });
  }

  loadVatAndLetterings(): void {
    const cid = this.fin.activeCompany()?.id;
    this.ledgerApi.letteringsList({ company: cid }).subscribe({
      next: (res) => this.letterings.set(res.results),
    });
    this.ledgerApi.vatDeclarationsList({ company: cid }).subscribe({
      next: (res) => this.vatDeclarations.set(res.results),
    });
  }

  runAutoLettering(): void {
    const tp = this.thirdParties()[0];
    const cid = this.fin.activeCompany()?.id;
    if (!tp || !cid) {
      this.toast.show('Aucun tiers disponible pour le lettrage automatique.', 'info');
      return;
    }
    this.ledgerApi
      .letteringsAutoReconcileCreate({
        company: cid,
        third_party: tp.id,
        letter_code: 'AA',
        matched_amount: '0.00',
      })
      .subscribe({
        next: () => {
          this.loadVatAndLetterings();
          this.toast.show(
            `Lettrage automatique 1-to-1 exécuté pour ${tp.name}.`,
            'success',
            'wand-2',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'info', 'info'),
      });
  }

  calculateVat(): void {
    const cid = this.fin.activeCompany()?.id;
    const fyId = this.fin.activeFiscalYear()?.id;
    if (!cid || !fyId) return;

    this.ledgerApi
      .vatDeclarationsCalculateCreate({
        company: cid,
        fiscal_year: fyId,
        period_month: this.vatMonth,
        period_year: this.vatYear,
      })
      .subscribe({
        next: (decl) => {
          this.loadVatAndLetterings();
          this.toast.show(
            `Prévisionnel TVA ${decl.period_month}/${decl.period_year} calculé : ${decl.net_vat_due || '0'} FCFA à payer.`,
            'success',
            'calculator',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
  }

  postVatLiquidation(): void {
    const cid = this.fin.activeCompany()?.id;
    const fyId = this.fin.activeFiscalYear()?.id;
    if (!cid || !fyId) return;

    this.ledgerApi
      .vatDeclarationsPostLiquidationCreate({
        company: cid,
        fiscal_year: fyId,
        period_month: this.vatMonth,
        period_year: this.vatYear,
      })
      .subscribe({
        next: () => {
          this.loadVatAndLetterings();
          this.fin.refreshCurrentCompany();
          this.toast.show(
            `Écriture de liquidation TVA ${this.vatMonth}/${this.vatYear} comptabilisée au journal OD !`,
            'success',
            'check-circle',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
  }
}
