import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ApiError,
  LedgerApiService,
  Lettering,
  ThirdPartiesApiService,
  ThirdParty,
  VatDeclaration,
} from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';

@Component({
  selector: 'app-lettrage',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent],
  templateUrl: './lettrage.html',
})
export class LettragePage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly ledgerApi = inject(LedgerApiService);
  private readonly thirdPartiesApi = inject(ThirdPartiesApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly thirdParties = signal<readonly ThirdParty[]>([]);
  readonly selectedThirdPartyId = signal<string | null>(null);
  readonly letterings = signal<readonly Lettering[]>([]);
  readonly vatDeclarations = signal<readonly VatDeclaration[]>([]);

  vatMonth = 10;
  vatYear = 2026;

  readonly thirdPartyOptions = computed<readonly SelectOption<string>[]>(() =>
    this.thirdParties().map((tp) => ({
      value: tp.id,
      label: tp.name,
      badge: tp.code,
      description: tp.party_type_label || tp.party_type,
      keywords: `${tp.code} ${tp.name} ${tp.party_type}`,
    })),
  );

  constructor() {
    effect(() => {
      const c = this.fin.activeCompany();
      if (c && this.isBrowser) {
        this.loadData();
      }
    });
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.loadData();
  }

  loadData(): void {
    const cid = this.fin.activeCompany()?.id;
    this.thirdPartiesApi.list({ company: cid }).subscribe({
      next: (res) => {
        this.thirdParties.set(res.results);
        if (!this.selectedThirdPartyId() && res.results.length > 0) {
          this.selectedThirdPartyId.set(res.results[0].id);
        }
      },
    });
    this.loadVatAndLetterings();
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
    const selectedId = this.selectedThirdPartyId();
    const tp =
      this.thirdParties().find((t) => t.id === selectedId) ?? this.thirdParties()[0];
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
