import { HttpContext } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SKIP_AUTH } from '../interceptors/auth.interceptor';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import {
  Branch,
  BranchRequest,
  Company,
  CompanyRequest,
  Country,
  Currency,
  ExternalMandate,
  ExternalMandateRequest,
  FiscalYear,
  FiscalYearRequest,
  FiscalYearStatus,
  Journal,
  JournalRequest,
  JournalType,
  Organization,
  OrganizationRequest,
  PaginatedBranchList,
  PaginatedCompanyList,
  PaginatedCountryList,
  PaginatedCurrencyList,
  PaginatedExternalMandateList,
  PaginatedFiscalYearList,
  PaginatedFiscalYearStatusList,
  PaginatedJournalList,
  PaginatedJournalTypeList,
  PaginatedOrganizationList,
  PaginatedSubscriptionList,
  PaginatedSubscriptionPlanList,
  PaginatedUserMembershipList,
  PatchedBranchRequest,
  PatchedCompanyRequest,
  PatchedExternalMandateRequest,
  PatchedFiscalYearRequest,
  PatchedJournalRequest,
  PatchedOrganizationRequest,
  PatchedSubscriptionPlanRequest,
  PatchedSubscriptionRequest,
  PatchedUserMembershipRequest,
  Subscription,
  SubscriptionPlan,
  SubscriptionPlanRequest,
  SubscriptionRequest,
  UserMembership,
  UserMembershipRequest,
} from '../generated/api-schemas.model';

/**
 * Organisations, abonnements, sociétés, établissements, exercices, journaux, mandats et habilitations RBAC.
 * Module OpenAPI `tenants` (67 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class TenantsApiService extends BaseApiService {
  protected override readonly endpoint = 'tenants';

  /** Lister les établissements, agences et succursales d'une société (GET /api/tenants/branches/) */
  branchesList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedBranchList> {
    return this.get<PaginatedBranchList>('branches', { params });
  }

  /** Créer un nouvel établissement / succursale (avec vérification FeatureKey MULTI_BRANCH) (POST /api/tenants/branches/) */
  branchesCreate(body: BranchRequest): Observable<Branch> {
    return this.post<Branch>(body, 'branches');
  }

  /** Consulter le détail d'un établissement ou succursale (GET /api/tenants/branches/{id}/) */
  branchesRetrieve(id: string, params?: QueryParams): Observable<Branch> {
    return this.get<Branch>(`branches/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour un établissement / succursale (PUT /api/tenants/branches/{id}/) */
  branchesUpdate(id: string, body: BranchRequest): Observable<Branch> {
    return this.put<Branch>(body, `branches/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un établissement (PATCH /api/tenants/branches/{id}/) */
  branchesPartialUpdate(id: string, body: PatchedBranchRequest): Observable<Branch> {
    return this.patch<Branch>(body, `branches/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un établissement / succursale (DELETE /api/tenants/branches/{id}/) */
  branchesDestroy(id: string): Observable<void> {
    return this.delete<void>(`branches/${encodeURIComponent(String(id))}`);
  }

  /** Lister les dossiers sociétés (Entreprises clientes) (GET /api/tenants/companies/) */
  companiesList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedCompanyList> {
    return this.get<PaginatedCompanyList>('companies', { params });
  }

  /** Créer un nouveau dossier société ou sous-entreprise (avec contrôle du quota d'abonnement) (POST /api/tenants/companies/) */
  companiesCreate(body: CompanyRequest): Observable<Company> {
    return this.post<Company>(body, 'companies');
  }

  /** Consulter la fiche complète d'une société (Dossier comptable) (GET /api/tenants/companies/{id}/) */
  companiesRetrieve(id: string, params?: QueryParams): Observable<Company> {
    return this.get<Company>(`companies/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour intégralement les paramètres d'une société (PUT /api/tenants/companies/{id}/) */
  companiesUpdate(id: string, body: CompanyRequest): Observable<Company> {
    return this.put<Company>(body, `companies/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle des paramètres fiscaux ou juridiques d'une société (PATCH /api/tenants/companies/{id}/) */
  companiesPartialUpdate(id: string, body: PatchedCompanyRequest): Observable<Company> {
    return this.patch<Company>(body, `companies/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un dossier société non mouvementé (DELETE /api/tenants/companies/{id}/) */
  companiesDestroy(id: string): Observable<void> {
    return this.delete<void>(`companies/${encodeURIComponent(String(id))}`);
  }

  /** Lister les pays de référence (Espace OHADA / UEMOA et partenaires) (GET /api/tenants/countries/) */
  countriesList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedCountryList> {
    return this.get<PaginatedCountryList>('countries', { params });
  }

  /** Consulter le détail d'un pays (GET /api/tenants/countries/{id}/) */
  countriesRetrieve(id: number | string, params?: QueryParams): Observable<Country> {
    return this.get<Country>(`countries/${encodeURIComponent(String(id))}`, { params });
  }

  /** Lister les devises de référence (ISO 4217) (GET /api/tenants/currencies/) */
  currenciesList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedCurrencyList> {
    return this.get<PaginatedCurrencyList>('currencies', { params });
  }

  /** Consulter le détail d'une devise (GET /api/tenants/currencies/{id}/) */
  currenciesRetrieve(id: number | string, params?: QueryParams): Observable<Currency> {
    return this.get<Currency>(`currencies/${encodeURIComponent(String(id))}`, { params });
  }

  /** Matrice complète des fonctionnalités débloquées, quotas temps réel, mandats CGA/Cabinet et équipe RBAC d'une société (GET /api/tenants/entitlements/) */
  entitlementsRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('entitlements', { params });
  }

  /** Lister les statuts d'exercice comptable (GET /api/tenants/fiscal-year-statuses/) */
  fiscalYearStatusesList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedFiscalYearStatusList> {
    return this.get<PaginatedFiscalYearStatusList>('fiscal-year-statuses', { params });
  }

  /** Consulter le détail d'un statut d'exercice comptable (GET /api/tenants/fiscal-year-statuses/{id}/) */
  fiscalYearStatusesRetrieve(id: number | string, params?: QueryParams): Observable<FiscalYearStatus> {
    return this.get<FiscalYearStatus>(`fiscal-year-statuses/${encodeURIComponent(String(id))}`, { params });
  }

  /** Lister les exercices comptables (ouverts et clôturés) (GET /api/tenants/fiscal-years/) */
  fiscalYearsList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedFiscalYearList> {
    return this.get<PaginatedFiscalYearList>('fiscal-years', { params });
  }

  /** Ouvrir un nouvel exercice comptable annuel (POST /api/tenants/fiscal-years/) */
  fiscalYearsCreate(body: FiscalYearRequest): Observable<FiscalYear> {
    return this.post<FiscalYear>(body, 'fiscal-years');
  }

  /** Consulter le détail d'un exercice comptable (GET /api/tenants/fiscal-years/{id}/) */
  fiscalYearsRetrieve(id: string, params?: QueryParams): Observable<FiscalYear> {
    return this.get<FiscalYear>(`fiscal-years/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour un exercice comptable (PUT /api/tenants/fiscal-years/{id}/) */
  fiscalYearsUpdate(id: string, body: FiscalYearRequest): Observable<FiscalYear> {
    return this.put<FiscalYear>(body, `fiscal-years/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un exercice comptable (PATCH /api/tenants/fiscal-years/{id}/) */
  fiscalYearsPartialUpdate(id: string, body: PatchedFiscalYearRequest): Observable<FiscalYear> {
    return this.patch<FiscalYear>(body, `fiscal-years/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un exercice comptable vierge (DELETE /api/tenants/fiscal-years/{id}/) */
  fiscalYearsDestroy(id: string): Observable<void> {
    return this.delete<void>(`fiscal-years/${encodeURIComponent(String(id))}`);
  }

  /** Lister les types de journaux comptables SYSCOHADA (GET /api/tenants/journal-types/) */
  journalTypesList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedJournalTypeList> {
    return this.get<PaginatedJournalTypeList>('journal-types', { params });
  }

  /** Consulter le détail d'un type de journal comptable (GET /api/tenants/journal-types/{id}/) */
  journalTypesRetrieve(id: number | string, params?: QueryParams): Observable<JournalType> {
    return this.get<JournalType>(`journal-types/${encodeURIComponent(String(id))}`, { params });
  }

  /** Lister les journaux comptables auxiliaires (ACH, VTE, BQ, CA, OD, AN) (GET /api/tenants/journals/) */
  journalsList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedJournalList> {
    return this.get<PaginatedJournalList>('journals', { params });
  }

  /** Créer un nouveau journal comptable auxiliaire (POST /api/tenants/journals/) */
  journalsCreate(body: JournalRequest): Observable<Journal> {
    return this.post<Journal>(body, 'journals');
  }

  /** Consulter le détail d'un journal comptable (GET /api/tenants/journals/{id}/) */
  journalsRetrieve(id: string, params?: QueryParams): Observable<Journal> {
    return this.get<Journal>(`journals/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour un journal comptable (PUT /api/tenants/journals/{id}/) */
  journalsUpdate(id: string, body: JournalRequest): Observable<Journal> {
    return this.put<Journal>(body, `journals/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un journal comptable (PATCH /api/tenants/journals/{id}/) */
  journalsPartialUpdate(id: string, body: PatchedJournalRequest): Observable<Journal> {
    return this.patch<Journal>(body, `journals/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un journal comptable non mouvementé (DELETE /api/tenants/journals/{id}/) */
  journalsDestroy(id: string): Observable<void> {
    return this.delete<void>(`journals/${encodeURIComponent(String(id))}`);
  }

  /** Lister les mandats externes B2B (CGA, Cabinets d'Expertise Comptable & Commissaires aux Comptes) (GET /api/tenants/mandates/) */
  mandatesList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedExternalMandateList> {
    return this.get<PaginatedExternalMandateList>('mandates', { params });
  }

  /** Accorder un nouveau mandat externe à un CGA, Cabinet Comptable ou Auditeur CAC (POST /api/tenants/mandates/) */
  mandatesCreate(body: ExternalMandateRequest): Observable<ExternalMandate> {
    return this.post<ExternalMandate>(body, 'mandates');
  }

  /** Consulter le détail d'un mandat externe B2B (GET /api/tenants/mandates/{id}/) */
  mandatesRetrieve(id: string, params?: QueryParams): Observable<ExternalMandate> {
    return this.get<ExternalMandate>(`mandates/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour un mandat externe B2B (PUT /api/tenants/mandates/{id}/) */
  mandatesUpdate(id: string, body: ExternalMandateRequest): Observable<ExternalMandate> {
    return this.put<ExternalMandate>(body, `mandates/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle ou révocation d'un mandat externe (PATCH /api/tenants/mandates/{id}/) */
  mandatesPartialUpdate(id: string, body: PatchedExternalMandateRequest): Observable<ExternalMandate> {
    return this.patch<ExternalMandate>(body, `mandates/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un mandat externe B2B (DELETE /api/tenants/mandates/{id}/) */
  mandatesDestroy(id: string): Observable<void> {
    return this.delete<void>(`mandates/${encodeURIComponent(String(id))}`);
  }

  /** Lister les utilisateurs et habilitations RBAC (Gérant, DAF, Conseiller CGA, Comptable, Caissier, CAC) (GET /api/tenants/memberships/) */
  membershipsList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedUserMembershipList> {
    return this.get<PaginatedUserMembershipList>('memberships', { params });
  }

  /** Ajouter un collaborateur et lui attribuer un rôle RBAC sur une Organisation ou Société (POST /api/tenants/memberships/) */
  membershipsCreate(body: UserMembershipRequest): Observable<UserMembership> {
    return this.post<UserMembership>(body, 'memberships');
  }

  /** Consulter le détail d'une habilitation utilisateur RBAC (GET /api/tenants/memberships/{id}/) */
  membershipsRetrieve(id: string, params?: QueryParams): Observable<UserMembership> {
    return this.get<UserMembership>(`memberships/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour le rôle RBAC ou le périmètre d'un utilisateur (PUT /api/tenants/memberships/{id}/) */
  membershipsUpdate(id: string, body: UserMembershipRequest): Observable<UserMembership> {
    return this.put<UserMembership>(body, `memberships/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'une habilitation utilisateur (PATCH /api/tenants/memberships/{id}/) */
  membershipsPartialUpdate(id: string, body: PatchedUserMembershipRequest): Observable<UserMembership> {
    return this.patch<UserMembership>(body, `memberships/${encodeURIComponent(String(id))}`);
  }

  /** Révoquer et supprimer l'habilitation d'un utilisateur (DELETE /api/tenants/memberships/{id}/) */
  membershipsDestroy(id: string): Observable<void> {
    return this.delete<void>(`memberships/${encodeURIComponent(String(id))}`);
  }

  /** Lister les Organisations abonnées (PME, Holdings Groupes, CGA, Cabinets Comptables) (GET /api/tenants/organizations/) */
  organizationsList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedOrganizationList> {
    return this.get<PaginatedOrganizationList>('organizations', { params });
  }

  /** Enregistrer une nouvelle Organisation cliente (POST /api/tenants/organizations/) */
  organizationsCreate(body: OrganizationRequest): Observable<Organization> {
    return this.post<Organization>(body, 'organizations');
  }

  /** Consulter le détail d'une Organisation et de son abonnement actif (GET /api/tenants/organizations/{id}/) */
  organizationsRetrieve(id: string, params?: QueryParams): Observable<Organization> {
    return this.get<Organization>(`organizations/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour les coordonnées d'une Organisation (PUT /api/tenants/organizations/{id}/) */
  organizationsUpdate(id: string, body: OrganizationRequest): Observable<Organization> {
    return this.put<Organization>(body, `organizations/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'une Organisation (PATCH /api/tenants/organizations/{id}/) */
  organizationsPartialUpdate(id: string, body: PatchedOrganizationRequest): Observable<Organization> {
    return this.patch<Organization>(body, `organizations/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer une Organisation (DELETE /api/tenants/organizations/{id}/) */
  organizationsDestroy(id: string): Observable<void> {
    return this.delete<void>(`organizations/${encodeURIComponent(String(id))}`);
  }

  /** Portail Consolidé Multi-Dossiers (Holding Groupe, CGA ou Cabinet d'Expertise Comptable) (GET /api/tenants/organizations/{id}/portfolio/) */
  organizationsPortfolioRetrieve(id: string, params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>(`organizations/${encodeURIComponent(String(id))}/portfolio`, { params });
  }

  /** Souscription complète en 1 clic : Crée l'Organisation, l'Abonnement périodique, le 1er Dossier Société et l'Administrateur RBAC (POST /api/tenants/organizations/onboard/) */
  organizationsOnboardCreate(body: Readonly<Record<string, unknown>>): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, 'organizations/onboard', {
      context: new HttpContext().set(SKIP_AUTH, true),
    });
  }

  /** Catalogue des 8 Packs d'abonnement Finança (Tarifs, Quotas & Matrice des 15 Fonctionnalités) (GET /api/tenants/plans/) */
  plansList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedSubscriptionPlanList> {
    return this.get<PaginatedSubscriptionPlanList>('plans', {
      params,
      context: new HttpContext().set(SKIP_AUTH, true),
    });
  }

  /** Créer une nouvelle offre / Pack d'abonnement sur mesure (POST /api/tenants/plans/) */
  plansCreate(body: SubscriptionPlanRequest): Observable<SubscriptionPlan> {
    return this.post<SubscriptionPlan>(body, 'plans');
  }

  /** Consulter le détail d'un Pack d'abonnement (GET /api/tenants/plans/{id}/) */
  plansRetrieve(id: number | string, params?: QueryParams): Observable<SubscriptionPlan> {
    return this.get<SubscriptionPlan>(`plans/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour les tarifs, quotas ou fonctionnalités d'un Pack d'abonnement (PUT /api/tenants/plans/{id}/) */
  plansUpdate(id: number | string, body: SubscriptionPlanRequest): Observable<SubscriptionPlan> {
    return this.put<SubscriptionPlan>(body, `plans/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un Pack d'abonnement (PATCH /api/tenants/plans/{id}/) */
  plansPartialUpdate(id: number | string, body: PatchedSubscriptionPlanRequest): Observable<SubscriptionPlan> {
    return this.patch<SubscriptionPlan>(body, `plans/${encodeURIComponent(String(id))}`);
  }

  /** Désactiver ou supprimer un Pack d'abonnement (DELETE /api/tenants/plans/{id}/) */
  plansDestroy(id: number | string): Observable<void> {
    return this.delete<void>(`plans/${encodeURIComponent(String(id))}`);
  }

  /** Lister les contrats d'abonnement actifs et leur périodicité (GET /api/tenants/subscriptions/) */
  subscriptionsList(params?: { readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null } & QueryParams): Observable<PaginatedSubscriptionList> {
    return this.get<PaginatedSubscriptionList>('subscriptions', { params });
  }

  /** Créer un contrat d'abonnement pour une Organisation (POST /api/tenants/subscriptions/) */
  subscriptionsCreate(body: SubscriptionRequest): Observable<Subscription> {
    return this.post<Subscription>(body, 'subscriptions');
  }

  /** Consulter le détail d'un contrat d'abonnement (GET /api/tenants/subscriptions/{id}/) */
  subscriptionsRetrieve(id: string, params?: QueryParams): Observable<Subscription> {
    return this.get<Subscription>(`subscriptions/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour intégralement un contrat d'abonnement (PUT /api/tenants/subscriptions/{id}/) */
  subscriptionsUpdate(id: string, body: SubscriptionRequest): Observable<Subscription> {
    return this.put<Subscription>(body, `subscriptions/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un contrat d'abonnement (PATCH /api/tenants/subscriptions/{id}/) */
  subscriptionsPartialUpdate(id: string, body: PatchedSubscriptionRequest): Observable<Subscription> {
    return this.patch<Subscription>(body, `subscriptions/${encodeURIComponent(String(id))}`);
  }

  /** Résilier / supprimer un enregistrement d'abonnement (DELETE /api/tenants/subscriptions/{id}/) */
  subscriptionsDestroy(id: string): Observable<void> {
    return this.delete<void>(`subscriptions/${encodeURIComponent(String(id))}`);
  }

  /** Changer de Pack d'abonnement, de périodicité ou ajuster les quotas (dossiers/utilisateurs suppl.) en 1 clic (POST /api/tenants/subscriptions/{id}/change-plan/) */
  subscriptionsChangePlanCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<Subscription> {
    return this.post<Subscription>(body, `subscriptions/${encodeURIComponent(String(id))}/change-plan`);
  }

  /** Activer ou désactiver une fonctionnalité à la carte (Add-on) sur l'abonnement (POST /api/tenants/subscriptions/{id}/toggle-addon/) */
  subscriptionsToggleAddonCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<Subscription> {
    return this.post<Subscription>(body, `subscriptions/${encodeURIComponent(String(id))}/toggle-addon`);
  }

}
