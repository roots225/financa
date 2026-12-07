import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsApiService } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-liasse-fiscale',
  standalone: true,
  imports: [CommonModule, LucideIconComponent],
  templateUrl: './liasse-fiscale.html',
})
export class LiasseFiscalePage {
  protected readonly fin = inject(FinanceService);
  private readonly reportsApi = inject(ReportsApiService);
  private readonly toast = inject(ToastService);

  protected readonly isDownloadingExcel = signal(false);
  protected readonly isDownloadingPdf = signal(false);

  protected downloadExcel(): void {
    if (this.isDownloadingExcel()) return;
    this.isDownloadingExcel.set(true);

    const cid = this.fin.activeCompany()?.id;
    const fyId = this.fin.activeFiscalYear()?.id;
    this.toast.show(
      'Génération de la Liasse Fiscale Excel (.xlsx) en cours…',
      'info',
      'download',
    );

    this.reportsApi.taxPackageExcelRetrieve({ company_id: cid, fiscal_year_id: fyId }).subscribe({
      next: (blob) => {
        this.isDownloadingExcel.set(false);
        this.triggerBlobDownload(blob, `liasse_fiscale_${this.fin.entity.shortName}.xlsx`);
        this.toast.show('Liasse Fiscale Excel (.xlsx) téléchargée.', 'success', 'check-circle');
      },
      error: () => {
        this.isDownloadingExcel.set(false);
        this.toast.show(
          'Impossible de télécharger la Liasse Fiscale Excel (.xlsx).',
          'error',
          'alert-circle',
        );
      },
    });
  }

  protected downloadPdf(): void {
    if (this.isDownloadingPdf()) return;
    this.isDownloadingPdf.set(true);

    const cid = this.fin.activeCompany()?.id;
    const fyId = this.fin.activeFiscalYear()?.id;
    this.toast.show(
      'Génération de la Liasse Fiscale PDF Certifiée en cours…',
      'info',
      'download',
    );

    this.reportsApi.taxPackagePdfRetrieve({ company_id: cid, fiscal_year_id: fyId }).subscribe({
      next: (blob) => {
        this.isDownloadingPdf.set(false);
        this.triggerBlobDownload(blob, `liasse_fiscale_${this.fin.entity.shortName}.pdf`);
        this.toast.show('Liasse Fiscale PDF Certifiée téléchargée.', 'success', 'check-circle');
      },
      error: () => {
        this.isDownloadingPdf.set(false);
        this.toast.show(
          'Impossible de télécharger la Liasse Fiscale PDF Certifiée.',
          'error',
          'alert-circle',
        );
      },
    });
  }

  private triggerBlobDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
