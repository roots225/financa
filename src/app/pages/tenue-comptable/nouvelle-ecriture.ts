import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  ApiError,
  InvoiceConfirmRequest,
  InvoiceDocument,
  InvoicesApiService,
  PatchedInvoiceDocumentRequest,
  SyscohadaAccount,
  SyscohadaApiService,
  ThirdPartiesApiService,
  ThirdParty,
} from '../../core/api';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { FinanceService } from '../../core/finance.service';
import { FcfaPipe } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';

interface BulkUploadResponse {
  readonly message?: string;
  readonly total_received?: number;
  readonly total_created?: number;
  readonly total_duplicates_skipped?: number;
  readonly duplicates?: readonly unknown[];
  readonly errors?: readonly unknown[];
  readonly invoices?: readonly InvoiceDocument[];
}

type VatRegimeMode = '18' | '9' | '0' | 'CUSTOM';

@Component({
  selector: 'app-nouvelle-ecriture',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideIconComponent, FcfaPipe, SelectComponent],
  templateUrl: './nouvelle-ecriture.html',
})
export class NouvelleEcriturePage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly invoicesApi = inject(InvoicesApiService);
  private readonly syscohadaApi = inject(SyscohadaApiService);
  private readonly thirdPartiesApi = inject(ThirdPartiesApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  // Left panel: Invoices list & filters
  readonly invoices = signal<readonly InvoiceDocument[]>([]);
  readonly loadingInvoices = signal<boolean>(true);
  readonly searchQuery = signal<string>('');
  readonly statusFilter = signal<string>('ALL');
  readonly selectedInvoiceId = signal<string | null>(null);

  // Upload state
  readonly isDragging = signal<boolean>(false);
  readonly isUploading = signal<boolean>(false);
  readonly uploadMessage = signal<string | null>(null);

  // Reference lists for right panel dropdowns
  readonly accounts = signal<readonly SyscohadaAccount[]>([]);
  readonly suppliers = signal<readonly ThirdParty[]>([]);

  // Right panel editable form signals
  readonly formSupplierName = signal<string>('');
  readonly formTaxIdentifier = signal<string>('');
  readonly formInvoiceNumber = signal<string>('');
  readonly formInvoiceDate = signal<string>('');
  readonly formTotalTtc = signal<number>(0);
  readonly formVatMode = signal<VatRegimeMode>('18');
  readonly formVatRate = signal<number>(18);
  readonly formAccountId = signal<number | null>(null);
  readonly formThirdPartyId = signal<string>('');

  // Action states
  readonly savingDraft = signal<boolean>(false);
  readonly confirmingEntry = signal<boolean>(false);
  readonly deletingInvoiceId = signal<string | null>(null);
  readonly showRawText = signal<boolean>(false);

  // Select options
  readonly statusFilterOptions: readonly SelectOption<string>[] = [
    { value: 'ALL', label: 'Tous les statuts' },
    { value: 'BROUILLON', label: 'Brouillon IA (Prêt pour contrôle)', badge: 'IA' },
    { value: 'VERIFIE', label: "Vérifié par l'opérateur", badge: 'VÉR' },
    { value: 'COMPTABILISE', label: 'Comptabilisé & Verrouillé', badge: 'ACH' },
    { value: 'REJETE', label: 'Rejeté' },
  ];

  readonly vatModeOptions: readonly SelectOption<VatRegimeMode>[] = [
    { value: '18', label: 'Normal CI (18%)', badge: '18%' },
    { value: '9', label: 'Réduit (9%)', badge: '9%' },
    { value: '0', label: 'Exonéré (0%)', badge: '0%' },
    { value: 'CUSTOM', label: 'Personnalisé / Custom', badge: 'Custom' },
  ];

  readonly accountSelectOptions = computed<readonly SelectOption<number | null>[]>(() =>
    this.availableAccounts().map((acc) => ({
      value: acc.id,
      label: acc.name,
      badge: acc.code,
      keywords: `${acc.code} ${acc.name}`,
    })),
  );

  readonly supplierSelectOptions = computed<readonly SelectOption<string>[]>(() => [
    {
      value: '',
      label: 'Création automatique / Aucun tiers',
      description: 'Créer ou associer automatiquement le fournisseur lors de la validation',
    },
    ...this.suppliers().map((sup) => ({
      value: sup.id,
      label: sup.name,
      badge: sup.code || sup.default_account_code || '4011',
      keywords: `${sup.code} ${sup.name} ${sup.tax_identifier ?? ''}`,
    })),
  ]);

  // Filtered invoices for left panel
  readonly filteredInvoices = computed(() => {
    const list = this.invoices();
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return list.filter((inv) => {
      if (status !== 'ALL' && inv.status_code !== status) {
        return false;
      }
      if (q) {
        const hay = [
          inv.detected_supplier_name,
          inv.original_filename,
          inv.detected_invoice_number,
          inv.detected_tax_identifier,
          inv.suggested_account_code,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  readonly selectedInvoice = computed<InvoiceDocument | null>(() => {
    const id = this.selectedInvoiceId();
    if (!id) return null;
    return this.invoices().find((i) => i.id === id) ?? null;
  });

  readonly isSelectedLocked = computed<boolean>(() => {
    const inv = this.selectedInvoice();
    return inv?.status_code === 'COMPTABILISE' || Boolean(inv?.posted_entry);
  });

  readonly confidencePercent = computed<number>(() => {
    const score = this.selectedInvoice()?.confidence_score ?? 0;
    return Math.round(score * 100);
  });

  readonly effectiveVatRate = computed<number>(() => {
    const rate = Number(this.formVatRate());
    return Number.isFinite(rate) && rate >= 0 ? rate : 0;
  });

  readonly baseHt = computed<number>(() => {
    const ttc = Math.max(0, Number(this.formTotalTtc()) || 0);
    const rate = this.effectiveVatRate();
    if (ttc === 0) return 0;
    if (rate === 0) return Math.round(ttc);
    return Math.round(ttc / (1 + rate / 100));
  });

  readonly vatAmount = computed<number>(() => {
    const ttc = Math.max(0, Number(this.formTotalTtc()) || 0);
    return Math.max(0, Math.round(ttc - this.baseHt()));
  });

  readonly totalTtcRounded = computed<number>(() => {
    return Math.max(0, Math.round(Number(this.formTotalTtc()) || 0));
  });

  readonly selectedAccount = computed<{ code: string; name: string }>(() => {
    const accId = this.formAccountId();
    const fromList = this.accounts().find((a) => a.id === accId);
    if (fromList) {
      return { code: fromList.code, name: fromList.name };
    }
    const inv = this.selectedInvoice();
    if (inv?.suggested_account_code) {
      return {
        code: inv.suggested_account_code,
        name: inv.suggested_account_name || 'Compte de charge SYSCOHADA',
      };
    }
    return { code: '6011', name: 'Achats de marchandises' };
  });

  readonly selectedSupplier = computed<{ code: string; name: string }>(() => {
    const tpId = this.formThirdPartyId();
    const found = this.suppliers().find((s) => s.id === tpId);
    if (found) {
      return {
        code: found.code || found.default_account_code || '4011',
        name: found.name,
      };
    }
    const inv = this.selectedInvoice();
    return {
      code: inv?.matched_third_party_code || '4011',
      name: this.formSupplierName().trim() || inv?.detected_supplier_name || 'Fournisseur divers',
    };
  });

  readonly availableAccounts = computed<readonly { id: number; code: string; name: string }[]>(
    () => {
      const list = this.accounts().map((a) => ({ id: a.id, code: a.code, name: a.name }));
      const inv = this.selectedInvoice();
      if (inv?.suggested_account && !list.some((a) => a.id === inv.suggested_account)) {
        list.unshift({
          id: inv.suggested_account,
          code: inv.suggested_account_code || String(inv.suggested_account),
          name: inv.suggested_account_name || 'Compte suggéré par l’IA',
        });
      }
      return list;
    },
  );

  readonly untreatedCount = computed<number>(() => {
    return this.invoices().filter(
      (i) => i.status_code === 'BROUILLON' || i.status_code === 'VERIFIE',
    ).length;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInvoices(true);
      this.loadReferenceData();
    } else {
      this.loadingInvoices.set(false);
    }
  }

  loadInvoices(autoSelectFirst = false, preferSelectId?: string): void {
    this.loadingInvoices.set(true);
    this.invoicesApi.list({ ordering: '-created_at' }).subscribe({
      next: (res) => {
        const list = res.results ?? [];
        this.invoices.set(list);
        this.loadingInvoices.set(false);

        if (preferSelectId) {
          const target = list.find((i) => i.id === preferSelectId);
          if (target) {
            this.selectInvoice(target);
            return;
          }
        }

        const currentId = this.selectedInvoiceId();
        if (currentId) {
          const refreshed = list.find((i) => i.id === currentId);
          if (refreshed) {
            this.selectInvoice(refreshed);
            return;
          }
        }

        if (autoSelectFirst && list.length > 0) {
          const firstUntreated =
            list.find((i) => i.status_code === 'BROUILLON' || i.status_code === 'VERIFIE') ??
            list[0];
          this.selectInvoice(firstUntreated);
        }
      },
      error: (err: ApiError) => {
        this.loadingInvoices.set(false);
        this.toast.show(
          err.message || 'Impossible de charger la liste des factures importées.',
          'error',
          'alert-circle',
        );
      },
    });
  }

  private loadReferenceData(): void {
    this.syscohadaApi.accountsList({ ordering: 'code' }).subscribe({
      next: (res) => {
        this.accounts.set(res.results ?? []);
      },
      error: () => {
        // Non-blocking: suggested_account from invoice remains available
      },
    });

    this.thirdPartiesApi.list({ party_type: 'FOURNISSEUR', ordering: 'name' }).subscribe({
      next: (res) => {
        this.suppliers.set(res.results ?? []);
      },
      error: () => {
        // Non-blocking
      },
    });
  }

  selectInvoice(inv: InvoiceDocument): void {
    this.selectedInvoiceId.set(inv.id);
    this.showRawText.set(false);

    this.formSupplierName.set(inv.detected_supplier_name ?? '');
    this.formTaxIdentifier.set(inv.detected_tax_identifier ?? '');
    this.formInvoiceNumber.set(inv.detected_invoice_number ?? '');
    this.formInvoiceDate.set(inv.detected_invoice_date ?? '');
    this.formTotalTtc.set(this.parseAmount(inv.total_amount_ttc));

    const parsedRate = this.parseDecimal(inv.vat_rate, 18);
    this.formVatRate.set(parsedRate);
    if (parsedRate === 18) {
      this.formVatMode.set('18');
    } else if (parsedRate === 9) {
      this.formVatMode.set('9');
    } else if (parsedRate === 0) {
      this.formVatMode.set('0');
    } else {
      this.formVatMode.set('CUSTOM');
    }

    this.formAccountId.set(inv.suggested_account ?? null);
    this.formThirdPartyId.set(inv.matched_third_party ?? '');
  }

  onVatModeChange(mode: VatRegimeMode): void {
    this.formVatMode.set(mode);
    if (mode === '18') this.formVatRate.set(18);
    else if (mode === '9') this.formVatRate.set(9);
    else if (mode === '0') this.formVatRate.set(0);
  }

  onCustomVatRateChange(val: number | string): void {
    const num = Number(val);
    this.formVatRate.set(Number.isFinite(num) && num >= 0 ? num : 0);
  }

  onTotalTtcChange(val: number | string): void {
    const num = Number(val);
    this.formTotalTtc.set(Number.isFinite(num) && num >= 0 ? num : 0);
  }

  // Upload handlers
  triggerFilePicker(event?: Event): void {
    event?.stopPropagation();
    event?.preventDefault();
    this.fileInput()?.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (files && files.length > 0) {
      this.uploadFiles(Array.from(files));
    }
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.uploadFiles(Array.from(files));
    }
  }

  private uploadFiles(files: File[]): void {
    const formData = new FormData();
    const cid = this.fin.activeCompany()?.id;
    if (cid) {
      formData.append('company_id', cid);
    }
    for (const file of files) {
      formData.append('files', file);
    }

    this.isUploading.set(true);
    this.uploadMessage.set(null);

    this.invoicesApi.bulkUploadCreate(formData).subscribe({
      next: (raw) => {
        const res = raw as unknown as BulkUploadResponse;
        this.isUploading.set(false);
        const createdList = res.invoices ?? [];
        const msg = res.message || `${createdList.length} facture(s) importée(s) avec succès.`;
        this.uploadMessage.set(msg);

        if (createdList.length > 0) {
          const newest = createdList[0];
          // Immediately prepend newly uploaded invoices to the list and select the first one
          const existingIds = new Set(createdList.map((i) => i.id));
          const merged = [...createdList, ...this.invoices().filter((i) => !existingIds.has(i.id))];
          this.invoices.set(merged);
          this.statusFilter.set('ALL');
          this.searchQuery.set('');
          this.selectInvoice(newest);
          // Also refresh from server to ensure full consistency
          this.loadInvoices(false, newest.id);
        } else {
          this.loadInvoices(false);
        }

        this.fin.refreshCurrentCompany();
        this.toast.show(msg, 'success', 'file-check');
      },
      error: (err: ApiError) => {
        this.isUploading.set(false);
        this.toast.show(
          err.message || "Erreur lors de l'importation OCR de la facture.",
          'error',
          'alert-circle',
        );
      },
    });
  }

  saveDraft(): void {
    const inv = this.selectedInvoice();
    if (!inv || this.isSelectedLocked()) return;

    const payload: PatchedInvoiceDocumentRequest = {
      detected_supplier_name: this.formSupplierName().trim() || null,
      detected_tax_identifier: this.formTaxIdentifier().trim() || null,
      detected_invoice_number: this.formInvoiceNumber().trim() || null,
      detected_invoice_date: this.formInvoiceDate().trim() || null,
      total_amount_ttc: this.totalTtcRounded().toFixed(2),
      vat_rate: this.effectiveVatRate().toFixed(2),
      taxable_amount_ht: this.baseHt().toFixed(2),
      vat_amount: this.vatAmount().toFixed(2),
      suggested_account: this.formAccountId(),
      matched_third_party: this.formThirdPartyId() || null,
    };

    this.savingDraft.set(true);
    this.invoicesApi.partialUpdate(inv.id, payload).subscribe({
      next: (updated) => {
        this.savingDraft.set(false);
        this.replaceInvoiceInList(updated);
        this.selectInvoice(updated);
        this.toast.show(
          `Modifications enregistrées en brouillon pour « ${updated.detected_supplier_name || updated.original_filename} ».`,
          'success',
          'save',
        );
      },
      error: (err: ApiError) => {
        this.savingDraft.set(false);
        this.toast.show(
          err.message || "Impossible d'enregistrer les modifications du brouillon.",
          'error',
          'alert-circle',
        );
      },
    });
  }

  confirmAndPostEntry(): void {
    const inv = this.selectedInvoice();
    if (!inv || this.isSelectedLocked()) return;

    if (this.totalTtcRounded() <= 0) {
      this.toast.show(
        'Veuillez renseigner un montant Total TTC strictement positif avant de générer l’écriture ACH.',
        'error',
        'alert-triangle',
      );
      return;
    }

    const payload: InvoiceConfirmRequest = {
      third_party_id: this.formThirdPartyId() || null,
      account_id: this.formAccountId(),
      detected_supplier_name: this.formSupplierName().trim() || undefined,
      detected_tax_identifier: this.formTaxIdentifier().trim() || undefined,
      detected_invoice_number: this.formInvoiceNumber().trim() || undefined,
      detected_invoice_date: this.formInvoiceDate().trim() || null,
      total_amount_ttc: this.totalTtcRounded().toFixed(2),
      vat_rate: this.effectiveVatRate().toFixed(2),
      taxable_amount_ht: this.baseHt().toFixed(2),
      vat_amount: this.vatAmount().toFixed(2),
    };

    this.confirmingEntry.set(true);
    this.invoicesApi.confirmCreate(inv.id, payload).subscribe({
      next: (confirmed) => {
        this.confirmingEntry.set(false);
        this.replaceInvoiceInList(confirmed);
        this.selectInvoice(confirmed);
        this.fin.refreshCurrentCompany();
        this.toast.show(
          `Écriture ACH ${confirmed.posted_entry_number || ''} générée et équilibrée avec succès !`,
          'success',
          'check-circle-2',
        );
      },
      error: (err: ApiError) => {
        this.confirmingEntry.set(false);
        this.toast.show(
          err.message || "Erreur lors de la validation et génération de l'écriture ACH.",
          'error',
          'alert-circle',
        );
      },
    });
  }

  async deleteInvoice(inv: InvoiceDocument, event: Event): Promise<void> {
    event.stopPropagation();

    if (inv.status_code === 'COMPTABILISE' || Boolean(inv.posted_entry)) {
      this.toast.show(
        'Impossible de supprimer une facture déjà comptabilisée et verrouillée.',
        'error',
        'lock',
      );
      return;
    }

    const displayName = inv.detected_supplier_name || inv.original_filename;
    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer la facture importée',
      message: `Voulez-vous vraiment supprimer « ${displayName} » ?`,
      description: `Fichier : ${inv.original_filename}. Cette action est irréversible et supprimera définitivement le brouillon OCR.`,
      tone: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      icon: 'trash-2',
      action: async () => {
        this.deletingInvoiceId.set(inv.id);
        try {
          await firstValueFrom(this.invoicesApi.destroy(inv.id));
        } catch (err) {
          const message =
            err instanceof ApiError ? err.message : 'Erreur lors de la suppression de la facture.';
          this.toast.show(message, 'error', 'alert-circle');
          throw err;
        } finally {
          this.deletingInvoiceId.set(null);
        }
      },
    });

    if (!confirmed) return;

    const remaining = this.invoices().filter((item) => item.id !== inv.id);
    this.invoices.set(remaining);

    if (this.selectedInvoiceId() === inv.id) {
      if (remaining.length > 0) {
        const nextUntreated =
          remaining.find((i) => i.status_code === 'BROUILLON' || i.status_code === 'VERIFIE') ??
          remaining[0];
        this.selectInvoice(nextUntreated);
      } else {
        this.selectedInvoiceId.set(null);
      }
    }

    this.fin.refreshCurrentCompany();
    this.toast.show(`Facture « ${displayName} » supprimée avec succès.`, 'success', 'trash-2');
  }

  private replaceInvoiceInList(updated: InvoiceDocument): void {
    this.invoices.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
  }

  parseAmount(val: string | number | null | undefined): number {
    if (val == null) return 0;
    const n = typeof val === 'number' ? val : Number.parseFloat(val);
    return Number.isFinite(n) ? Math.round(n) : 0;
  }

  private parseDecimal(val: string | number | null | undefined, fallback: number): number {
    if (val == null) return fallback;
    const n = typeof val === 'number' ? val : Number.parseFloat(val);
    return Number.isFinite(n) ? n : fallback;
  }

  statusBadgeClass(code: string): string {
    switch (code) {
      case 'BROUILLON':
        return 'bg-amber-100 text-amber-800';
      case 'VERIFIE':
        return 'bg-blue-100 text-primary';
      case 'COMPTABILISE':
        return 'bg-emerald-100 text-emerald-800';
      case 'REJETE':
        return 'bg-rose-100 text-rose-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }
}
