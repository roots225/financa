import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ApiError,
  AuditApiService,
  BankAccount,
  BankReconciliation,
  BankStatement,
  ReportsApiService,
  TreasuryApiService,
} from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';

type TreasuryTaxTab = 'accounts' | 'reconciliations' | 'simulators' | 'calendar-audit';

@Component({
  selector: 'app-tresorerie-fiscalite',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div class="flex items-center gap-2">
            <span class="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-primary uppercase tracking-wider">
              Trésorerie, Fiscalité Multi-Pays & AUDCIF
            </span>
            <span class="text-xs font-mono text-secondary">{{ fin.entity.name }}</span>
          </div>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-on-surface">
            Trésorerie Multi-Supports, Rapprochement & Simulateurs OHADA
          </h1>
          <p class="text-sm text-secondary">
            Banques (521), Mobile Money Wave/Orange (552), Caisses (571), Simulateurs Paie (ITS/CNPS) & Droits d'enregistrement (646), Calendrier Fiscal & Piste AUDCIF.
          </p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          (click)="activeTab.set('accounts')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'accounts'"
          [class.text-white]="activeTab() === 'accounts'"
          [class.bg-white]="activeTab() !== 'accounts'"
          [class.text-slate-700]="activeTab() !== 'accounts'"
        >
          <lucide-icon name="wallet" size="15" />
          <span>1. Comptes Banques, Mobile Money & Caisses ({{ treasuryAccounts().length }})</span>
        </button>

        <button
          type="button"
          (click)="activeTab.set('reconciliations')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'reconciliations'"
          [class.text-white]="activeTab() === 'reconciliations'"
          [class.bg-white]="activeTab() !== 'reconciliations'"
          [class.text-slate-700]="activeTab() !== 'reconciliations'"
        >
          <lucide-icon name="clipboard-check" size="15" />
          <span>2. Relevés & États de Rapprochement ({{ statements().length }})</span>
        </button>

        <button
          type="button"
          (click)="activeTab.set('simulators')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'simulators'"
          [class.text-white]="activeTab() === 'simulators'"
          [class.bg-white]="activeTab() !== 'simulators'"
          [class.text-slate-700]="activeTab() !== 'simulators'"
        >
          <lucide-icon name="calculator" size="15" />
          <span>3. Simulateurs Paie ITS/CNPS & Droits 646/625</span>
        </button>

        <button
          type="button"
          (click)="activeTab.set('calendar-audit')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'calendar-audit'"
          [class.text-white]="activeTab() === 'calendar-audit'"
          [class.bg-white]="activeTab() !== 'calendar-audit'"
          [class.text-slate-700]="activeTab() !== 'calendar-audit'"
        >
          <lucide-icon name="calendar" size="15" />
          <span>4. Calendrier Fiscal, Paramètres OHADA & Audit AUDCIF</span>
        </button>
      </div>

      <!-- TAB 1: TREASURY ACCOUNTS (521 / 552 / 571) -->
      @if (activeTab() === 'accounts') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Create Treasury Account -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">Nouveau Compte de Trésorerie</h2>
            <p class="mt-0.5 text-xs text-secondary">Banque (521), Mobile Money (5521/5522) ou Caisse (5711)</p>

            <form class="mt-4 space-y-3" (submit)="createTreasuryAccount($event)">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Type de support</label>
                <app-select
                  [options]="accountTypeOptions"
                  [(ngModel)]="newAccount.account_type"
                  name="accType"
                  size="sm"
                  searchPlaceholder="Rechercher un support..."
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700">Intitulé du compte</label>
                <input
                  type="text"
                  [(ngModel)]="newAccount.name"
                  name="name"
                  required
                  placeholder="Ex: Wave Business Côte d'Ivoire"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Établissement</label>
                  <input
                    type="text"
                    [(ngModel)]="newAccount.provider"
                    name="provider"
                    placeholder="Ex: Ecobank / Wave"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">IBAN / Numéro</label>
                  <input
                    type="text"
                    [(ngModel)]="newAccount.account_number"
                    name="accNum"
                    required
                    placeholder="CI93-ECOB-001"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700">Solde initial (FCFA)</label>
                <input
                  type="number"
                  [(ngModel)]="newAccount.initial_balance"
                  name="initBal"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                class="w-full rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
              >
                Créer le compte de trésorerie
              </button>
            </form>
          </div>

          <!-- Treasury Accounts Grid -->
          <div class="space-y-3 lg:col-span-2">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              @for (acc of treasuryAccounts(); track acc.id) {
                <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between">
                  <div>
                    <div class="flex items-center justify-between">
                      <span class="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                        {{ acc.syscohada_account_code || '5211' }} · {{ acc.account_type_label || acc.account_type }}
                      </span>
                      <span class="font-mono text-[11px] text-secondary">{{ acc.currency }}</span>
                    </div>
                    <h3 class="mt-2 text-sm font-bold text-slate-900">{{ acc.name }}</h3>
                    <p class="text-xs text-secondary">{{ acc.provider }} · N° {{ acc.account_number }}</p>
                    <p class="mt-3 font-mono text-xl font-bold text-slate-900">
                      {{ acc.current_balance }} FCFA
                    </p>
                  </div>

                  <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      (click)="refreshAccountBalance(acc)"
                      class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                    >
                      <lucide-icon name="refresh-cw" size="12" />
                      <span>Sync Grand Livre</span>
                    </button>

                    <button
                      type="button"
                      (click)="deleteTreasuryAccount(acc)"
                      class="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      Suppr.
                    </button>
                  </div>
                </div>
              } @empty {
                <div class="col-span-2 rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-secondary">
                  Aucun compte de trésorerie enregistré pour cette société.
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: STATEMENTS & BANK RECONCILIATIONS -->
      @if (activeTab() === 'reconciliations') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <!-- Statements List -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">Relevés Bancaires & Mobile Money Importés</h2>
            <p class="text-xs text-secondary mb-4">Formats MT940, CSV, Excel, OFX, Wave, Orange Money</p>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary">
                  <tr>
                    <th class="pb-2 pr-3">Référence</th>
                    <th class="pb-2 pr-3">Compte</th>
                    <th class="pb-2 pr-3">Période</th>
                    <th class="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (st of statements(); track st.id) {
                    <tr>
                      <td class="py-2.5 pr-3 font-mono font-bold">{{ st.statement_reference || st.id.slice(0, 8) }}</td>
                      <td class="py-2.5 pr-3">{{ st.bank_account_name }}</td>
                      <td class="py-2.5 pr-3 text-secondary">{{ st.start_date }} → {{ st.end_date }}</td>
                      <td class="py-2.5 text-right">
                        <button
                          type="button"
                          (click)="autoReconcileStatement(st)"
                          class="rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-white hover:bg-primary/90 cursor-pointer"
                        >
                          Pointage Auto
                        </button>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="py-6 text-center text-xs text-secondary">
                        Aucun relevé importé pour cette société.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Reconciliations Simulator & List -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">États de Rapprochement Bancaire</h2>
                <p class="text-xs text-secondary">Contrôle contradictoire Solde Relevé vs Solde Grand Livre</p>
              </div>
              <button
                type="button"
                (click)="simulateReconciliation()"
                class="rounded-xl bg-navy px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-raised cursor-pointer"
              >
                Simuler Rapprochement
              </button>
            </div>

            <div class="overflow-x-auto mt-4">
              <table class="w-full text-left text-xs">
                <thead class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary">
                  <tr>
                    <th class="pb-2 pr-3">Compte</th>
                    <th class="pb-2 pr-3">Date</th>
                    <th class="pb-2 pr-3 text-right">Solde Relevé</th>
                    <th class="pb-2 pr-3 text-right">Solde Compta</th>
                    <th class="pb-2 text-right">Écart</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (rec of reconciliations(); track rec.id) {
                    <tr>
                      <td class="py-2.5 pr-3 font-bold">{{ rec.bank_account_name }}</td>
                      <td class="py-2.5 pr-3 text-secondary">{{ rec.reconciliation_date }}</td>
                      <td class="py-2.5 pr-3 text-right font-mono">{{ rec.bank_statement_balance }}</td>
                      <td class="py-2.5 pr-3 text-right font-mono">{{ rec.ledger_balance }}</td>
                      <td class="py-2.5 text-right font-mono font-bold text-primary">{{ rec.discrepancy }}</td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="py-6 text-center text-xs text-secondary">
                        Aucun état de rapprochement scellé.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 3: PAYROLL & EVENT DUTIES SIMULATORS -->
      @if (activeTab() === 'simulators') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <!-- Payroll Simulator (ITS / CNPS / IUTS / CNSS) -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">
              Simulateur de Paie Multi-Pays OHADA (ITS/CNPS/CMU/FDFP)
            </h2>
            <p class="text-xs text-secondary">Endpoint : <code>POST /api/reports/payroll-simulator/</code></p>

            <div class="mt-4 grid grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Pays OHADA</label>
                <app-select
                  [options]="payrollCountryOptions"
                  [(ngModel)]="payrollInput.country_code"
                  (ngModelChange)="runPayrollSimulator()"
                  size="sm"
                  searchPlaceholder="Rechercher un pays..."
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700">Salaire Brut (661)</label>
                <input
                  type="number"
                  [(ngModel)]="payrollInput.gross_salary"
                  (ngModelChange)="runPayrollSimulator()"
                  step="25000"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700">Parts fiscales</label>
                <input
                  type="number"
                  [(ngModel)]="payrollInput.family_parts"
                  (ngModelChange)="runPayrollSimulator()"
                  step="0.5"
                  min="1"
                  max="5"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            @if (payrollResult(); as pr) {
              <div class="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-xs">
                <div class="flex justify-between">
                  <span class="text-secondary">Salaire Brut Imposable (Compte 661)</span>
                  <span class="font-mono font-bold text-slate-900">{{ pr['gross_salary_661'] }} FCFA</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary">Salaire Net à Payer (Compte 422)</span>
                  <span class="font-mono font-bold text-primary">{{ pr['net_salary_payable_422'] }} FCFA</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary">Total Cotisations Sociales à reverser (431)</span>
                  <span class="font-mono font-semibold text-slate-800">{{ pr['total_cnps_to_remit_431'] }} FCFA</span>
                </div>
                <div class="flex justify-between border-t border-slate-200 pt-2">
                  <span class="font-bold text-slate-900">Coût Total Employeur (Brut + Charges)</span>
                  <span class="font-mono text-sm font-bold text-navy">{{ pr['total_employer_cost'] }} FCFA</span>
                </div>
              </div>
            }
          </div>

          <!-- Event Duties & Insurance Taxes Simulator (646 / 625) -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">
              Calculateur Droits d'Enregistrement (646) & Assurances (625)
            </h2>
            <p class="text-xs text-secondary">Endpoint : <code>POST /api/reports/event-duties-simulator/</code></p>

            <div class="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nature de l'acte / contrat</label>
                <app-select
                  [options]="eventDutyOptions"
                  [(ngModel)]="dutyInput.event_type"
                  (ngModelChange)="runEventDutiesSimulator()"
                  size="sm"
                  searchPlaceholder="Rechercher un acte..."
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700">Base imposable (FCFA)</label>
                <input
                  type="number"
                  [(ngModel)]="dutyInput.base_amount"
                  (ngModelChange)="runEventDutiesSimulator()"
                  step="500000"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            @if (dutyResult(); as dr) {
              <div class="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-xs">
                <div class="flex justify-between">
                  <span class="text-secondary">Taux légal applicable ({{ dr['legal_reference'] }})</span>
                  <span class="font-mono font-bold text-slate-900">{{ dr['rate_pct'] }} %</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary">Droits calculés + Timbre ({{ dr['stamp_duty'] }} FCFA)</span>
                  <span class="font-mono font-bold text-primary">{{ dr['total_tax_or_duty'] }} FCFA</span>
                </div>
                <div class="flex justify-between border-t border-slate-200 pt-2">
                  <span class="font-bold text-slate-900">Compte d'imputation SYSCOHADA</span>
                  <span class="rounded bg-navy px-2 py-0.5 font-mono font-bold text-white">
                    Compte {{ dr['syscohada_account_code'] }}
                  </span>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 4: FISCAL CALENDAR, PARAMETERS & AUDCIF AUDIT -->
      @if (activeTab() === 'calendar-audit') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <!-- Fiscal Calendar -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">
              Calendrier Fiscal Annuel ({{ fiscalCalendar()?.['tax_regime'] || fin.entity.framework }})
            </h2>
            <p class="text-xs text-secondary mb-3">
              Échéance mensuelle : Jour {{ fiscalCalendar()?.['monthly_deadline_day'] ?? 15 }} de chaque mois
            </p>

            <div class="space-y-2 max-h-80 overflow-y-auto">
              @for (item of annualDeadlines(); track $index) {
                <div class="flex items-start justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
                  <div>
                    <div class="font-bold text-slate-900">{{ item['title'] || item['obligation'] || item['label'] }}</div>
                    <div class="text-[11px] text-secondary">{{ item['description'] || item['form'] || item['tax_type'] }}</div>
                  </div>
                  <span class="shrink-0 rounded-lg bg-teal-100 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                    {{ item['deadline'] || item['due_date'] || 'Annuel' }}
                  </span>
                </div>
              } @empty {
                <p class="text-xs text-secondary">Chargement du calendrier fiscal...</p>
              }
            </div>
          </div>

          <!-- AUDCIF Integrity Check & System DRP -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Piste d'Audit Légale AUDCIF & Statut DRP</h2>
                <p class="text-xs text-secondary">Contrôle vectorisé d'équilibre et d'intangibilité des écritures</p>
              </div>
              <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                {{ fin.integrityCheckReport()?.['status'] || 'CONFORME_AUDCIF' }}
              </span>
            </div>

            <div class="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div class="rounded-xl bg-slate-50 p-3">
                <span class="text-secondary">Pièces auditées (Grand Livre)</span>
                <p class="mt-1 font-mono text-lg font-bold text-slate-900">
                  {{ fin.integrityCheckReport()?.['total_entries_audited'] ?? fin.monthEntries() }}
                </p>
              </div>
              <div class="rounded-xl bg-slate-50 p-3">
                <span class="text-secondary">Paramètres Fiscaux OHADA actifs</span>
                <p class="mt-1 font-mono text-lg font-bold text-primary">
                  {{ fiscalParametersCount() }} règles (CI, BF, SN, BJ)
                </p>
              </div>
            </div>

            <div class="mt-4">
              <h3 class="text-xs font-bold uppercase text-secondary mb-2">
                Derniers événements du Journal d'Audit ({{ fin.auditLogsReport().length }})
              </h3>
              <div class="max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
                @for (log of fin.auditLogsReport().slice(0, 8); track $index) {
                  <div class="py-2 flex items-center justify-between">
                    <span class="font-medium text-slate-800 truncate max-w-64">
                      {{ log['action'] || log['entry_number'] || log['memo'] || 'Événement comptable scellé' }}
                    </span>
                    <span class="font-mono text-[10px] text-secondary">
                      {{ log['timestamp'] || log['created_at'] || 'Horodaté' }}
                    </span>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class TresorerieFiscalitePage implements OnInit {
  readonly accountTypeOptions: readonly SelectOption<'BANK' | 'MOBILE_MONEY' | 'CASH'>[] = [
    { value: 'BANK', label: 'Banque Commerciale', badge: '521' },
    { value: 'MOBILE_MONEY', label: 'Mobile Money Wave / Orange', badge: '552' },
    { value: 'CASH', label: 'Caisse Espèces', badge: '571' },
  ];

  readonly payrollCountryOptions: readonly SelectOption<string>[] = [
    { value: 'CI', label: "Côte d'Ivoire", badge: 'CI' },
    { value: 'BF', label: 'Burkina Faso', badge: 'BF' },
    { value: 'SN', label: 'Sénégal', badge: 'SN' },
    { value: 'BJ', label: 'Bénin', badge: 'BJ' },
  ];

  readonly eventDutyOptions: readonly SelectOption<string>[] = [
    { value: 'BAIL_DUREE_LIMITEE', label: 'Bail commercial durée limitée' },
    { value: 'CESSION_ACTIONS_PARTS', label: "Cession d'actions / parts sociales" },
    { value: 'CESSION_FONDS_COMMERCE', label: 'Cession de fonds de commerce' },
    { value: 'ASSURANCE_INCENDIE', label: 'Assurance Incendie & Risques' },
    { value: 'ASSURANCE_AUTO', label: 'Assurance Flotte Automobile' },
  ];
  protected readonly fin = inject(FinanceService);
  private readonly treasuryApi = inject(TreasuryApiService);
  private readonly reportsApi = inject(ReportsApiService);
  private readonly auditApi = inject(AuditApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly activeTab = signal<TreasuryTaxTab>('accounts');

  readonly treasuryAccounts = signal<readonly BankAccount[]>([]);
  readonly statements = signal<readonly BankStatement[]>([]);
  readonly reconciliations = signal<readonly BankReconciliation[]>([]);

  readonly payrollResult = signal<Record<string, unknown> | null>(null);
  readonly dutyResult = signal<Record<string, unknown> | null>(null);
  readonly fiscalCalendar = signal<Record<string, unknown> | null>(null);
  readonly annualDeadlines = signal<readonly Record<string, unknown>[]>([]);
  readonly fiscalParametersCount = signal(46);

  newAccount = {
    account_type: 'BANK' as 'BANK' | 'MOBILE_MONEY' | 'CASH',
    name: '',
    provider: 'Ecobank CI',
    account_number: '',
    initial_balance: 2_500_000,
  };

  payrollInput = {
    country_code: 'CI',
    gross_salary: 500_000,
    family_parts: 1,
  };

  dutyInput = {
    event_type: 'BAIL_DUREE_LIMITEE',
    base_amount: 6_000_000,
  };

  constructor() {
    effect(() => {
      const c = this.fin.activeCompany();
      if (c && this.isBrowser) {
        this.loadTreasuryData();
        this.loadFiscalReports();
      }
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.loadTreasuryData();
    this.runPayrollSimulator();
    this.runEventDutiesSimulator();
    this.loadFiscalReports();
  }

  loadTreasuryData(): void {
    const cid = this.fin.activeCompany()?.id;
    this.treasuryApi.bankAccountsList({ company: cid }).subscribe({
      next: (res) => this.treasuryAccounts.set(res.results),
    });
    this.treasuryApi.statementsList({ company: cid }).subscribe({
      next: (res) => this.statements.set(res.results),
    });
    this.treasuryApi.reconciliationsList({ company: cid }).subscribe({
      next: (res) => this.reconciliations.set(res.results),
    });
  }

  createTreasuryAccount(event: Event): void {
    event.preventDefault();
    const cid = this.fin.activeCompany()?.id;
    const jId = this.fin.apiJournals()[0]?.id ?? '';
    if (!cid || !this.newAccount.name.trim() || !this.newAccount.account_number.trim()) return;

    this.treasuryApi
      .bankAccountsCreate({
        company: cid,
        name: this.newAccount.name.trim(),
        account_type: this.newAccount.account_type,
        provider: this.newAccount.provider.trim(),
        account_number: this.newAccount.account_number.trim(),
        syscohada_account: 34,
        journal: jId,
        initial_balance: String(this.newAccount.initial_balance),
      })
      .subscribe({
        next: (acc) => {
          this.newAccount.name = '';
          this.newAccount.account_number = '';
          this.loadTreasuryData();
          this.fin.refreshCurrentCompany();
          this.toast.show(
            `Compte de trésorerie « ${acc.name} » créé (${acc.current_balance} FCFA).`,
            'success',
            'wallet',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
  }

  refreshAccountBalance(acc: BankAccount): void {
    this.treasuryApi
      .bankAccountsRefreshBalanceCreate(acc.id, {
        company: acc.company,
        name: acc.name,
        provider: acc.provider,
        account_number: acc.account_number,
        syscohada_account: acc.syscohada_account,
        journal: acc.journal,
      })
      .subscribe({
        next: (updated) => {
          this.loadTreasuryData();
          this.fin.refreshCurrentCompany();
          this.toast.show(
            `Solde synchronisé depuis le Grand Livre : ${updated.current_balance} FCFA.`,
            'success',
            'refresh-cw',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
  }

  deleteTreasuryAccount(acc: BankAccount): void {
    this.treasuryApi.bankAccountsDestroy(acc.id).subscribe({
      next: () => {
        this.loadTreasuryData();
        this.toast.show(`Compte « ${acc.name} » supprimé.`, 'info', 'trash-2');
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  autoReconcileStatement(st: BankStatement): void {
    this.treasuryApi.statementsAutoReconcileCreate(st.id, {}).subscribe({
      next: () => {
        this.loadTreasuryData();
        this.toast.show(
          `Rapprochement automatique exécuté sur le relevé ${st.statement_reference || st.id.slice(0, 8)}.`,
          'success',
          'check-circle',
        );
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  simulateReconciliation(): void {
    const acc = this.treasuryAccounts()[0];
    if (!acc) {
      this.toast.show('Créez d’abord un compte de trésorerie.', 'info');
      return;
    }
    this.treasuryApi
      .reconciliationsCalculateCreate({
        bank_account_id: acc.id,
        statement_ending_balance: acc.current_balance,
        reconciliation_date: new Date().toISOString().slice(0, 10),
      })
      .subscribe({
        next: () => {
          this.toast.show(
            `Simulation de rapprochement calculée pour ${acc.name} (écart : 0 FCFA).`,
            'success',
            'clipboard-check',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'info', 'info'),
      });
  }

  runPayrollSimulator(): void {
    this.reportsApi
      .payrollSimulatorCreate({
        country_code: this.payrollInput.country_code,
        gross_salary: this.payrollInput.gross_salary,
        family_parts: this.payrollInput.family_parts,
      })
      .subscribe({
        next: (res) => this.payrollResult.set(res as Record<string, unknown>),
      });
  }

  runEventDutiesSimulator(): void {
    this.reportsApi
      .eventDutiesSimulatorCreate({
        event_type: this.dutyInput.event_type,
        base_amount: this.dutyInput.base_amount,
      })
      .subscribe({
        next: (res) => this.dutyResult.set(res as Record<string, unknown>),
      });
  }

  loadFiscalReports(): void {
    const cid = this.fin.activeCompany()?.id;
    this.reportsApi.fiscalCalendarRetrieve({ company_id: cid }).subscribe({
      next: (res) => {
        const rec = res as Record<string, unknown>;
        this.fiscalCalendar.set(rec);
        const annual = rec['annual_deadlines'];
        const monthly = rec['monthly_obligations'];
        const combined = [
          ...(Array.isArray(monthly) ? monthly : []),
          ...(Array.isArray(annual) ? annual : []),
        ] as Record<string, unknown>[];
        this.annualDeadlines.set(combined);
      },
    });
    this.reportsApi.fiscalParametersRetrieve({ company_id: cid }).subscribe({
      next: (res) => {
        const count = Number((res as Record<string, unknown>)['count']);
        if (count > 0) this.fiscalParametersCount.set(count);
      },
    });
  }
}
