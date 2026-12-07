import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, PLATFORM_ID, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { OrgTypeEnum } from '../../core/api';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { SubscriptionWizardComponent } from './subscription-wizard';

interface FeaturePillar {
  readonly icon: string;
  readonly badge: string;
  readonly title: string;
  readonly description: string;
  readonly highlights: readonly string[];
}

interface AudienceCard {
  readonly orgType: OrgTypeEnum;
  readonly icon: string;
  readonly title: string;
  readonly subtitle: string;
  readonly stat: string;
}

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideIconComponent, SubscriptionWizardComponent],
  templateUrl: './home.html',
})
export class HomePage implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);

  @ViewChild(SubscriptionWizardComponent)
  private wizard?: SubscriptionWizardComponent;

  readonly mobileMenuOpen = signal(false);

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId) && this.router.url.startsWith('/abonnement')) {
      setTimeout(() => this.scrollToSection('abonnement'), 120);
    }
  }

  readonly pillars: readonly FeaturePillar[] = [
    {
      icon: 'book-open',
      badge: 'SYSCOHADA RÉVISÉ',
      title: 'Tenue Comptable & États Financiers',
      description:
        'Saisie en partie double, plan comptable SYSCOHADA complet, lettrage automatique des tiers et génération instantanée du Bilan, SIG et TFT/TAFIRE.',
      highlights: ['Grand Livre & Balance âgée', 'Contrôle équilibre D/C temps réel'],
    },
    {
      icon: 'file-text',
      badge: 'FISCALITÉ CI 2026 & UEMOA',
      title: 'Déclarations Fiscales & Liasse Certifiée',
      description:
        "Liquidation mensuelle TVA (443x/445x), retenues à la source (4478), arbitrage IS (891) vs IMF (895) et export Liasse Fiscale Excel/PDF prête pour la DGI.",
      highlights: ['Régimes TCE, TEE, RME, RSI & RNI', 'Abattement CGA automatique'],
    },
    {
      icon: 'scan-line',
      badge: 'OCR IA & FNE',
      title: 'Facturation Normalisée & Scan IA',
      description:
        'Numérisez et découpez vos factures fournisseurs PDF en quelques secondes, émettez vos devis/factures FNE et automatisez la facturation miroir B2B.',
      highlights: ['Extraction IA multi-lignes', 'Factures miroirs inter-filiales'],
    },
    {
      icon: 'wallet',
      badge: 'TRÉSORERIE & MOBILE MONEY',
      title: 'Banques, Wave Business & Orange Money',
      description:
        'Suivez vos comptes bancaires (5211), caisses espèces et portefeuilles Mobile Money (5521/5522) avec rapprochement automatisé CSV & MT940.',
      highlights: ['Exemption plafond espèces 2026', 'Rapprochement bancaire intelligent'],
    },
    {
      icon: 'calculator',
      badge: 'PAIE & SOCIAL',
      title: 'Moteur de Paie ITS 2026, CNPS & FDFP',
      description:
        'Calculez automatiquement le barème progressif ITS 2026, les cotisations CNPS et la taxe FDFP avec génération des écritures comptables de paie.',
      highlights: ['Barèmes CI, BF, SN & Bénin', 'OD de paie automatiques'],
    },
    {
      icon: 'shield-check',
      badge: 'GOUVERNANCE & AUDIT',
      title: "Multi-Sociétés, RBAC & Piste d'Audit AUDCIF",
      description:
        'Supervisez 5 à 150+ dossiers depuis un portail consolidé Holding, CGA ou Cabinet OECCI, avec accès mandaté gratuit pour vos Commissaires aux Comptes.',
      highlights: ['Mandats CGA & Cabinets gratuits', 'Traçabilité inaltérable AUDCIF'],
    },
  ];

  readonly audiences: readonly AudienceCard[] = [
    {
      orgType: 'SINGLE_COMPANY',
      icon: 'building',
      title: 'TPE, Microentreprises & PME',
      subtitle: 'De la facturation simple TEE jusqu’au Réel Normal multi-boutiques.',
      stat: 'Dès 15 000 FCFA / mois',
    },
    {
      orgType: 'CORPORATE_GROUP',
      icon: 'building-2',
      title: 'Holdings & Groupes Multi-Filiales',
      subtitle: 'Supervision consolidée, flux inter-sociétés et pool OCR partagé.',
      stat: '5 filiales incluses',
    },
    {
      orgType: 'CGA',
      icon: 'landmark',
      title: 'Centres de Gestion Agréés (CGA)',
      subtitle: 'Portail multi-adhérents, suivi des échéances du 10/15 et abattements.',
      stat: 'Dès 4 000 F / dossier',
    },
    {
      orgType: 'ACCOUNTING_FIRM',
      icon: 'scale',
      title: "Cabinets d'Expertise & CAC (OECCI)",
      subtitle: 'Tenue complète de 25+ dossiers et mandats clients Finança illimités.',
      stat: 'Mandats clients gratuits',
    },
  ];

  scrollToSection(id: string): void {
    this.mobileMenuOpen.set(false);
    if (!isPlatformBrowser(this.platformId)) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  selectAudienceAndScroll(orgType: OrgTypeEnum): void {
    this.wizard?.selectOrgType(orgType);
    this.scrollToSection('abonnement');
  }
}
