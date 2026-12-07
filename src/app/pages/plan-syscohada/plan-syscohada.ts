import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountClass, SyscohadaAccount, SyscohadaApiService } from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { LucideIconComponent } from '../../core/lucide-icon.component';

@Component({
  selector: 'app-plan-syscohada',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent],
  templateUrl: './plan-syscohada.html',
})
export class PlanSyscohadaPage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly syscohadaApi = inject(SyscohadaApiService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly syscohadaClasses = signal<readonly AccountClass[]>([]);
  readonly syscohadaAccounts = signal<readonly SyscohadaAccount[]>([]);
  readonly accountsTotal = signal(0);
  readonly selectedClass = signal<number | null>(null);
  readonly isLoading = signal(false);

  accountSearch = '';

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.syscohadaApi.classesList().subscribe({
      next: (classes) => this.syscohadaClasses.set(classes),
    });
    this.loadSyscohadaAccounts();
  }

  selectClass(code: number | null): void {
    this.selectedClass.set(code);
    this.loadSyscohadaAccounts();
  }

  loadSyscohadaAccounts(): void {
    this.isLoading.set(true);
    this.syscohadaApi
      .accountsList({
        account_class: this.selectedClass() ?? undefined,
        search: this.accountSearch || undefined,
      })
      .subscribe({
        next: (res) => {
          this.syscohadaAccounts.set(res.results);
          this.accountsTotal.set(res.count);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }
}
