import { Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthApiService, TokenService } from './core/api';
import { ConfirmDialogComponent } from './core/confirm-dialog.component';
import { ConfirmDialogService } from './core/confirm-dialog.service';
import { FinanceService } from './core/finance.service';
import { LucideIconComponent } from './core/lucide-icon.component';
import { NotificationService } from './core/notification.service';
import { ToastService } from './core/toast.service';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideIconComponent,
    ConfirmDialogComponent,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly fin = inject(FinanceService);
  protected readonly tokenService = inject(TokenService);
  protected readonly authApi = inject(AuthApiService);
  protected readonly toast = inject(ToastService);
  protected readonly notifService = inject(NotificationService);
  protected readonly confirmDialog = inject(ConfirmDialogService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef);

  protected readonly mobileNavOpen = signal(false);
  readonly sidebarCollapsed = signal(false);
  readonly isStandaloneLayout = signal(true);

  private static isPublicUrl(url: string): boolean {
    const clean = url.split('?')[0].split('#')[0];
    return (
      clean === '' ||
      clean === '/' ||
      clean.startsWith('/accueil') ||
      clean.startsWith('/abonnement') ||
      clean.startsWith('/login')
    );
  }

  // Dropdown states
  readonly notificationDropdownOpen = signal(false);
  readonly userMenuOpen = signal(false);
  readonly companyPickerOpen = signal(false);

  readonly userDisplayName = computed(
    () => this.tokenService.currentUser()?.full_name || 'Dr. Gilles Yao',
  );
  readonly userRoleLabel = computed(
    () => this.tokenService.currentUser()?.primary_role_label || 'Directeur des Risques · Senior',
  );
  readonly userEmail = computed(
    () => this.tokenService.currentUser()?.email || 'dg@di-techsarl.ci',
  );
  readonly userInitials = computed(() => {
    const name = this.userDisplayName();
    const parts = name.split(/\s+/).filter((p) => p.length > 1);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  protected readonly nav: NavItem[] = [
    { path: '/dashboard', label: 'Tableau de bord', icon: 'line-chart' },
    { path: '/tenue-comptable', label: 'Tenue comptable', icon: 'book-open' },
    { path: '/etats-financiers', label: 'États financiers', icon: 'landmark' },
    { path: '/ventes-facturation', label: 'Ventes & récouvrements', icon: 'receipt' },
    { path: '/tiers-plan-comptable', label: 'Tiers & Lettrage', icon: 'table' },
    { path: '/tresorerie-fiscalite', label: 'Trésorerie & Rapprochement', icon: 'calculator' },
    { path: '/liasse-fiscale', label: 'Liasse Fiscale & DGI', icon: 'file-text' },
    { path: '/analyse-risques', label: 'Analyse des risques', icon: 'shield-check' },
    // { path: '/dossier-banques', label: 'Dossier & Banques', icon: 'wallet' },
    // { path: '/comite-credit', label: 'Comité de Crédit', icon: 'vote' },
    // { path: '/analyses-previsionnel', label: 'Analyses & Prévisionnel', icon: 'sparkles' },
    // { path: '/imports', label: 'Imports & Intégrations', icon: 'arrow-left-right' },
    { path: '/gouvernance', label: 'Entités & Gouvernance', icon: 'building-2' },
  ];

  constructor() {
    this.isStandaloneLayout.set(App.isPublicUrl(this.router.url));
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.mobileNavOpen.set(false);
        this.notificationDropdownOpen.set(false);
        this.userMenuOpen.set(false);
        this.companyPickerOpen.set(false);
        this.isStandaloneLayout.set(App.isPublicUrl(e.urlAfterRedirects) || App.isPublicUrl(e.url));
      });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  toggleCompanyPicker(event?: Event): void {
    event?.stopPropagation();
    this.companyPickerOpen.update((v) => !v);
  }

  switchCompany(companyId: string): void {
    this.companyPickerOpen.set(false);
    this.fin.selectCompany(companyId);
    const c = this.fin.companies().find((x) => x.id === companyId);
    if (c) {
      this.toast.show(
        `Dossier actif basculé sur « ${c.name} » (${c.tax_regime}).`,
        'success',
        'building',
      );
    }
  }

  toggleNotificationDropdown(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.userMenuOpen.set(false);
    this.notificationDropdownOpen.update((v) => !v);
  }

  toggleUserMenu(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.notificationDropdownOpen.set(false);
    this.userMenuOpen.update((v) => !v);
  }

  closeAllDropdowns(): void {
    this.notificationDropdownOpen.set(false);
    this.userMenuOpen.set(false);
    this.companyPickerOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const headerRight = this.elementRef.nativeElement.querySelector('#header-actions-area');
    if (headerRight && !headerRight.contains(target)) {
      this.notificationDropdownOpen.set(false);
      this.userMenuOpen.set(false);
    }
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    this.closeAllDropdowns();
  }

  async confirmLogout(): Promise<void> {
    this.closeAllDropdowns();

    const confirmed = await this.confirmDialog.confirm({
      title: 'Déconnexion institutionnelle',
      message: 'Êtes-vous certain de vouloir vous déconnecter de la plateforme Finança ?',
      description:
        'Vos jetons JWT Bearer (HS256) et votre session locale seront immédiatement purgés.',
      tone: 'danger',
      confirmText: 'Se déconnecter',
      cancelText: 'Rester connecté',
      icon: 'log-out',
      action: async () => {
        this.authApi.logout();
      },
    });

    if (confirmed) {
      this.toast.info('Session institutionnelle clôturée avec succès.');
      void this.router.navigate(['/login']);
    }
  }
}
