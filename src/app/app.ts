import { Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthApiService, TokenService } from './core/api';
import { ConfirmDialogComponent } from './core/confirm-dialog.component';
import { ConfirmDialogService } from './core/confirm-dialog.service';
import { FinanceService } from './core/finance.service';
import { LucideIconComponent } from './core/lucide-icon.component';
import { NotificationService } from './core/notification.service';
import { ToastService } from './core/toast.service';

interface NavItem {
  id: string;
  path: string;
  label: string;
  icon: string;
  queryParams?: Record<string, string>;
  defaultTab?: boolean;
  children?: NavItem[];
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

@Component({
  imports: [RouterOutlet, RouterLink, LucideIconComponent, ConfirmDialogComponent],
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

  protected readonly currentUrl = signal(this.router.url);
  protected readonly expandedSubmenus = signal<Record<string, boolean>>({
    'bilan-actif-passif': true,
  });

  protected readonly navGroups: NavGroup[] = [
    {
      id: 'pilotage',
      label: 'Pilotage',
      items: [
        { id: 'dashboard', path: '/dashboard', label: 'Tableau de bord', icon: 'line-chart' },
      ],
    },
    {
      id: 'operations',
      label: 'Opérations',
      items: [
        {
          id: 'tenue-comptable',
          path: '/tenue-comptable',
          label: 'Tenue comptable',
          icon: 'scale',
        },
        {
          id: 'lettrage',
          path: '/lettrage',
          label: 'Lettrage & TVA',
          icon: 'check-check',
        },

        {
          id: 'ventes-facturation',
          path: '/ventes-facturation',
          label: 'Ventes & récouvrements',
          icon: 'receipt',
        },
        {
          id: 'gestion-stocks',
          path: '/gestion-stocks',
          label: 'Gestion de stocks',
          icon: 'package',
        },

        {
          id: 'tresorerie-fiscalite',
          path: '/tresorerie-fiscalite',
          label: 'Trésorerie & Rapprochement',
          icon: 'calculator',
        },

        {
          id: 'controle-gestion',
          path: '/controle-gestion',
          label: 'Contrôle de gestion',
          icon: 'pie-chart',
        },
        {
          id: 'analyse-financiere',
          path: '/analyse-financiere',
          label: 'Analyse financière & prévision',
          icon: 'bar-chart',
        },
      ],
    },
    {
      id: 'referentiels',
      label: 'Référentiels',
      items: [
        {
          id: 'plan-syscohada',
          path: '/plan-syscohada',
          label: 'SYSCOHADA',
          icon: 'book-open',
        },
        {
          id: 'tiers-plan-comptable',
          path: '/tiers-plan-comptable',
          label: 'Tiers auxiliaires',
          icon: 'table',
        },
        {
          id: 'organisations',
          path: '/organisations',
          label: 'Organisations',
          icon: 'building-2',
        },
        {
          id: 'societes-sites',
          path: '/societes-sites',
          label: 'Sociétés & Sites',
          icon: 'building',
        },
        {
          id: 'exercices-journaux',
          path: '/exercices-journaux',
          label: 'Exercices & Journaux',
          icon: 'calendar',
        },
        {
          id: 'packs',
          path: '/abonnements',
          label: 'Packs',
          icon: 'package',
          queryParams: { section: 'plans' },
        },
        {
          id: 'abonnements',
          path: '/abonnements',
          label: 'Abonnements',
          icon: 'credit-card',
        },
      ],
    },
    {
      id: 'etats-financiers',
      label: 'États financiers & annexes',
      items: [
        {
          id: 'bilan-actif-passif',
          path: '/etats-financiers',
          label: 'États financiers',
          icon: 'landmark',
          queryParams: { tab: 'bilan' },
          children: [
            {
              id: 'bilan-enrichi-bceao',
              path: '/analyse-risques',
              label: 'Bilan',
              icon: 'shield-check',
            },
            {
              id: 'compte-resultat',
              path: '/compte-resultat',
              label: 'Compte de résultat',
              icon: 'bar-chart-3',
            },
            {
              id: 'flux-tresorerie',
              path: '/flux-tresorerie',
              label: 'Flux de trésorerie',
              icon: 'git-branch',
            },
          ],
        },
        {
          id: 'balance-generale',
          path: '/balance-generale',
          label: 'Balance générale',
          icon: 'scale',
        },
        {
          id: 'liasse-fiscale',
          path: '/liasse-fiscale',
          label: 'Liasse fiscale & certification',
          icon: 'file-text',
        },
      ],
    },
    {
      id: 'administration',
      label: 'Administration',
      items: [
        {
          id: 'mandats-b2b',
          path: '/mandats-b2b',
          label: 'Mandats B2B',
          icon: 'file-certificate',
        },
        {
          id: 'utilisateurs',
          path: '/equipe-rbac',
          label: 'Utilisateurs',
          icon: 'user-check',
        },
        {
          id: 'parametres',
          path: '/parametres',
          label: 'Paramètres',
          icon: 'sliders-horizontal',
        },
      ],
    },
  ];

  constructor() {
    this.isStandaloneLayout.set(App.isPublicUrl(this.router.url));
    this.currentUrl.set(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.mobileNavOpen.set(false);
        this.notificationDropdownOpen.set(false);
        this.userMenuOpen.set(false);
        this.companyPickerOpen.set(false);
        this.currentUrl.set(e.urlAfterRedirects || e.url);
        this.isStandaloneLayout.set(App.isPublicUrl(e.urlAfterRedirects) || App.isPublicUrl(e.url));
      });
  }

  toggleSubmenu(itemId: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.expandedSubmenus.update((map) => ({ ...map, [itemId]: !map[itemId] }));
  }

  isSubmenuExpanded(itemId: string): boolean {
    return !!this.expandedSubmenus()[itemId];
  }

  isNavItemActive(item: NavItem): boolean {
    const url = this.currentUrl();
    const [rawPath, rawQuery = ''] = url.split('?');
    const cleanPath = rawPath.split('#')[0];

    if (cleanPath !== item.path && !cleanPath.startsWith(`${item.path}/`)) {
      return false;
    }

    const params = new URLSearchParams(rawQuery);
    // Distinguish items sharing /abonnements (Packs with section=plans vs Abonnements without section)
    if (item.id === 'abonnements' && params.get('section') === 'plans') {
      return false;
    }

    if (!item.queryParams) {
      return true;
    }

    const keys = Object.keys(item.queryParams);
    const hasAnyQuery = rawQuery.length > 0;
    if (!hasAnyQuery && item.defaultTab) {
      return true;
    }

    return keys.every((k) => params.get(k) === item.queryParams![k]);
  }

  hasActiveChild(item: NavItem): boolean {
    return !!item.children?.some((child) => this.isNavItemActive(child));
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
