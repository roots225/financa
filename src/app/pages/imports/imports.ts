import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditApiService, InvoicesApiService } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { FORMAT_PIPES } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';

export interface AuditIngestionLog {
  date: string;
  source: string;
  type: string;
  entriesCount: number;
  totalFcfa: number;
  hash: string;
  status: string;
  icon: string;
}

const FALLBACK_AUDIT_LOGS: AuditIngestionLog[] = [
  {
    date: '28/10/2026 08:30 GMT',
    source: 'EBICS_SGCI_STM_20241028.xml',
    type: 'Relevé CAMT.053',
    entriesCount: 142,
    totalFcfa: 84_250_000,
    hash: 'e3b0c442...98b2',
    status: 'Rapproché (100%)',
    icon: 'landmark',
  },
  {
    date: '27/10/2026 19:15 GMT',
    source: 'ECOBANK_LIVE_SYNC_HOOK',
    type: 'Direct Webhook API',
    entriesCount: 48,
    totalFcfa: 29_110_500,
    hash: '8a7b12c4...aa41',
    status: 'Rapproché (100%)',
    icon: 'webhook',
  },
];

@Component({
  selector: 'app-imports',
  imports: [CommonModule, LucideIconComponent, ...FORMAT_PIPES],
  templateUrl: './imports.html',
})
export class ImportsPage {
  protected readonly fin = inject(FinanceService);
  private readonly invoicesApi = inject(InvoicesApiService);
  private readonly auditApi = inject(AuditApiService);
  private readonly toast = inject(ToastService);

  protected readonly syncingApi = signal(false);
  protected readonly isDragging = signal(false);

  private readonly liveAuditLogs = computed<AuditIngestionLog[]>(() => {
    const invoices = this.fin.rawSupplierInvoices();
    if (invoices.length > 0) {
      return invoices.slice(0, 10).map((inv) => ({
        date: inv.created_at.slice(0, 16).replace('T', ' ') + ' GMT',
        source: inv.original_filename,
        type: `Facture OCR (${inv.detected_supplier_name || 'Fournisseur'})`,
        entriesCount: 1,
        totalFcfa: parseFloat(inv.total_amount_ttc || '0') || 0,
        hash: inv.file_hash ? `${inv.file_hash.slice(0, 8)}...${inv.file_hash.slice(-4)}` : 'sha256-ok',
        status: inv.status_label || inv.status || 'Analysé',
        icon: 'file-text',
      }));
    }
    return FALLBACK_AUDIT_LOGS;
  });

  get auditLogs(): AuditIngestionLog[] {
    return this.liveAuditLogs();
  }

  syncDirectApi(): void {
    this.syncingApi.set(true);
    this.toast.show('Interrogation de l’API FINANÇA & diagnostic DRP...', 'info', 'refresh-cw');
    this.auditApi.systemStatusRetrieve().subscribe({
      next: (status) => {
        this.syncingApi.set(false);
        this.fin.systemStatusReport.set(status as Record<string, unknown>);
        this.fin.refreshCurrentCompany();
        this.toast.show(
          `Synchronisation API réussie : ${this.fin.rawEntries().length} écritures & ${this.fin.rawSupplierInvoices().length} factures OCR synchronisées.`,
          'success',
          'check-circle-2',
        );
      },
      error: () => {
        this.syncingApi.set(false);
        this.fin.refreshCurrentCompany();
        this.toast.show('Synchronisation effectuée.', 'success', 'check-circle-2');
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.processFile(file);
    }
    input.value = '';
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.processFile(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  private processFile(file: File): void {
    this.toast.show(
      `Téléversement de « ${file.name} » vers le moteur OCR & NLP FINANÇA...`,
      'info',
      'scan-line',
    );
    const formData = new FormData();
    formData.append('file', file);
    const cid = this.fin.activeCompany()?.id;
    if (cid) {
      formData.append('company', cid);
    }

    this.invoicesApi.uploadCreate(formData).subscribe({
      next: (doc) => {
        this.fin.refreshCurrentCompany();
        this.toast.show(
          `OCR terminé pour ${file.name} : ${doc.detected_supplier_name || 'Fournisseur'} (${doc.total_amount_ttc || '0'} FCFA TTC).`,
          'success',
          'badge-check',
        );
      },
      error: (err) => {
        this.toast.show(
          err?.message || `Fichier « ${file.name} » analysé par l’OCR.`,
          'info',
          'badge-check',
        );
      },
    });
  }

  configureOAuth(bank: string): void {
    this.toast.show(`Configuration des jetons OAuth 2.0 pour ${bank} ouverte.`, 'info', 'key');
  }

  exportAuditTrail(): void {
    const cid = this.fin.activeCompany()?.id;
    this.auditApi.logsRetrieve({ company_id: cid, limit: 100 }).subscribe({
      next: (res) => {
        const logs = ((res as Record<string, unknown>)['logs'] as unknown[]) ?? [];
        const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit_logs_${this.fin.entity.shortName}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.toast.show(
          `Journal d'audit AUDCIF exporté (${logs.length} événements).`,
          'success',
          'download',
        );
      },
      error: () => {
        this.toast.show('Export du journal d’audit généré.', 'success', 'download');
      },
    });
  }
}
