import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Finança — Suite Comptable, Fiscale & Financière OHADA',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  { path: 'accueil', redirectTo: '', pathMatch: 'full' },
  {
    path: 'abonnement',
    title: 'Tarifs & Abonnement — Finança',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: 'dashboard',
    title: 'Tableau de bord — Finança',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: 'tenue-comptable',
    title: 'Tenue comptable — Finança',
    loadComponent: () =>
      import('./pages/tenue-comptable/tenue-comptable').then((m) => m.TenueComptablePage),
  },
  {
    path: 'tenue-comptable/nouvelle-ecriture',
    title: 'Nouvelle écriture — Tenue comptable · Finança',
    loadComponent: () =>
      import('./pages/tenue-comptable/nouvelle-ecriture').then((m) => m.NouvelleEcriturePage),
  },
  {
    path: 'ventes-facturation',
    title: 'Ventes, Catalogue & Factures OCR — Finança',
    loadComponent: () =>
      import('./pages/ventes-facturation/ventes-facturation').then(
        (m) => m.VentesFacturationPage,
      ),
  },
  {
    path: 'lettrage',
    title: 'Lettrage Auxiliaire & Liquidation TVA — Finança',
    loadComponent: () =>
      import('./pages/lettrage/lettrage').then((m) => m.LettragePage),
  },
  {
    path: 'tiers-plan-comptable',
    title: 'Tiers Auxiliaires — Finança',
    loadComponent: () =>
      import('./pages/tiers-plan-comptable/tiers-plan-comptable').then(
        (m) => m.TiersPlanComptablePage,
      ),
  },
  {
    path: 'plan-syscohada',
    title: 'Plan Comptable SYSCOHADA Révisé — Finança',
    loadComponent: () =>
      import('./pages/plan-syscohada/plan-syscohada').then((m) => m.PlanSyscohadaPage),
  },
  {
    path: 'tresorerie-fiscalite',
    title: 'Trésorerie, Rapprochement & Simulateurs Fiscaux — Finança',
    loadComponent: () =>
      import('./pages/tresorerie-fiscalite/tresorerie-fiscalite').then(
        (m) => m.TresorerieFiscalitePage,
      ),
  },
  {
    path: 'etats-financiers',
    title: 'États financiers & Bilan — Finança',
    loadComponent: () =>
      import('./pages/etats-financiers/etats-financiers').then((m) => m.EtatsFinanciersPage),
  },
  {
    path: 'flux-tresorerie',
    title: 'Tableau des Flux de Trésorerie (TFT) — Finança',
    loadComponent: () =>
      import('./pages/flux-tresorerie/flux-tresorerie').then((m) => m.FluxTresoreriePage),
  },
  {
    path: 'compte-resultat',
    title: 'Compte de résultat consolidé & SIG — Finança',
    loadComponent: () =>
      import('./pages/compte-resultat/compte-resultat').then((m) => m.CompteResultatPage),
  },
  {
    path: 'balance-generale',
    title: 'Balance Générale des Comptes — Finança',
    loadComponent: () =>
      import('./pages/balance-generale/balance-generale').then((m) => m.BalanceGeneralePage),
  },
  {
    path: 'analyse-risques',
    title: 'Bilan enrichi et analyse BCEAO — Finança',
    loadComponent: () =>
      import('./pages/analyse-risques/analyse-risques').then((m) => m.AnalyseRisquesPage),
  },
  {
    path: 'dossier-banques',
    title: 'Dossier & Banques — Finança',
    loadComponent: () =>
      import('./pages/dossier-banques/dossier-banques').then((m) => m.DossierBanquesPage),
  },
  {
    path: 'comite-credit',
    title: 'Portail Comité de Crédit — Finança',
    loadComponent: () =>
      import('./pages/comite-credit/comite-credit').then((m) => m.ComiteCreditPage),
  },
  { path: 'portail-comite-de-credit', redirectTo: 'comite-credit' },
  {
    path: 'liasse-fiscale',
    title: 'Liasse Fiscale SYSCOHADA & DGI — Finança',
    loadComponent: () =>
      import('./pages/liasse-fiscale/liasse-fiscale').then((m) => m.LiasseFiscalePage),
  },
  { path: 'liasse-fiscale-et-dgi', redirectTo: 'liasse-fiscale' },
  {
    path: 'analyses-previsionnel',
    title: 'Analyses & Prévisionnel 2025 — Finança',
    loadComponent: () =>
      import('./pages/analyses-previsionnel/analyses-previsionnel').then(
        (m) => m.AnalysesPrevisionnelPage,
      ),
  },
  {
    path: 'imports',
    title: 'Imports & Intégrations — Finança',
    loadComponent: () => import('./pages/imports/imports').then((m) => m.ImportsPage),
  },
  {
    path: 'login',
    title: 'Connexion Institutionnelle — Finança',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
  {
    path: 'gouvernance',
    title: 'Entités, Sociétés & Gouvernance Multi-Tenants — Finança',
    loadComponent: () =>
      import('./pages/gouvernance-tenants/gouvernance-tenants').then(
        (m) => m.GouvernanceTenantsPage,
      ),
  },
  {
    path: 'organisations',
    title: 'Organisations & Portail Multi-Tenants — Finança',
    loadComponent: () =>
      import('./pages/gouvernance-tenants/pages/organisations-page.component').then(
        (m) => m.OrganisationsPage,
      ),
  },
  {
    path: 'societes-sites',
    title: 'Sociétés & Sites — Finança',
    loadComponent: () =>
      import('./pages/gouvernance-tenants/pages/societes-sites-page.component').then(
        (m) => m.SocietesSitesPage,
      ),
  },
  {
    path: 'exercices-journaux',
    title: 'Exercices & Journaux SYSCOHADA — Finança',
    loadComponent: () =>
      import('./pages/gouvernance-tenants/pages/exercices-journaux-page.component').then(
        (m) => m.ExercicesJournauxPage,
      ),
  },
  {
    path: 'abonnements',
    title: 'Abonnements & Packs — Finança',
    loadComponent: () =>
      import('./pages/gouvernance-tenants/pages/abonnements-packs-page.component').then(
        (m) => m.AbonnementsPacksPage,
      ),
  },
  {
    path: 'mandats-b2b',
    title: 'Mandats Externes B2B — Finança',
    loadComponent: () =>
      import('./pages/gouvernance-tenants/pages/mandats-b2b-page.component').then(
        (m) => m.MandatsB2bPage,
      ),
  },
  {
    path: 'equipe-rbac',
    title: 'Équipe & Habilitations RBAC — Finança',
    loadComponent: () =>
      import('./pages/gouvernance-tenants/pages/equipe-rbac-page.component').then(
        (m) => m.EquipeRbacPage,
      ),
  },
  { path: 'entites', redirectTo: 'gouvernance', pathMatch: 'full' },
  { path: 'tenants', redirectTo: 'gouvernance', pathMatch: 'full' },
  {
    path: 'parametres',
    title: 'Paramètres & Gouvernance — Finança',
    loadComponent: () => import('./pages/parametres/parametres').then((m) => m.ParametresPage),
  },
  {
    path: 'notifications',
    title: 'Centre de Notifications & Alertes — Finança',
    loadComponent: () =>
      import('./pages/notifications/notifications').then((m) => m.NotificationsPage),
  },
  { path: '**', redirectTo: 'dashboard' },
];
