# 02. Multi-Tenants, Abonnements & Paramétrage (`tenants`)

> Gouvernance Multi-Tenants SaaS : Organisations (Entreprises, Holdings, CGA, Cabinets), Abonnements périodiques, Dossiers Sociétés, Exercices, Journaux, Mandats externes et Habilitations RBAC.

**Nombre d'endpoints :** 67

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/tenants/branches/` | Lister les établissements, agences et succursales d'une société | `200 OK` |
| `POST` | `/api/tenants/branches/` | Créer un nouvel établissement / succursale (avec vérification FeatureKey MULTI_BRANCH) | — |
| `GET` | `/api/tenants/branches/{id}/` | Consulter le détail d'un établissement ou succursale | `200 OK` |
| `PUT` | `/api/tenants/branches/{id}/` | Mettre à jour un établissement / succursale | — |
| `PATCH` | `/api/tenants/branches/{id}/` | Mise à jour partielle d'un établissement | — |
| `DELETE` | `/api/tenants/branches/{id}/` | Supprimer un établissement / succursale | — |
| `GET` | `/api/tenants/companies/` | Lister les dossiers sociétés (Entreprises clientes) | `200 OK` |
| `POST` | `/api/tenants/companies/` | Créer un nouveau dossier société ou sous-entreprise (avec contrôle du quota d'abonnement) | — |
| `GET` | `/api/tenants/companies/{id}/` | Consulter la fiche complète d'une société (Dossier comptable) | `200 OK` |
| `PUT` | `/api/tenants/companies/{id}/` | Mettre à jour intégralement les paramètres d'une société | — |
| `PATCH` | `/api/tenants/companies/{id}/` | Mise à jour partielle des paramètres fiscaux ou juridiques d'une société | — |
| `DELETE` | `/api/tenants/companies/{id}/` | Supprimer un dossier société non mouvementé | — |
| `GET` | `/api/tenants/countries/` | Lister les pays de référence (Espace OHADA / UEMOA et partenaires) | `200 OK` |
| `GET` | `/api/tenants/countries/{id}/` | Consulter le détail d'un pays | `200 OK` |
| `GET` | `/api/tenants/currencies/` | Lister les devises de référence (ISO 4217) | `200 OK` |
| `GET` | `/api/tenants/currencies/{id}/` | Consulter le détail d'une devise | `200 OK` |
| `GET` | `/api/tenants/entitlements/` | Matrice complète des fonctionnalités débloquées, quotas temps réel, mandats CGA/Cabinet et équipe RBAC d'une société | `200 OK` |
| `GET` | `/api/tenants/fiscal-year-statuses/` | Lister les statuts d'exercice comptable | `200 OK` |
| `GET` | `/api/tenants/fiscal-year-statuses/{id}/` | Consulter le détail d'un statut d'exercice comptable | `200 OK` |
| `GET` | `/api/tenants/fiscal-years/` | Lister les exercices comptables (ouverts et clôturés) | `200 OK` |
| `POST` | `/api/tenants/fiscal-years/` | Ouvrir un nouvel exercice comptable annuel | — |
| `GET` | `/api/tenants/fiscal-years/{id}/` | Consulter le détail d'un exercice comptable | `200 OK` |
| `PUT` | `/api/tenants/fiscal-years/{id}/` | Mettre à jour un exercice comptable | — |
| `PATCH` | `/api/tenants/fiscal-years/{id}/` | Mise à jour partielle d'un exercice comptable | — |
| `DELETE` | `/api/tenants/fiscal-years/{id}/` | Supprimer un exercice comptable vierge | — |
| `GET` | `/api/tenants/journal-types/` | Lister les types de journaux comptables SYSCOHADA | `200 OK` |
| `GET` | `/api/tenants/journal-types/{id}/` | Consulter le détail d'un type de journal comptable | `200 OK` |
| `GET` | `/api/tenants/journals/` | Lister les journaux comptables auxiliaires (ACH, VTE, BQ, CA, OD, AN) | `200 OK` |
| `POST` | `/api/tenants/journals/` | Créer un nouveau journal comptable auxiliaire | — |
| `GET` | `/api/tenants/journals/{id}/` | Consulter le détail d'un journal comptable | `200 OK` |
| `PUT` | `/api/tenants/journals/{id}/` | Mettre à jour un journal comptable | — |
| `PATCH` | `/api/tenants/journals/{id}/` | Mise à jour partielle d'un journal comptable | — |
| `DELETE` | `/api/tenants/journals/{id}/` | Supprimer un journal comptable non mouvementé | — |
| `GET` | `/api/tenants/mandates/` | Lister les mandats externes B2B (CGA, Cabinets d'Expertise Comptable & Commissaires aux Comptes) | `200 OK` |
| `POST` | `/api/tenants/mandates/` | Accorder un nouveau mandat externe à un CGA, Cabinet Comptable ou Auditeur CAC | — |
| `GET` | `/api/tenants/mandates/{id}/` | Consulter le détail d'un mandat externe B2B | `200 OK` |
| `PUT` | `/api/tenants/mandates/{id}/` | Mettre à jour un mandat externe B2B | — |
| `PATCH` | `/api/tenants/mandates/{id}/` | Mise à jour partielle ou révocation d'un mandat externe | — |
| `DELETE` | `/api/tenants/mandates/{id}/` | Supprimer un mandat externe B2B | — |
| `GET` | `/api/tenants/memberships/` | Lister les utilisateurs et habilitations RBAC (Gérant, DAF, Conseiller CGA, Comptable, Caissier, CAC) | `200 OK` |
| `POST` | `/api/tenants/memberships/` | Ajouter un collaborateur et lui attribuer un rôle RBAC sur une Organisation ou Société | — |
| `GET` | `/api/tenants/memberships/{id}/` | Consulter le détail d'une habilitation utilisateur RBAC | `200 OK` |
| `PUT` | `/api/tenants/memberships/{id}/` | Mettre à jour le rôle RBAC ou le périmètre d'un utilisateur | — |
| `PATCH` | `/api/tenants/memberships/{id}/` | Mise à jour partielle d'une habilitation utilisateur | — |
| `DELETE` | `/api/tenants/memberships/{id}/` | Révoquer et supprimer l'habilitation d'un utilisateur | — |
| `GET` | `/api/tenants/organizations/` | Lister les Organisations abonnées (PME, Holdings Groupes, CGA, Cabinets Comptables) | `200 OK` |
| `POST` | `/api/tenants/organizations/` | Enregistrer une nouvelle Organisation cliente | — |
| `GET` | `/api/tenants/organizations/{id}/` | Consulter le détail d'une Organisation et de son abonnement actif | `200 OK` |
| `PUT` | `/api/tenants/organizations/{id}/` | Mettre à jour les coordonnées d'une Organisation | — |
| `PATCH` | `/api/tenants/organizations/{id}/` | Mise à jour partielle d'une Organisation | — |
| `DELETE` | `/api/tenants/organizations/{id}/` | Supprimer une Organisation | — |
| `GET` | `/api/tenants/organizations/{id}/portfolio/` | Portail Consolidé Multi-Dossiers (Holding Groupe, CGA ou Cabinet d'Expertise Comptable) | `200 OK` |
| `POST` | `/api/tenants/organizations/onboard/` | Souscription complète en 1 clic : Crée l'Organisation, l'Abonnement périodique, le 1er Dossier Société et l'Administrateur RBAC | — |
| `GET` | `/api/tenants/plans/` | Catalogue des 8 Packs d'abonnement Finança (Tarifs, Quotas & Matrice des 15 Fonctionnalités) | `200 OK` |
| `POST` | `/api/tenants/plans/` | Créer une nouvelle offre / Pack d'abonnement sur mesure | — |
| `GET` | `/api/tenants/plans/{id}/` | Consulter le détail d'un Pack d'abonnement | `200 OK` |
| `PUT` | `/api/tenants/plans/{id}/` | Mettre à jour les tarifs, quotas ou fonctionnalités d'un Pack d'abonnement | — |
| `PATCH` | `/api/tenants/plans/{id}/` | Mise à jour partielle d'un Pack d'abonnement | — |
| `DELETE` | `/api/tenants/plans/{id}/` | Désactiver ou supprimer un Pack d'abonnement | — |
| `GET` | `/api/tenants/subscriptions/` | Lister les contrats d'abonnement actifs et leur périodicité | `200 OK` |
| `POST` | `/api/tenants/subscriptions/` | Créer un contrat d'abonnement pour une Organisation | — |
| `GET` | `/api/tenants/subscriptions/{id}/` | Consulter le détail d'un contrat d'abonnement | `200 OK` |
| `PUT` | `/api/tenants/subscriptions/{id}/` | Mettre à jour intégralement un contrat d'abonnement | — |
| `PATCH` | `/api/tenants/subscriptions/{id}/` | Mise à jour partielle d'un contrat d'abonnement | — |
| `DELETE` | `/api/tenants/subscriptions/{id}/` | Résilier / supprimer un enregistrement d'abonnement | — |
| `POST` | `/api/tenants/subscriptions/{id}/change-plan/` | Changer de Pack d'abonnement, de périodicité ou ajuster les quotas (dossiers/utilisateurs suppl.) en 1 clic | — |
| `POST` | `/api/tenants/subscriptions/{id}/toggle-addon/` | Activer ou désactiver une fonctionnalité à la carte (Add-on) sur l'abonnement | — |

---

## Spécifications détaillées

### `GET /api/tenants/branches/`

**Lister les établissements, agences et succursales d'une société**

Retourne la liste des établissements (`Branch` : siège social, agences régionales, boutiques) rattachés à une société.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_branches_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedBranchList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Branch`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/branches/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=14, results=14)`

```json
{
  "count": 14,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "created_at",
    "updated_at",
    "name",
    "code",
    "city",
    "is_headquarters",
    "is_active",
    "created_by",
    "updated_by",
    "company"
  ],
  "firstResult": {
    "id": "223b6513-d06c-488f-8c97-28a62af80742",
    "created_at": "2026-11-22T16:02:35.438014Z",
    "updated_at": "2026-11-22T16:02:35.438026Z",
    "name": "Siège Social — advice CGA",
    "code": "SIEGE",
    "city": "Abidjan",
    "is_headquarters": true,
    "is_active": true,
    "created_by": 1,
    "updated_by": 1,
    "company": "29e2d2b0-1ddc-4902-8254-cf169f560c77"
  }
}
```

---

### `POST /api/tenants/branches/`

**Créer un nouvel établissement / succursale (avec vérification FeatureKey MULTI_BRANCH)**

Ajoute une nouvelle succursale ou agence à une société après vérification que l'abonnement inclut la fonctionnalité `MULTI_BRANCH` et respecte le quota `max_branches_per_company`.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_branches_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `BranchRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `name` | string | Oui | max=255 | — |
| `code` | string | Non | max=20 | — |
| `city` | string \| null | Non | max=100 | — |
| `is_headquarters` | boolean | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `Branch`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `code` | string | Non | max=20 | — |
| `city` | string \| null | Non | max=100 | — |
| `is_headquarters` | boolean | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |

---

### `GET /api/tenants/branches/{id}/`

**Consulter le détail d'un établissement ou succursale**

Retourne le code, l'adresse et le rattachement d'un établissement.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_branches_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Établissement / Site. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Branch`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `code` | string | Non | max=20 | — |
| `city` | string \| null | Non | max=100 | — |
| `is_headquarters` | boolean | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/branches/223b6513-d06c-488f-8c97-28a62af80742/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "223b6513-d06c-488f-8c97-28a62af80742",
  "created_at": "2026-11-22T16:02:35.438014Z",
  "updated_at": "2026-11-22T16:02:35.438026Z",
  "name": "Siège Social — advice CGA",
  "code": "SIEGE",
  "city": "Abidjan",
  "is_headquarters": true,
  "is_active": true,
  "created_by": 1,
  "updated_by": 1,
  "company": "29e2d2b0-1ddc-4902-8254-cf169f560c77"
}
```

---

### `PUT /api/tenants/branches/{id}/`

**Mettre à jour un établissement / succursale**

Modifie l'intitulé, le code ou la localisation d'un établissement.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_branches_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Établissement / Site. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `BranchRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `name` | string | Oui | max=255 | — |
| `code` | string | Non | max=20 | — |
| `city` | string \| null | Non | max=100 | — |
| `is_headquarters` | boolean | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Branch`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `code` | string | Non | max=20 | — |
| `city` | string \| null | Non | max=100 | — |
| `is_headquarters` | boolean | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |

---

### `PATCH /api/tenants/branches/{id}/`

**Mise à jour partielle d'un établissement**

Modifie partiellement les informations d'une succursale.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_branches_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Établissement / Site. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedBranchRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `name` | string | Non | max=255 | — |
| `code` | string | Non | max=20 | — |
| `city` | string \| null | Non | max=100 | — |
| `is_headquarters` | boolean | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Branch`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `code` | string | Non | max=20 | — |
| `city` | string \| null | Non | max=100 | — |
| `is_headquarters` | boolean | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |

---

### `DELETE /api/tenants/branches/{id}/`

**Supprimer un établissement / succursale**

Supprime un établissement secondaire non mouvementé.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_branches_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Établissement / Site. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/companies/`

**Lister les dossiers sociétés (Entreprises clientes)**

Retourne la liste des sociétés (`Company`) gérées dans le périmètre de l'organisation, avec leur pays fiscal (`CI`, `BF`, `SN`, `BJ`), régime d'imposition (`TEE`, `RME`, `RSI`, `RNI`), N° NCC/IFU et secteur d'activité.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_companies_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedCompanyList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Company`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/companies/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=14, results=14)`

```json
{
  "count": 14,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "organization",
    "organization_name",
    "organization_type",
    "name",
    "tax_number",
    "country",
    "country_code",
    "country_name",
    "currency",
    "currency_code",
    "currency_symbol",
    "tax_regime",
    "tax_regime_label",
    "business_sector",
    "business_sector_label",
    "rni_sub_category",
    "is_cga_member",
    "is_labeled_startup",
    "is_brvm_listed",
    "is_first_fiscal_year",
    "is_vat_subject",
    "is_active",
    "created_at",
    "updated_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "29e2d2b0-1ddc-4902-8254-cf169f560c77",
    "organization": "2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b",
    "organization_name": "advice CGA",
    "organization_type": "CGA",
    "name": "advice CGA",
    "tax_number": "CI-2024-0058921-B",
    "country": "CI",
    "country_code": "CI",
    "country_name": "Côte d'Ivoire",
    "currency": "XOF",
    "currency_code": "XOF",
    "currency_symbol": "FCFA",
    "tax_regime": "RSI",
    "tax_regime_label": "Régime Réel Simplifié d'Imposition (200M - 500M FCFA)",
    "business_sector": "PROFESSI
  // ... tronqué
```

---

### `POST /api/tenants/companies/`

**Créer un nouveau dossier société ou sous-entreprise (avec contrôle du quota d'abonnement)**

Ouvre un nouveau dossier comptable (`Company` : filiale de Holding, adhérent CGA ou client de Cabinet) rattaché à une `Organization`, après vérification du plafond `effective_max_companies`, et initialise automatiquement son Siège, son Exercice et ses 6 Journaux SYSCOHADA.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_companies_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `CompanyRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) \| null | Non | — | — |
| `name` | string | Oui | max=255 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `country` | string \| null | Non | — | — |
| `currency` | string \| null | Non | — | — |
| `tax_regime` | `CompanyTaxRegimeEnum` | Non | — | — |
| `business_sector` | `BusinessSectorEnum` | Non | — | — |
| `rni_sub_category` | `RniSubCategoryEnum` | Non | — | — |
| `is_cga_member` | boolean | Non | — | Réduit la TEE de 4% à 3%, l'impôt RME de 6% à 4% et ouvre droit à l'abattement au réel |
| `is_labeled_startup` | boolean | Non | — | Exonération d'IS, IMF, patente et contribution employeur pendant 3 ans en RME/RSI/RNI |
| `is_brvm_listed` | boolean | Non | — | Applique le taux réduit d'IRVM sur dividendes (10% / 12% au lieu de 15% / 17%) |
| `is_first_fiscal_year` | boolean | Non | — | Exonération d'Impôt Minimum Forfaitaire (IMF = 0 FCFA) la première année |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `Company`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) \| null | Non | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `organization_type` | string | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `country` | string \| null | Non | — | — |
| `country_code` | string | Oui | readOnly | — |
| `country_name` | string | Oui | readOnly | — |
| `currency` | string \| null | Non | — | — |
| `currency_code` | string | Oui | readOnly | — |
| `currency_symbol` | string | Oui | readOnly | — |
| `tax_regime` | `CompanyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `business_sector` | `BusinessSectorEnum` | Non | — | — |
| `business_sector_label` | string | Oui | readOnly | — |
| `rni_sub_category` | `RniSubCategoryEnum` | Non | — | — |
| `is_cga_member` | boolean | Non | — | Réduit la TEE de 4% à 3%, l'impôt RME de 6% à 4% et ouvre droit à l'abattement au réel |
| `is_labeled_startup` | boolean | Non | — | Exonération d'IS, IMF, patente et contribution employeur pendant 3 ans en RME/RSI/RNI |
| `is_brvm_listed` | boolean | Non | — | Applique le taux réduit d'IRVM sur dividendes (10% / 12% au lieu de 15% / 17%) |
| `is_first_fiscal_year` | boolean | Non | — | Exonération d'Impôt Minimum Forfaitaire (IMF = 0 FCFA) la première année |
| `is_vat_subject` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/companies/{id}/`

**Consulter la fiche complète d'une société (Dossier comptable)**

Retourne les paramètres juridiques, fiscaux et comptables d'une entreprise cliente.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_companies_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Entreprise cliente. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Company`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) \| null | Non | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `organization_type` | string | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `country` | string \| null | Non | — | — |
| `country_code` | string | Oui | readOnly | — |
| `country_name` | string | Oui | readOnly | — |
| `currency` | string \| null | Non | — | — |
| `currency_code` | string | Oui | readOnly | — |
| `currency_symbol` | string | Oui | readOnly | — |
| `tax_regime` | `CompanyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `business_sector` | `BusinessSectorEnum` | Non | — | — |
| `business_sector_label` | string | Oui | readOnly | — |
| `rni_sub_category` | `RniSubCategoryEnum` | Non | — | — |
| `is_cga_member` | boolean | Non | — | Réduit la TEE de 4% à 3%, l'impôt RME de 6% à 4% et ouvre droit à l'abattement au réel |
| `is_labeled_startup` | boolean | Non | — | Exonération d'IS, IMF, patente et contribution employeur pendant 3 ans en RME/RSI/RNI |
| `is_brvm_listed` | boolean | Non | — | Applique le taux réduit d'IRVM sur dividendes (10% / 12% au lieu de 15% / 17%) |
| `is_first_fiscal_year` | boolean | Non | — | Exonération d'Impôt Minimum Forfaitaire (IMF = 0 FCFA) la première année |
| `is_vat_subject` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/companies/29e2d2b0-1ddc-4902-8254-cf169f560c77/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "29e2d2b0-1ddc-4902-8254-cf169f560c77",
  "organization": "2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b",
  "organization_name": "advice CGA",
  "organization_type": "CGA",
  "name": "advice CGA",
  "tax_number": "CI-2024-0058921-B",
  "country": "CI",
  "country_code": "CI",
  "country_name": "Côte d'Ivoire",
  "currency": "XOF",
  "currency_code": "XOF",
  "currency_symbol": "FCFA",
  "tax_regime": "RSI",
  "tax_regime_label": "Régime Réel Simplifié d'Imposition (200M - 500M FCFA)",
  "business_sector": "PROFESSION_LIBERALE",
  "business_sector_label": "Profession Libérale, Conseil & Expertise",
  "rni_sub_category": "SERVICES",
  "is_cga_member": true,
  "is_labeled_startup": false,
  "is_brvm_listed": false
}
```

---

### `PUT /api/tenants/companies/{id}/`

**Mettre à jour intégralement les paramètres d'une société**

Modifie la raison sociale, le N° NCC/IFU, le pays fiscal, le régime d'imposition (`TEE`, `RME`, `RSI`, `RNI`), l'adhésion CGA ou le statut startup labellisée d'une société.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_companies_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Entreprise cliente. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `CompanyRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) \| null | Non | — | — |
| `name` | string | Oui | max=255 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `country` | string \| null | Non | — | — |
| `currency` | string \| null | Non | — | — |
| `tax_regime` | `CompanyTaxRegimeEnum` | Non | — | — |
| `business_sector` | `BusinessSectorEnum` | Non | — | — |
| `rni_sub_category` | `RniSubCategoryEnum` | Non | — | — |
| `is_cga_member` | boolean | Non | — | Réduit la TEE de 4% à 3%, l'impôt RME de 6% à 4% et ouvre droit à l'abattement au réel |
| `is_labeled_startup` | boolean | Non | — | Exonération d'IS, IMF, patente et contribution employeur pendant 3 ans en RME/RSI/RNI |
| `is_brvm_listed` | boolean | Non | — | Applique le taux réduit d'IRVM sur dividendes (10% / 12% au lieu de 15% / 17%) |
| `is_first_fiscal_year` | boolean | Non | — | Exonération d'Impôt Minimum Forfaitaire (IMF = 0 FCFA) la première année |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Company`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) \| null | Non | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `organization_type` | string | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `country` | string \| null | Non | — | — |
| `country_code` | string | Oui | readOnly | — |
| `country_name` | string | Oui | readOnly | — |
| `currency` | string \| null | Non | — | — |
| `currency_code` | string | Oui | readOnly | — |
| `currency_symbol` | string | Oui | readOnly | — |
| `tax_regime` | `CompanyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `business_sector` | `BusinessSectorEnum` | Non | — | — |
| `business_sector_label` | string | Oui | readOnly | — |
| `rni_sub_category` | `RniSubCategoryEnum` | Non | — | — |
| `is_cga_member` | boolean | Non | — | Réduit la TEE de 4% à 3%, l'impôt RME de 6% à 4% et ouvre droit à l'abattement au réel |
| `is_labeled_startup` | boolean | Non | — | Exonération d'IS, IMF, patente et contribution employeur pendant 3 ans en RME/RSI/RNI |
| `is_brvm_listed` | boolean | Non | — | Applique le taux réduit d'IRVM sur dividendes (10% / 12% au lieu de 15% / 17%) |
| `is_first_fiscal_year` | boolean | Non | — | Exonération d'Impôt Minimum Forfaitaire (IMF = 0 FCFA) la première année |
| `is_vat_subject` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/companies/{id}/`

**Mise à jour partielle des paramètres fiscaux ou juridiques d'une société**

Modifie un ou plusieurs champs (ex: bascule du pays fiscal `CI` ↔ `BF` ou changement de régime fiscal) sur une société.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_companies_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Entreprise cliente. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedCompanyRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) \| null | Non | — | — |
| `name` | string | Non | max=255 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `country` | string \| null | Non | — | — |
| `currency` | string \| null | Non | — | — |
| `tax_regime` | `CompanyTaxRegimeEnum` | Non | — | — |
| `business_sector` | `BusinessSectorEnum` | Non | — | — |
| `rni_sub_category` | `RniSubCategoryEnum` | Non | — | — |
| `is_cga_member` | boolean | Non | — | Réduit la TEE de 4% à 3%, l'impôt RME de 6% à 4% et ouvre droit à l'abattement au réel |
| `is_labeled_startup` | boolean | Non | — | Exonération d'IS, IMF, patente et contribution employeur pendant 3 ans en RME/RSI/RNI |
| `is_brvm_listed` | boolean | Non | — | Applique le taux réduit d'IRVM sur dividendes (10% / 12% au lieu de 15% / 17%) |
| `is_first_fiscal_year` | boolean | Non | — | Exonération d'Impôt Minimum Forfaitaire (IMF = 0 FCFA) la première année |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Company`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) \| null | Non | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `organization_type` | string | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `country` | string \| null | Non | — | — |
| `country_code` | string | Oui | readOnly | — |
| `country_name` | string | Oui | readOnly | — |
| `currency` | string \| null | Non | — | — |
| `currency_code` | string | Oui | readOnly | — |
| `currency_symbol` | string | Oui | readOnly | — |
| `tax_regime` | `CompanyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `business_sector` | `BusinessSectorEnum` | Non | — | — |
| `business_sector_label` | string | Oui | readOnly | — |
| `rni_sub_category` | `RniSubCategoryEnum` | Non | — | — |
| `is_cga_member` | boolean | Non | — | Réduit la TEE de 4% à 3%, l'impôt RME de 6% à 4% et ouvre droit à l'abattement au réel |
| `is_labeled_startup` | boolean | Non | — | Exonération d'IS, IMF, patente et contribution employeur pendant 3 ans en RME/RSI/RNI |
| `is_brvm_listed` | boolean | Non | — | Applique le taux réduit d'IRVM sur dividendes (10% / 12% au lieu de 15% / 17%) |
| `is_first_fiscal_year` | boolean | Non | — | Exonération d'Impôt Minimum Forfaitaire (IMF = 0 FCFA) la première année |
| `is_vat_subject` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/companies/{id}/`

**Supprimer un dossier société non mouvementé**

Supprime un dossier société ne comportant aucune écriture comptable verrouillée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_companies_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Entreprise cliente. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/countries/`

**Lister les pays de référence (Espace OHADA / UEMOA et partenaires)**

Retourne la liste des États membres de l'OHADA (`CI` Côte d'Ivoire par défaut, `BF` Burkina Faso, `SN` Sénégal, `BJ` Bénin, etc.) avec leur devise par défaut et code ISO.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_countries_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedCountryList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Country`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/countries/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=15, results=15)`

```json
{
  "count": 15,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "code",
    "name",
    "currency",
    "currency_symbol",
    "currency_name",
    "region",
    "vat_standard_rate",
    "tax_id_label",
    "phone_prefix",
    "is_active"
  ],
  "firstResult": {
    "id": 2,
    "code": "BJ",
    "name": "Bénin",
    "currency": "XOF",
    "currency_symbol": "FCFA",
    "currency_name": "Franc CFA (BCEAO - UEMOA)",
    "region": "UEMOA",
    "vat_standard_rate": "18.00",
    "tax_id_label": "N° IFU",
    "phone_prefix": "+229",
    "is_active": true
  }
}
```

---

### `GET /api/tenants/countries/{id}/`

**Consulter le détail d'un pays**

Retourne les informations de référence d'un pays et sa devise officielle.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_countries_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Pays. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Country`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=2 | — |
| `name` | string | Oui | max=100 | — |
| `currency` | string | Oui | — | — |
| `currency_symbol` | string | Oui | readOnly | — |
| `currency_name` | string | Oui | readOnly | — |
| `region` | string | Non | max=30 | — |
| `vat_standard_rate` | string (decimal) | Non | — | — |
| `tax_id_label` | string | Non | max=60 | — |
| `phone_prefix` | string \| null | Non | max=10 | — |
| `is_active` | boolean | Non | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/countries/2/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": 2,
  "code": "BJ",
  "name": "Bénin",
  "currency": "XOF",
  "currency_symbol": "FCFA",
  "currency_name": "Franc CFA (BCEAO - UEMOA)",
  "region": "UEMOA",
  "vat_standard_rate": "18.00",
  "tax_id_label": "N° IFU",
  "phone_prefix": "+229",
  "is_active": true
}
```

---

### `GET /api/tenants/currencies/`

**Lister les devises de référence (ISO 4217)**

Retourne les devises monétaires activées dans l'ERP (ex: `XOF` Franc CFA BCEAO, `XAF` Franc CFA BEAC, `EUR`, `USD`) avec leur symbole et précision décimale.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_currencies_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedCurrencyList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Currency`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/currencies/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=5, results=5)`

```json
{
  "count": 5,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "code",
    "name",
    "symbol",
    "decimal_places",
    "is_active"
  ],
  "firstResult": {
    "id": 4,
    "code": "EUR",
    "name": "Euro",
    "symbol": "€",
    "decimal_places": 2,
    "is_active": true
  }
}
```

---

### `GET /api/tenants/currencies/{id}/`

**Consulter le détail d'une devise**

Retourne les propriétés d'une devise identifiée par son code ISO 4217.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_currencies_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Devise. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Currency`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=3 | — |
| `name` | string | Oui | max=100 | — |
| `symbol` | string | Non | max=10 | — |
| `decimal_places` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/currencies/4/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": 4,
  "code": "EUR",
  "name": "Euro",
  "symbol": "€",
  "decimal_places": 2,
  "is_active": true
}
```

---

### `GET /api/tenants/entitlements/`

**Matrice complète des fonctionnalités débloquées, quotas temps réel, mandats CGA/Cabinet et équipe RBAC d'une société**

Calcule et retourne en un seul appel l'état complet des droits SaaS (`Entitlements`) de la société active :
- État du contrat d'abonnement (`ACTIVE`, `PAST_DUE`, `EXPIRED`) et mode lecture seule éventuel.
- Matrice booléenne et détaillée des **15 `FeatureKeys`** (débloquées par le pack, ajoutées en add-on ou verrouillées).
- Jauges de consommation des quotas en temps réel (dossiers sociétés, succursales, utilisateurs, scans OCR mensuels).
- Liste des mandats externes actifs (`ExternalMandate`) et des membres RBAC (`UserMembership`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_entitlements_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/tenants/entitlements/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, tax_regime, business_sector, is_cga_member}",
  "organization": "{keys: id, name, org_type, org_type_label}",
  "subscription": "{keys: id, plan_code, plan_name, billing_cycle, billing_cycle_label, status, status_label, is_write_allowed, start_date, current_period_end}",
  "quotas": "{keys: companies, branches_for_company, users, monthly_ocr_scans, monthly_invoices}",
  "features_map": "{keys: SALES_INVOICING, TREASURY_BASIC, BANK_RECONCILIATION, OCR_SMART_INGEST, DOUBLE_ENTRY_LEDGER, VAT_DECLARATION, WITHHOLDING_TAX_4478, PAYROLL_ITS_CNPS, FINANCIAL_STATEMENTS, TAX_PACKAGE_EXPORT}",
  "features_list": "[Array(15)]",
  "external_mandates": "[Array(0)]",
  "team_members": "[Array(1)]",
  "branches_list": "[Array(0)]"
}
```

---

### `GET /api/tenants/fiscal-year-statuses/`

**Lister les statuts d'exercice comptable**

Retourne les états possibles d'un exercice fiscal (`OUVERT`, `EN_CLOTURE`, `CLOTURE`) avec leurs libellés et règles de verrouillage.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_year_statuses_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedFiscalYearStatusList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`FiscalYearStatus`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/fiscal-year-statuses/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=3, results=3)`

```json
{
  "count": 3,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "code",
    "label",
    "description",
    "order",
    "is_closed"
  ],
  "firstResult": {
    "id": 1,
    "code": "OUVERT",
    "label": "En cours / Ouvert",
    "description": "Exercice comptable ouvert aux opérations courantes",
    "order": 1,
    "is_closed": false
  }
}
```

---

### `GET /api/tenants/fiscal-year-statuses/{id}/`

**Consulter le détail d'un statut d'exercice comptable**

Retourne la définition d'un statut d'exercice comptable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_year_statuses_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Statut d'exercice. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `FiscalYearStatus`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=30 | — |
| `label` | string | Oui | max=100 | — |
| `description` | string \| null | Non | — | — |
| `order` | integer | Non | min=0, max=32767 | — |
| `is_closed` | boolean | Non | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/fiscal-year-statuses/1/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": 1,
  "code": "OUVERT",
  "label": "En cours / Ouvert",
  "description": "Exercice comptable ouvert aux opérations courantes",
  "order": 1,
  "is_closed": false
}
```

---

### `GET /api/tenants/fiscal-years/`

**Lister les exercices comptables (ouverts et clôturés)**

Retourne les exercices fiscaux (`FiscalYear`) des sociétés avec leurs dates d'ouverture (`01/01`) et de clôture (`31/12`) ainsi que leur état (`is_closed`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_years_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedFiscalYearList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`FiscalYear`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/fiscal-years/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=14, results=14)`

```json
{
  "count": 14,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "name",
    "start_date",
    "end_date",
    "status",
    "status_code",
    "status_label",
    "is_closed",
    "closed_at",
    "created_at",
    "updated_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "84221eb4-8263-4064-9bf1-ef24341927dc",
    "company": "db471423-d9cf-460c-9172-7d8898640699",
    "name": "Exercice 2026",
    "start_date": "2026-01-01",
    "end_date": "2026-12-31",
    "status": 1,
    "status_code": "OUVERT",
    "status_label": "En cours / Ouvert",
    "is_closed": false,
    "closed_at": null,
    "created_at": "2026-11-23T05:00:23.232669Z",
    "updated_at": "2026-11-23T05:00:23.232681Z",
    "created_by": 1,
    "updated_by": 1
  }
}
```

---

### `POST /api/tenants/fiscal-years/`

**Ouvrir un nouvel exercice comptable annuel**

Crée un nouvel exercice comptable pour une société (ex: `Exercice 2026` du `01/01/2026` au `31/12/2026`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_years_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `FiscalYearRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=60 | ex: 'Exercice 2026' |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `status` | integer | Oui | — | — |
| `is_closed` | boolean | Non | — | Verrouille définitivement toute saisie ou modification sur l'exercice |
| `closed_at` | string (date-time) \| null | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `FiscalYear`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=60 | ex: 'Exercice 2026' |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `status` | integer | Oui | — | — |
| `status_code` | string | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `is_closed` | boolean | Non | — | Verrouille définitivement toute saisie ou modification sur l'exercice |
| `closed_at` | string (date-time) \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/fiscal-years/{id}/`

**Consulter le détail d'un exercice comptable**

Retourne les dates de période et le statut d'ouverture ou de clôture d'un exercice comptable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_years_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Exercice comptable. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `FiscalYear`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=60 | ex: 'Exercice 2026' |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `status` | integer | Oui | — | — |
| `status_code` | string | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `is_closed` | boolean | Non | — | Verrouille définitivement toute saisie ou modification sur l'exercice |
| `closed_at` | string (date-time) \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/fiscal-years/84221eb4-8263-4064-9bf1-ef24341927dc/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "84221eb4-8263-4064-9bf1-ef24341927dc",
  "company": "db471423-d9cf-460c-9172-7d8898640699",
  "name": "Exercice 2026",
  "start_date": "2026-01-01",
  "end_date": "2026-12-31",
  "status": 1,
  "status_code": "OUVERT",
  "status_label": "En cours / Ouvert",
  "is_closed": false,
  "closed_at": null,
  "created_at": "2026-11-23T05:00:23.232669Z",
  "updated_at": "2026-11-23T05:00:23.232681Z",
  "created_by": 1,
  "updated_by": 1
}
```

---

### `PUT /api/tenants/fiscal-years/{id}/`

**Mettre à jour un exercice comptable**

Modifie les dates ou l'intitulé d'un exercice comptable non clôturé.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_years_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Exercice comptable. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `FiscalYearRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=60 | ex: 'Exercice 2026' |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `status` | integer | Oui | — | — |
| `is_closed` | boolean | Non | — | Verrouille définitivement toute saisie ou modification sur l'exercice |
| `closed_at` | string (date-time) \| null | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `FiscalYear`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=60 | ex: 'Exercice 2026' |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `status` | integer | Oui | — | — |
| `status_code` | string | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `is_closed` | boolean | Non | — | Verrouille définitivement toute saisie ou modification sur l'exercice |
| `closed_at` | string (date-time) \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/fiscal-years/{id}/`

**Mise à jour partielle d'un exercice comptable**

Modifie partiellement un exercice comptable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_years_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Exercice comptable. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedFiscalYearRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `name` | string | Non | max=60 | ex: 'Exercice 2026' |
| `start_date` | string (date) | Non | — | — |
| `end_date` | string (date) | Non | — | — |
| `status` | integer | Non | — | — |
| `is_closed` | boolean | Non | — | Verrouille définitivement toute saisie ou modification sur l'exercice |
| `closed_at` | string (date-time) \| null | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `FiscalYear`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=60 | ex: 'Exercice 2026' |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `status` | integer | Oui | — | — |
| `status_code` | string | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `is_closed` | boolean | Non | — | Verrouille définitivement toute saisie ou modification sur l'exercice |
| `closed_at` | string (date-time) \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/fiscal-years/{id}/`

**Supprimer un exercice comptable vierge**

Supprime un exercice comptable ne contenant aucune pièce comptable enregistrée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_fiscal_years_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Exercice comptable. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/journal-types/`

**Lister les types de journaux comptables SYSCOHADA**

Retourne la typologie normalisée des journaux auxiliaires : Achats (`ACH`), Ventes (`VTE`), Trésorerie Banque (`BQ`), Caisse (`CA`), Opérations Diverses (`OD`) et Report à Nouveau (`AN`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journal_types_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedJournalTypeList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`JournalType`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/journal-types/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=6, results=6)`

```json
{
  "count": 6,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "code",
    "name",
    "description",
    "is_financial",
    "order"
  ],
  "firstResult": {
    "id": 1,
    "code": "ACHATS",
    "name": "Journal des Achats",
    "description": "Factures d'achat et avoirs fournisseurs",
    "is_financial": false,
    "order": 1
  }
}
```

---

### `GET /api/tenants/journal-types/{id}/`

**Consulter le détail d'un type de journal comptable**

Retourne les caractéristiques d'un type de journal comptable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journal_types_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Type de journal. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JournalType`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=20 | — |
| `name` | string | Oui | max=100 | — |
| `description` | string \| null | Non | — | — |
| `is_financial` | boolean | Non | — | — |
| `order` | integer | Non | min=0, max=32767 | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/journal-types/1/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": 1,
  "code": "ACHATS",
  "name": "Journal des Achats",
  "description": "Factures d'achat et avoirs fournisseurs",
  "is_financial": false,
  "order": 1
}
```

---

### `GET /api/tenants/journals/`

**Lister les journaux comptables auxiliaires (ACH, VTE, BQ, CA, OD, AN)**

Retourne les journaux comptables ouverts pour la société : Achats (`ACH`), Ventes (`VTE`), Banques (`BQ`), Caisse (`CA`), Opérations Diverses (`OD`) et Report à Nouveau (`AN`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journals_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedJournalList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Journal`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/journals/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=86, results=50)`

```json
{
  "count": 86,
  "next": "http://localhost:8000/api/tenants/journals/?page=2",
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "code",
    "name",
    "journal_type",
    "journal_type_code",
    "journal_type_name",
    "is_financial",
    "is_active",
    "created_at",
    "updated_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "8c9db63b-2f49-4611-8798-62bc48a6ef30",
    "company": "789b2ee4-fd02-4752-95d3-7196f3fe22a3",
    "code": "ACH",
    "name": "Journal des Achats",
    "journal_type": 1,
    "journal_type_code": "ACHATS",
    "journal_type_name": "Journal des Achats",
    "is_financial": false,
    "is_active": true,
    "created_at": "2026-11-22T05:44:44.761540Z",
    "updated_at": "2026-11-22T05:44:44.761551Z",
    "created_by": 1,
    "updated_by": 1
  }
}
```

---

### `POST /api/tenants/journals/`

**Créer un nouveau journal comptable auxiliaire**

Ajoute un journal comptable supplémentaire (ex: second journal de banque `BQ2` ou journal de paie `ODP`) pour une société.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journals_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JournalRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `code` | string | Oui | max=10 | — |
| `name` | string | Oui | max=150 | — |
| `journal_type` | integer | Oui | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `Journal`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `code` | string | Oui | max=10 | — |
| `name` | string | Oui | max=150 | — |
| `journal_type` | integer | Oui | — | — |
| `journal_type_code` | string | Oui | readOnly | — |
| `journal_type_name` | string | Oui | readOnly | — |
| `is_financial` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/journals/{id}/`

**Consulter le détail d'un journal comptable**

Retourne le code, l'intitulé et le type d'un journal comptable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journals_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Journal comptable. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Journal`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `code` | string | Oui | max=10 | — |
| `name` | string | Oui | max=150 | — |
| `journal_type` | integer | Oui | — | — |
| `journal_type_code` | string | Oui | readOnly | — |
| `journal_type_name` | string | Oui | readOnly | — |
| `is_financial` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/journals/8c9db63b-2f49-4611-8798-62bc48a6ef30/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "8c9db63b-2f49-4611-8798-62bc48a6ef30",
  "company": "789b2ee4-fd02-4752-95d3-7196f3fe22a3",
  "code": "ACH",
  "name": "Journal des Achats",
  "journal_type": 1,
  "journal_type_code": "ACHATS",
  "journal_type_name": "Journal des Achats",
  "is_financial": false,
  "is_active": true,
  "created_at": "2026-11-22T05:44:44.761540Z",
  "updated_at": "2026-11-22T05:44:44.761551Z",
  "created_by": 1,
  "updated_by": 1
}
```

---

### `PUT /api/tenants/journals/{id}/`

**Mettre à jour un journal comptable**

Modifie l'intitulé ou le rattachement d'un journal comptable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journals_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Journal comptable. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JournalRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `code` | string | Oui | max=10 | — |
| `name` | string | Oui | max=150 | — |
| `journal_type` | integer | Oui | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Journal`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `code` | string | Oui | max=10 | — |
| `name` | string | Oui | max=150 | — |
| `journal_type` | integer | Oui | — | — |
| `journal_type_code` | string | Oui | readOnly | — |
| `journal_type_name` | string | Oui | readOnly | — |
| `is_financial` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/journals/{id}/`

**Mise à jour partielle d'un journal comptable**

Modifie partiellement un journal comptable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journals_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Journal comptable. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedJournalRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `code` | string | Non | max=10 | — |
| `name` | string | Non | max=150 | — |
| `journal_type` | integer | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Journal`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `code` | string | Oui | max=10 | — |
| `name` | string | Oui | max=150 | — |
| `journal_type` | integer | Oui | — | — |
| `journal_type_code` | string | Oui | readOnly | — |
| `journal_type_name` | string | Oui | readOnly | — |
| `is_financial` | boolean | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/journals/{id}/`

**Supprimer un journal comptable non mouvementé**

Supprime un journal comptable ne comportant aucune écriture.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_journals_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Journal comptable. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/mandates/`

**Lister les mandats externes B2B (CGA, Cabinets d'Expertise Comptable & Commissaires aux Comptes)**

Retourne les mandats de supervision ou d'audit (`ExternalMandate`) accordés par une entreprise cliente à un Centre de Gestion Agréé (visa CGA), un Cabinet d'Expertise Comptable ou un Commissaire aux Comptes (accès lecture seule certifié).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_mandates_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedExternalMandateList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`ExternalMandate`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/mandates/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=2, results=2)`

```json
{
  "count": 2,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "company_name",
    "partner_organization",
    "partner_organization_name",
    "partner_organization_type",
    "mandate_type",
    "mandate_type_label",
    "can_post_entries",
    "can_close_fiscal_year",
    "start_date",
    "end_date",
    "is_active",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "2aa7585a-2ae8-4e6c-ba28-8c6abc44c043",
    "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
    "company_name": "Di-Tech SARL",
    "partner_organization": "6f26fe35-c812-47d8-a06c-85d3302e948a",
    "partner_organization_name": "CGA Abidjan Entreprendre (Centre de Gestion Agréé)",
    "partner_organization_type": "CGA",
    "mandate_type": "MANDAT_CGA",
    "mandate_type_label": "Adhésion & Supervision Centre de Gestion Agréé (CGA)",
    "can_post_entries": true,
    "can_close_fiscal_year": false,
    "start_date": "2026-01-01",
    "end_date": null,
    "is_active": true,
    "created_by": 1,
    "updated_by": 1
  }
}
```

---

### `POST /api/tenants/mandates/`

**Accorder un nouveau mandat externe à un CGA, Cabinet Comptable ou Auditeur CAC**

Autorise une organisation partenaire (`partner_organization`) à accéder au dossier comptable de la société selon le type de mission défini (tenue/révision avec écriture ou audit légal CAC en lecture seule stricte).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_mandates_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `ExternalMandateRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `partner_organization` | string (uuid) | Oui | — | — |
| `mandate_type` | `MandateTypeEnum` | Non | default="MANDAT_CGA" | — |
| `can_post_entries` | boolean | Non | — | — |
| `can_close_fiscal_year` | boolean | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) \| null | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `ExternalMandate`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `company_name` | string | Oui | readOnly | — |
| `partner_organization` | string (uuid) | Oui | — | — |
| `partner_organization_name` | string | Oui | readOnly | — |
| `partner_organization_type` | string | Oui | readOnly | — |
| `mandate_type` | `MandateTypeEnum` | Non | default="MANDAT_CGA" | — |
| `mandate_type_label` | string | Oui | readOnly | — |
| `can_post_entries` | boolean | Non | — | — |
| `can_close_fiscal_year` | boolean | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) \| null | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/mandates/{id}/`

**Consulter le détail d'un mandat externe B2B**

Retourne le périmètre d'habilitation (`CGA_SUPERVISION`, `ACCOUNTING_MISSION`, `STATUTORY_AUDIT_CAC`), la période de validité et les droits d'accès d'un mandat externe.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_mandates_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Mandat CGA / Expert-Comptable / CAC. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `ExternalMandate`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `company_name` | string | Oui | readOnly | — |
| `partner_organization` | string (uuid) | Oui | — | — |
| `partner_organization_name` | string | Oui | readOnly | — |
| `partner_organization_type` | string | Oui | readOnly | — |
| `mandate_type` | `MandateTypeEnum` | Non | default="MANDAT_CGA" | — |
| `mandate_type_label` | string | Oui | readOnly | — |
| `can_post_entries` | boolean | Non | — | — |
| `can_close_fiscal_year` | boolean | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) \| null | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/mandates/2aa7585a-2ae8-4e6c-ba28-8c6abc44c043/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "2aa7585a-2ae8-4e6c-ba28-8c6abc44c043",
  "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
  "company_name": "Di-Tech SARL",
  "partner_organization": "6f26fe35-c812-47d8-a06c-85d3302e948a",
  "partner_organization_name": "CGA Abidjan Entreprendre (Centre de Gestion Agréé)",
  "partner_organization_type": "CGA",
  "mandate_type": "MANDAT_CGA",
  "mandate_type_label": "Adhésion & Supervision Centre de Gestion Agréé (CGA)",
  "can_post_entries": true,
  "can_close_fiscal_year": false,
  "start_date": "2026-01-01",
  "end_date": null,
  "is_active": true,
  "created_by": 1,
  "updated_by": 1
}
```

---

### `PUT /api/tenants/mandates/{id}/`

**Mettre à jour un mandat externe B2B**

Modifie le type de mission, les dates de validité ou le statut actif d'un mandat externe.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_mandates_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Mandat CGA / Expert-Comptable / CAC. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `ExternalMandateRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `partner_organization` | string (uuid) | Oui | — | — |
| `mandate_type` | `MandateTypeEnum` | Non | default="MANDAT_CGA" | — |
| `can_post_entries` | boolean | Non | — | — |
| `can_close_fiscal_year` | boolean | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) \| null | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `ExternalMandate`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `company_name` | string | Oui | readOnly | — |
| `partner_organization` | string (uuid) | Oui | — | — |
| `partner_organization_name` | string | Oui | readOnly | — |
| `partner_organization_type` | string | Oui | readOnly | — |
| `mandate_type` | `MandateTypeEnum` | Non | default="MANDAT_CGA" | — |
| `mandate_type_label` | string | Oui | readOnly | — |
| `can_post_entries` | boolean | Non | — | — |
| `can_close_fiscal_year` | boolean | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) \| null | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/mandates/{id}/`

**Mise à jour partielle ou révocation d'un mandat externe**

Permet notamment d'activer/désactiver (`is_active`) ou de prolonger un mandat externe.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_mandates_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Mandat CGA / Expert-Comptable / CAC. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedExternalMandateRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `partner_organization` | string (uuid) | Non | — | — |
| `mandate_type` | `MandateTypeEnum` | Non | default="MANDAT_CGA" | — |
| `can_post_entries` | boolean | Non | — | — |
| `can_close_fiscal_year` | boolean | Non | — | — |
| `start_date` | string (date) | Non | — | — |
| `end_date` | string (date) \| null | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `ExternalMandate`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `company_name` | string | Oui | readOnly | — |
| `partner_organization` | string (uuid) | Oui | — | — |
| `partner_organization_name` | string | Oui | readOnly | — |
| `partner_organization_type` | string | Oui | readOnly | — |
| `mandate_type` | `MandateTypeEnum` | Non | default="MANDAT_CGA" | — |
| `mandate_type_label` | string | Oui | readOnly | — |
| `can_post_entries` | boolean | Non | — | — |
| `can_close_fiscal_year` | boolean | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) \| null | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/mandates/{id}/`

**Supprimer un mandat externe B2B**

Révoque et supprime définitivement un mandat d'accès externe.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_mandates_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Mandat CGA / Expert-Comptable / CAC. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/memberships/`

**Lister les utilisateurs et habilitations RBAC (Gérant, DAF, Conseiller CGA, Comptable, Caissier, CAC)**

Retourne la matrice des membres (`UserMembership`) rattachés aux organisations, sociétés ou succursales avec leur rôle RBAC et leurs permissions associées.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_memberships_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedUserMembershipList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`UserMembership`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/memberships/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=19, results=19)`

```json
{
  "count": 19,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "organization",
    "organization_name",
    "company",
    "branch",
    "full_name",
    "email",
    "role",
    "role_label",
    "is_active",
    "created_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "a16ca22b-9e97-4f6d-9985-cbfe760164ad",
    "organization": "2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b",
    "organization_name": "advice CGA",
    "company": null,
    "branch": null,
    "full_name": "Bamba masseni",
    "email": "ibamba340@gmail.com",
    "role": "CONSEILLER_CGA_COLLABORATEUR",
    "role_label": "Conseiller Fiscal CGA / Collaborateur Cabinet",
    "is_active": true,
    "created_at": "2026-11-22T16:02:35.462949Z",
    "created_by": 1,
    "updated_by": 1
  }
}
```

---

### `POST /api/tenants/memberships/`

**Ajouter un collaborateur et lui attribuer un rôle RBAC sur une Organisation ou Société**

Crée une nouvelle habilitation utilisateur (`ORG_OWNER`, `GROUP_CFO`, `CHIEF_ACCOUNTANT`, `ACCOUNTANT_CLERK`, `CASHIER`, `CGA_ADVISOR`, `EXTERNAL_AUDITOR`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_memberships_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `UserMembershipRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) | Oui | — | — |
| `company` | string (uuid) \| null | Non | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `full_name` | string | Oui | max=150 | — |
| `email` | string (email) | Oui | max=254 | — |
| `role` | `RoleEnum` | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `UserMembership`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `company` | string (uuid) \| null | Non | — | — |
| `company_name` | string | Oui | readOnly | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `branch_name` | string | Oui | readOnly | — |
| `full_name` | string | Oui | max=150 | — |
| `email` | string (email) | Oui | max=254 | — |
| `role` | `RoleEnum` | Non | — | — |
| `role_label` | string | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/memberships/{id}/`

**Consulter le détail d'une habilitation utilisateur RBAC**

Retourne le rôle, le périmètre d'accès (Organisation entière, Société unique ou Succursale) et le statut d'un collaborateur.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_memberships_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Utilisateur & Habilitation RBAC. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `UserMembership`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `company` | string (uuid) \| null | Non | — | — |
| `company_name` | string | Oui | readOnly | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `branch_name` | string | Oui | readOnly | — |
| `full_name` | string | Oui | max=150 | — |
| `email` | string (email) | Oui | max=254 | — |
| `role` | `RoleEnum` | Non | — | — |
| `role_label` | string | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/memberships/a16ca22b-9e97-4f6d-9985-cbfe760164ad/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "a16ca22b-9e97-4f6d-9985-cbfe760164ad",
  "organization": "2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b",
  "organization_name": "advice CGA",
  "company": null,
  "branch": null,
  "full_name": "Bamba masseni",
  "email": "ibamba340@gmail.com",
  "role": "CONSEILLER_CGA_COLLABORATEUR",
  "role_label": "Conseiller Fiscal CGA / Collaborateur Cabinet",
  "is_active": true,
  "created_at": "2026-11-22T16:02:35.462949Z",
  "created_by": 1,
  "updated_by": 1
}
```

---

### `PUT /api/tenants/memberships/{id}/`

**Mettre à jour le rôle RBAC ou le périmètre d'un utilisateur**

Modifie intégralement l'habilitation d'un utilisateur.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_memberships_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Utilisateur & Habilitation RBAC. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `UserMembershipRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) | Oui | — | — |
| `company` | string (uuid) \| null | Non | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `full_name` | string | Oui | max=150 | — |
| `email` | string (email) | Oui | max=254 | — |
| `role` | `RoleEnum` | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `UserMembership`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `company` | string (uuid) \| null | Non | — | — |
| `company_name` | string | Oui | readOnly | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `branch_name` | string | Oui | readOnly | — |
| `full_name` | string | Oui | max=150 | — |
| `email` | string (email) | Oui | max=254 | — |
| `role` | `RoleEnum` | Non | — | — |
| `role_label` | string | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/memberships/{id}/`

**Mise à jour partielle d'une habilitation utilisateur**

Change le rôle ou active/désactive l'accès d'un collaborateur.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_memberships_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Utilisateur & Habilitation RBAC. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedUserMembershipRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) | Non | — | — |
| `company` | string (uuid) \| null | Non | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `full_name` | string | Non | max=150 | — |
| `email` | string (email) | Non | max=254 | — |
| `role` | `RoleEnum` | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `UserMembership`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `company` | string (uuid) \| null | Non | — | — |
| `company_name` | string | Oui | readOnly | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `branch_name` | string | Oui | readOnly | — |
| `full_name` | string | Oui | max=150 | — |
| `email` | string (email) | Oui | max=254 | — |
| `role` | `RoleEnum` | Non | — | — |
| `role_label` | string | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/memberships/{id}/`

**Révoquer et supprimer l'habilitation d'un utilisateur**

Supprime le rattachement RBAC d'un utilisateur.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_memberships_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Utilisateur & Habilitation RBAC. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/organizations/`

**Lister les Organisations abonnées (PME, Holdings Groupes, CGA, Cabinets Comptables)**

Retourne les entités clientes abonnées (`SINGLE_COMPANY`, `CORPORATE_GROUP`, `CGA`, `ACCOUNTING_FIRM`) avec leur contrat d'abonnement actif et le nombre de dossiers sociétés rattachés.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedOrganizationList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Organization`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/organizations/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=15, results=15)`

```json
{
  "count": 15,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "name",
    "org_type",
    "org_type_label",
    "registration_number",
    "tax_number",
    "billing_email",
    "billing_phone",
    "country",
    "companies_count",
    "mandates_count",
    "subscription_detail",
    "is_active",
    "created_at",
    "updated_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b",
    "name": "advice CGA",
    "org_type": "CGA",
    "org_type_label": "Centre de Gestion Agréé (Portail Multi-Adhérents TEE/RME/RSI)",
    "registration_number": "CI-02-2024-B13-00245",
    "tax_number": "CI-2024-0058921-B",
    "billing_email": "ibamba340@gmail.com",
    "billing_phone": "+33667216661",
    "country": "CI",
    "companies_count": 3,
    "mandates_count": 0,
    "subscription_detail": {
      "id": "4d951def-ac38-4bed-afb0-bf74b0ed6555",
      "organization": "2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b",
      "organization_name": "advice CGA",
      "plan": 6,
      "plan_code": "PACK_CGA_50",
      "plan_name": "Pack Partenaire CGA — 50 Dossiers Adhérents",
      "billing_cycle": "MENSUEL",
      "billing
  // ... tronqué
```

---

### `POST /api/tenants/organizations/`

**Enregistrer une nouvelle Organisation cliente**

Crée une entité `Organization` (pour une souscription complète en 1 clic incluant l'abonnement, la 1ère société, l'exercice et l'administrateur RBAC, utiliser `POST /api/tenants/organizations/onboard/`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `OrganizationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `name` | string | Oui | max=255 | — |
| `org_type` | `OrgTypeEnum` | Non | — | — |
| `registration_number` | string \| null | Non | max=80 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `billing_email` | string (email) \| string | Non | — | — |
| `billing_phone` | string \| null | Non | max=40 | — |
| `country` | string | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `Organization`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `org_type` | `OrgTypeEnum` | Non | — | — |
| `org_type_label` | string | Oui | readOnly | — |
| `registration_number` | string \| null | Non | max=80 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `billing_email` | string (email) \| string | Non | — | — |
| `billing_phone` | string \| null | Non | max=40 | — |
| `country` | string | Non | — | — |
| `companies_count` | integer | Oui | readOnly | — |
| `mandates_count` | integer | Oui | readOnly | — |
| `subscription_detail` | `Subscription` | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/organizations/{id}/`

**Consulter le détail d'une Organisation et de son abonnement actif**

Retourne les informations légales de l'organisation, son contrat d'abonnement et ses quotas consommés.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Organisation abonnée (PME, Groupe, CGA, Cabinet). |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Organization`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `org_type` | `OrgTypeEnum` | Non | — | — |
| `org_type_label` | string | Oui | readOnly | — |
| `registration_number` | string \| null | Non | max=80 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `billing_email` | string (email) \| string | Non | — | — |
| `billing_phone` | string \| null | Non | max=40 | — |
| `country` | string | Non | — | — |
| `companies_count` | integer | Oui | readOnly | — |
| `mandates_count` | integer | Oui | readOnly | — |
| `subscription_detail` | `Subscription` | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/organizations/2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b",
  "name": "advice CGA",
  "org_type": "CGA",
  "org_type_label": "Centre de Gestion Agréé (Portail Multi-Adhérents TEE/RME/RSI)",
  "registration_number": "CI-02-2024-B13-00245",
  "tax_number": "CI-2024-0058921-B",
  "billing_email": "ibamba340@gmail.com",
  "billing_phone": "+33667216661",
  "country": "CI",
  "companies_count": 3,
  "mandates_count": 0,
  "subscription_detail": "{keys: id, organization, organization_name, plan, plan_code, plan_name, billing_cycle, billing_cycle_label, status, status_label}",
  "is_active": true,
  "created_at": "2026-11-22T16:02:35.430016Z",
  "updated_at": "2026-11-22T16:02:35.430029Z",
  "created_by": 1,
  "updated_by": 1
}
```

---

### `PUT /api/tenants/organizations/{id}/`

**Mettre à jour les coordonnées d'une Organisation**

Modifie la dénomination, le N° RCCM/NCC ou les coordonnées de facturation d'une organisation.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Organisation abonnée (PME, Groupe, CGA, Cabinet). |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `OrganizationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `name` | string | Oui | max=255 | — |
| `org_type` | `OrgTypeEnum` | Non | — | — |
| `registration_number` | string \| null | Non | max=80 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `billing_email` | string (email) \| string | Non | — | — |
| `billing_phone` | string \| null | Non | max=40 | — |
| `country` | string | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Organization`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `org_type` | `OrgTypeEnum` | Non | — | — |
| `org_type_label` | string | Oui | readOnly | — |
| `registration_number` | string \| null | Non | max=80 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `billing_email` | string (email) \| string | Non | — | — |
| `billing_phone` | string \| null | Non | max=40 | — |
| `country` | string | Non | — | — |
| `companies_count` | integer | Oui | readOnly | — |
| `mandates_count` | integer | Oui | readOnly | — |
| `subscription_detail` | `Subscription` | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/organizations/{id}/`

**Mise à jour partielle d'une Organisation**

Modifie partiellement une organisation.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Organisation abonnée (PME, Groupe, CGA, Cabinet). |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedOrganizationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `name` | string | Non | max=255 | — |
| `org_type` | `OrgTypeEnum` | Non | — | — |
| `registration_number` | string \| null | Non | max=80 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `billing_email` | string (email) \| string | Non | — | — |
| `billing_phone` | string \| null | Non | max=40 | — |
| `country` | string | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Organization`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `name` | string | Oui | max=255 | — |
| `org_type` | `OrgTypeEnum` | Non | — | — |
| `org_type_label` | string | Oui | readOnly | — |
| `registration_number` | string \| null | Non | max=80 | — |
| `tax_number` | string \| null | Non | max=60 | — |
| `billing_email` | string (email) \| string | Non | — | — |
| `billing_phone` | string \| null | Non | max=40 | — |
| `country` | string | Non | — | — |
| `companies_count` | integer | Oui | readOnly | — |
| `mandates_count` | integer | Oui | readOnly | — |
| `subscription_detail` | `Subscription` | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/organizations/{id}/`

**Supprimer une Organisation**

Supprime une organisation sans dossier comptable verrouillé.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Organisation abonnée (PME, Groupe, CGA, Cabinet). |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/organizations/{id}/portfolio/`

**Portail Consolidé Multi-Dossiers (Holding Groupe, CGA ou Cabinet d'Expertise Comptable)**

Agrège en temps réel tous les dossiers sociétés gérés en propre par l'organisation (filiales d'un Groupe) ainsi que les dossiers clients supervisés par mandat externe (`ExternalMandate` : CGA, Cabinet d'expertise comptable, Commissaire aux comptes), avec leurs indicateurs comptables, régimes fiscaux et taux de consommation des quotas.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_portfolio_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Organisation abonnée (PME, Groupe, CGA, Cabinet). |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/tenants/organizations/2ec15c33-92fe-4bd4-9e9a-61b510dfcc4b/portfolio/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "organization": "{keys: id, name, org_type, org_type_label, registration_number, country_code}",
  "subscription": "{keys: id, plan_code, plan_name, status, companies_used, companies_limit, extra_companies_purchased, users_used, users_limit, extra_users_purchased}",
  "consolidated_kpis": "{keys: total_managed_companies, total_consolidated_turnover_ht, total_consolidated_treasury}",
  "companies_portfolio": "[Array(3)]",
  "team_members": "[Array(1)]"
}
```

---

### `POST /api/tenants/organizations/onboard/`

**Souscription complète en 1 clic : Crée l'Organisation, l'Abonnement périodique, le 1er Dossier Société et l'Administrateur RBAC**

Provisionne de manière atomique une nouvelle souscription client :
1. Crée l'`Organization` (`SINGLE_COMPANY`, `CORPORATE_GROUP`, `CGA`, `ACCOUNTING_FIRM`).
2. Active le contrat d'`Subscription` sur le pack choisi (`plan_code`) selon la périodicité (`MONTHLY`, `QUARTERLY`, `ANNUAL`) et le moyen de paiement (`WAVE`, `ORANGE_MONEY`, `BANK_TRANSFER`).
3. Initialise le premier dossier `Company` (avec son pays fiscal `CI`/`BF`/`SN`/`BJ` et son régime `TEE`/`RME`/`RSI`/`RNI`) ainsi que son exercice comptable ouvert.
4. Crée l'habilitation `UserMembership` de l'administrateur principal.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_organizations_onboard_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`201`** (`application/json`)

Type : `object`

---

### `GET /api/tenants/plans/`

**Catalogue des 8 Packs d'abonnement Finança (Tarifs, Quotas & Matrice des 15 Fonctionnalités)**

Retourne l'ensemble des plans tarifaires SaaS pour Entreprises (`PACK_ESSAI`, `PACK_NANO_TEE`, `PACK_MICRO_RME`, `PACK_PME_RSI`, `PACK_CORP_RNI`) et pour Cabinets/CGA (`PACK_CGA_STARTER`, `PACK_CABINET_PRO`, `PACK_HOLDING_GROUPE`) avec leurs tarifs mensuels/trimestriels/annuels, quotas et `FeatureKeys` incluses.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_plans_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedSubscriptionPlanList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`SubscriptionPlan`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/plans/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=8, results=8)`

```json
{
  "count": 8,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "code",
    "name",
    "target_org_type",
    "target_org_type_label",
    "recommended_tax_regimes",
    "description",
    "price_monthly_xof",
    "price_quarterly_xof",
    "price_annual_xof",
    "extra_company_monthly_xof",
    "max_companies",
    "max_branches_per_company",
    "max_users",
    "monthly_ocr_quota",
    "monthly_invoices_quota",
    "features",
    "display_order",
    "is_active",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": 1,
    "code": "PACK_ENTREPRENANT_TEE",
    "name": "Pack Entreprenant (TCE / TEE)",
    "target_org_type": "SINGLE_COMPANY",
    "target_org_type_label": "Entreprise Individuelle / PME Autonome",
    "recommended_tax_regimes": "TCE,TEE",
    "description": "Idéal pour les commerçants, artisans et TPE (CA <= 50M FCFA) non assujettis à la TVA. Facturation simple, suivi Caisse & Mobile Money (Wave/OM), et calcul de la taxe TEE (4% ou 3% CGA).",
    "price_monthly_xof": "15000.00",
    "price_quarterly_xof": "42750.00",
    "price_annual_xof": "150000.00",
    "extra_company_monthly_xof": "12000.00",
    "max_companies": 1,
   
  // ... tronqué
```

---

### `POST /api/tenants/plans/`

**Créer une nouvelle offre / Pack d'abonnement sur mesure**

Définit un nouveau plan tarifaire dans le catalogue commercial FINANÇA.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_plans_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `SubscriptionPlanRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `code` | string | Oui | max=50 | — |
| `name` | string | Oui | max=150 | — |
| `target_org_type` | `TargetOrgTypeEnum` | Non | — | — |
| `recommended_tax_regimes` | string | Non | max=60 | — |
| `description` | string \| null | Non | — | — |
| `price_monthly_xof` | string (decimal) | Non | — | — |
| `price_quarterly_xof` | string (decimal) | Non | — | — |
| `price_annual_xof` | string (decimal) | Non | — | — |
| `extra_company_monthly_xof` | string (decimal) | Non | — | — |
| `max_companies` | integer | Non | min=0, max=2147483647 | — |
| `max_branches_per_company` | integer | Non | min=0, max=2147483647 | — |
| `max_users` | integer | Non | min=0, max=2147483647 | — |
| `monthly_ocr_quota` | integer | Non | min=0, max=2147483647 | — |
| `monthly_invoices_quota` | integer | Non | min=0, max=2147483647 | — |
| `features` | object | Non | — | — |
| `display_order` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `SubscriptionPlan`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=50 | — |
| `name` | string | Oui | max=150 | — |
| `target_org_type` | `TargetOrgTypeEnum` | Non | — | — |
| `target_org_type_label` | string | Oui | readOnly | — |
| `recommended_tax_regimes` | string | Non | max=60 | — |
| `description` | string \| null | Non | — | — |
| `price_monthly_xof` | string (decimal) | Non | — | — |
| `price_quarterly_xof` | string (decimal) | Non | — | — |
| `price_annual_xof` | string (decimal) | Non | — | — |
| `extra_company_monthly_xof` | string (decimal) | Non | — | — |
| `max_companies` | integer | Non | min=0, max=2147483647 | — |
| `max_branches_per_company` | integer | Non | min=0, max=2147483647 | — |
| `max_users` | integer | Non | min=0, max=2147483647 | — |
| `monthly_ocr_quota` | integer | Non | min=0, max=2147483647 | — |
| `monthly_invoices_quota` | integer | Non | min=0, max=2147483647 | — |
| `features` | object | Non | — | — |
| `display_order` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/plans/{id}/`

**Consulter le détail d'un Pack d'abonnement**

Retourne les plafonds (sociétés, succursales, utilisateurs, scans OCR/mois) et la liste des 15 fonctionnalités incluses dans ce pack.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_plans_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Pack d'abonnement Finança. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `SubscriptionPlan`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=50 | — |
| `name` | string | Oui | max=150 | — |
| `target_org_type` | `TargetOrgTypeEnum` | Non | — | — |
| `target_org_type_label` | string | Oui | readOnly | — |
| `recommended_tax_regimes` | string | Non | max=60 | — |
| `description` | string \| null | Non | — | — |
| `price_monthly_xof` | string (decimal) | Non | — | — |
| `price_quarterly_xof` | string (decimal) | Non | — | — |
| `price_annual_xof` | string (decimal) | Non | — | — |
| `extra_company_monthly_xof` | string (decimal) | Non | — | — |
| `max_companies` | integer | Non | min=0, max=2147483647 | — |
| `max_branches_per_company` | integer | Non | min=0, max=2147483647 | — |
| `max_users` | integer | Non | min=0, max=2147483647 | — |
| `monthly_ocr_quota` | integer | Non | min=0, max=2147483647 | — |
| `monthly_invoices_quota` | integer | Non | min=0, max=2147483647 | — |
| `features` | object | Non | — | — |
| `display_order` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/plans/1/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": 1,
  "code": "PACK_ENTREPRENANT_TEE",
  "name": "Pack Entreprenant (TCE / TEE)",
  "target_org_type": "SINGLE_COMPANY",
  "target_org_type_label": "Entreprise Individuelle / PME Autonome",
  "recommended_tax_regimes": "TCE,TEE",
  "description": "Idéal pour les commerçants, artisans et TPE (CA <= 50M FCFA) non assujettis à la TVA. Facturation simple, suivi Caisse & Mobile Money (Wave/OM), et calcul de la taxe TEE (4% ou 3% CGA).",
  "price_monthly_xof": "15000.00",
  "price_quarterly_xof": "42750.00",
  "price_annual_xof": "150000.00",
  "extra_company_monthly_xof": "12000.00",
  "max_companies": 1,
  "max_branches_per_company": 1,
  "max_users": 2,
  "monthly_ocr_quota": 30,
  "monthly_invoices_quota": 60,
  "features": "{keys: MULTI_BRANCH, TREASURY_BASIC, SALES_INVOICING, VAT_DECLARATION, B2B_INTERCOMPANY, OCR_SMART_INGEST, PAYROLL_ITS_CNPS, AUDCIF_AUDIT_TRAIL, TAX_PACKAGE_EXPORT, BANK_RECONCILIATION}",
  "display_order": 1,
  "is_active": true,
  "created_by": 1
}
```

---

### `PUT /api/tenants/plans/{id}/`

**Mettre à jour les tarifs, quotas ou fonctionnalités d'un Pack d'abonnement**

Modifie intégralement la grille tarifaire ou les quotas d'un plan d'abonnement.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_plans_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Pack d'abonnement Finança. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `SubscriptionPlanRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `code` | string | Oui | max=50 | — |
| `name` | string | Oui | max=150 | — |
| `target_org_type` | `TargetOrgTypeEnum` | Non | — | — |
| `recommended_tax_regimes` | string | Non | max=60 | — |
| `description` | string \| null | Non | — | — |
| `price_monthly_xof` | string (decimal) | Non | — | — |
| `price_quarterly_xof` | string (decimal) | Non | — | — |
| `price_annual_xof` | string (decimal) | Non | — | — |
| `extra_company_monthly_xof` | string (decimal) | Non | — | — |
| `max_companies` | integer | Non | min=0, max=2147483647 | — |
| `max_branches_per_company` | integer | Non | min=0, max=2147483647 | — |
| `max_users` | integer | Non | min=0, max=2147483647 | — |
| `monthly_ocr_quota` | integer | Non | min=0, max=2147483647 | — |
| `monthly_invoices_quota` | integer | Non | min=0, max=2147483647 | — |
| `features` | object | Non | — | — |
| `display_order` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `SubscriptionPlan`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=50 | — |
| `name` | string | Oui | max=150 | — |
| `target_org_type` | `TargetOrgTypeEnum` | Non | — | — |
| `target_org_type_label` | string | Oui | readOnly | — |
| `recommended_tax_regimes` | string | Non | max=60 | — |
| `description` | string \| null | Non | — | — |
| `price_monthly_xof` | string (decimal) | Non | — | — |
| `price_quarterly_xof` | string (decimal) | Non | — | — |
| `price_annual_xof` | string (decimal) | Non | — | — |
| `extra_company_monthly_xof` | string (decimal) | Non | — | — |
| `max_companies` | integer | Non | min=0, max=2147483647 | — |
| `max_branches_per_company` | integer | Non | min=0, max=2147483647 | — |
| `max_users` | integer | Non | min=0, max=2147483647 | — |
| `monthly_ocr_quota` | integer | Non | min=0, max=2147483647 | — |
| `monthly_invoices_quota` | integer | Non | min=0, max=2147483647 | — |
| `features` | object | Non | — | — |
| `display_order` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/plans/{id}/`

**Mise à jour partielle d'un Pack d'abonnement**

Modifie un tarif ou un quota spécifique sur un pack d'abonnement.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_plans_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Pack d'abonnement Finança. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedSubscriptionPlanRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `code` | string | Non | max=50 | — |
| `name` | string | Non | max=150 | — |
| `target_org_type` | `TargetOrgTypeEnum` | Non | — | — |
| `recommended_tax_regimes` | string | Non | max=60 | — |
| `description` | string \| null | Non | — | — |
| `price_monthly_xof` | string (decimal) | Non | — | — |
| `price_quarterly_xof` | string (decimal) | Non | — | — |
| `price_annual_xof` | string (decimal) | Non | — | — |
| `extra_company_monthly_xof` | string (decimal) | Non | — | — |
| `max_companies` | integer | Non | min=0, max=2147483647 | — |
| `max_branches_per_company` | integer | Non | min=0, max=2147483647 | — |
| `max_users` | integer | Non | min=0, max=2147483647 | — |
| `monthly_ocr_quota` | integer | Non | min=0, max=2147483647 | — |
| `monthly_invoices_quota` | integer | Non | min=0, max=2147483647 | — |
| `features` | object | Non | — | — |
| `display_order` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `SubscriptionPlan`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=50 | — |
| `name` | string | Oui | max=150 | — |
| `target_org_type` | `TargetOrgTypeEnum` | Non | — | — |
| `target_org_type_label` | string | Oui | readOnly | — |
| `recommended_tax_regimes` | string | Non | max=60 | — |
| `description` | string \| null | Non | — | — |
| `price_monthly_xof` | string (decimal) | Non | — | — |
| `price_quarterly_xof` | string (decimal) | Non | — | — |
| `price_annual_xof` | string (decimal) | Non | — | — |
| `extra_company_monthly_xof` | string (decimal) | Non | — | — |
| `max_companies` | integer | Non | min=0, max=2147483647 | — |
| `max_branches_per_company` | integer | Non | min=0, max=2147483647 | — |
| `max_users` | integer | Non | min=0, max=2147483647 | — |
| `monthly_ocr_quota` | integer | Non | min=0, max=2147483647 | — |
| `monthly_invoices_quota` | integer | Non | min=0, max=2147483647 | — |
| `features` | object | Non | — | — |
| `display_order` | integer | Non | min=0, max=32767 | — |
| `is_active` | boolean | Non | — | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/plans/{id}/`

**Désactiver ou supprimer un Pack d'abonnement**

Supprime un plan d'abonnement non utilisé.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_plans_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Pack d'abonnement Finança. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/tenants/subscriptions/`

**Lister les contrats d'abonnement actifs et leur périodicité**

Retourne l'ensemble des abonnements (`Subscription`) souscrits par les organisations avec leur cycle de facturation (`MONTHLY`, `QUARTERLY`, `ANNUAL`), statut (`ACTIVE`, `TRIAL`, `PAST_DUE`, `EXPIRED`), add-ons et dates d'échéance.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedSubscriptionList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Subscription`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/subscriptions/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=15, results=15)`

```json
{
  "count": 15,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "organization",
    "organization_name",
    "plan",
    "plan_code",
    "plan_name",
    "billing_cycle",
    "billing_cycle_label",
    "status",
    "status_label",
    "is_write_allowed",
    "start_date",
    "current_period_end",
    "grace_period_end",
    "payment_method",
    "auto_renew",
    "addon_features",
    "extra_companies_purchased",
    "extra_users_purchased",
    "extra_ocr_quota_purchased",
    "effective_max_companies",
    "effective_max_users",
    "effective_monthly_ocr_quota",
    "ocr_scans_used_current_month",
    "invoices_issued_current_month",
    "effective_features",
    "created_at",
    "updated_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "d401636e-ae6a-4e29-b107-7505ada4ea65",
    "organization": "89c03a10-5f52-4634-ac91-84ad549c19e6",
    "organization_name": "Ivoire",
    "plan": 1,
    "plan_code": "PACK_ENTREPRENANT_TEE",
    "plan_name": "Pack Entreprenant (TCE / TEE)",
    "billing_cycle": "ANNUEL",
    "billing_cycle_label": "Annuel (2 mois offerts / -16,7%)",
    "status": "ACTIF",
    "status_label": "Abonnement acti
  // ... tronqué
```

---

### `POST /api/tenants/subscriptions/`

**Créer un contrat d'abonnement pour une Organisation**

Associe un plan d'abonnement et une périodicité de facturation à une organisation.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `SubscriptionRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) | Oui | — | — |
| `plan` | integer | Oui | — | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `Subscription`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `plan` | integer | Oui | — | — |
| `plan_code` | string | Oui | readOnly | — |
| `plan_name` | string | Oui | readOnly | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `billing_cycle_label` | string | Oui | readOnly | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `is_write_allowed` | boolean | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `effective_max_companies` | integer | Oui | readOnly | — |
| `effective_max_users` | integer | Oui | readOnly | — |
| `effective_monthly_ocr_quota` | integer | Oui | readOnly | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |
| `effective_features` | object | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/tenants/subscriptions/{id}/`

**Consulter le détail d'un contrat d'abonnement**

Retourne les quotas effectifs, le tarif périodique calculé, les options à la carte (`addon_features`) et l'état de validité d'un abonnement.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Abonnement actif. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Subscription`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `plan` | integer | Oui | — | — |
| `plan_code` | string | Oui | readOnly | — |
| `plan_name` | string | Oui | readOnly | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `billing_cycle_label` | string | Oui | readOnly | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `is_write_allowed` | boolean | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `effective_max_companies` | integer | Oui | readOnly | — |
| `effective_max_users` | integer | Oui | readOnly | — |
| `effective_monthly_ocr_quota` | integer | Oui | readOnly | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |
| `effective_features` | object | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/tenants/subscriptions/d401636e-ae6a-4e29-b107-7505ada4ea65/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "d401636e-ae6a-4e29-b107-7505ada4ea65",
  "organization": "89c03a10-5f52-4634-ac91-84ad549c19e6",
  "organization_name": "Ivoire",
  "plan": 1,
  "plan_code": "PACK_ENTREPRENANT_TEE",
  "plan_name": "Pack Entreprenant (TCE / TEE)",
  "billing_cycle": "ANNUEL",
  "billing_cycle_label": "Annuel (2 mois offerts / -16,7%)",
  "status": "ACTIF",
  "status_label": "Abonnement actif et à jour",
  "is_write_allowed": true,
  "start_date": "2026-11-27",
  "current_period_end": "2027-11-27",
  "grace_period_end": "2027-12-12",
  "payment_method": "WAVE",
  "auto_renew": true,
  "addon_features": "[Array(0)]",
  "extra_companies_purchased": 0,
  "extra_users_purchased": 0,
  "extra_ocr_quota_purchased": 0
}
```

---

### `PUT /api/tenants/subscriptions/{id}/`

**Mettre à jour intégralement un contrat d'abonnement**

Modifie le plan, la périodicité, les quotas additionnels achetés (`extra_companies_purchased`, `extra_ocr_quota_purchased`) ou le statut d'un abonnement.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Abonnement actif. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `SubscriptionRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) | Oui | — | — |
| `plan` | integer | Oui | — | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Subscription`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `plan` | integer | Oui | — | — |
| `plan_code` | string | Oui | readOnly | — |
| `plan_name` | string | Oui | readOnly | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `billing_cycle_label` | string | Oui | readOnly | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `is_write_allowed` | boolean | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `effective_max_companies` | integer | Oui | readOnly | — |
| `effective_max_users` | integer | Oui | readOnly | — |
| `effective_monthly_ocr_quota` | integer | Oui | readOnly | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |
| `effective_features` | object | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/tenants/subscriptions/{id}/`

**Mise à jour partielle d'un contrat d'abonnement**

Modifie partiellement un abonnement existant.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Abonnement actif. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedSubscriptionRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `organization` | string (uuid) | Non | — | — |
| `plan` | integer | Non | — | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `start_date` | string (date) | Non | — | — |
| `current_period_end` | string (date) | Non | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Subscription`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `plan` | integer | Oui | — | — |
| `plan_code` | string | Oui | readOnly | — |
| `plan_name` | string | Oui | readOnly | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `billing_cycle_label` | string | Oui | readOnly | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `is_write_allowed` | boolean | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `effective_max_companies` | integer | Oui | readOnly | — |
| `effective_max_users` | integer | Oui | readOnly | — |
| `effective_monthly_ocr_quota` | integer | Oui | readOnly | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |
| `effective_features` | object | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/tenants/subscriptions/{id}/`

**Résilier / supprimer un enregistrement d'abonnement**

Supprime un contrat d'abonnement.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Abonnement actif. |

#### Réponses possibles

- **`204`** — No response body
---

### `POST /api/tenants/subscriptions/{id}/change-plan/`

**Changer de Pack d'abonnement, de périodicité ou ajuster les quotas (dossiers/utilisateurs suppl.) en 1 clic**

Bascule immédiatement l'abonnement vers un nouveau forfait (`plan_code`), une nouvelle périodicité (`MONTHLY`, `QUARTERLY`, `ANNUAL`), un statut (`ACTIVE`, `PAST_DUE`, `EXPIRED`) ou ajuste les quotas (`extra_companies_purchased`, `extra_users_purchased`, `extra_ocr_quota_purchased`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_change_plan_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Abonnement actif. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Subscription`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `plan` | integer | Oui | — | — |
| `plan_code` | string | Oui | readOnly | — |
| `plan_name` | string | Oui | readOnly | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `billing_cycle_label` | string | Oui | readOnly | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `is_write_allowed` | boolean | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `effective_max_companies` | integer | Oui | readOnly | — |
| `effective_max_users` | integer | Oui | readOnly | — |
| `effective_monthly_ocr_quota` | integer | Oui | readOnly | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |
| `effective_features` | object | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `POST /api/tenants/subscriptions/{id}/toggle-addon/`

**Activer ou désactiver une fonctionnalité à la carte (Add-on) sur l'abonnement**

Ajoute ou retire dynamiquement l'une des 15 `FeatureKeys` (ex: `PAYROLL_CI_ITS_CNPS`, `CORPORATE_TAX_IS_IMF`, `B2B_MIRROR_INVOICING`) dans la liste des options à la carte (`addon_features`) de l'abonnement sans changer de pack.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `tenants_subscriptions_toggle_addon_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Abonnement actif. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Subscription`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `organization` | string (uuid) | Oui | — | — |
| `organization_name` | string | Oui | readOnly | — |
| `plan` | integer | Oui | — | — |
| `plan_code` | string | Oui | readOnly | — |
| `plan_name` | string | Oui | readOnly | — |
| `billing_cycle` | `BillingCycleEnum` | Non | — | — |
| `billing_cycle_label` | string | Oui | readOnly | — |
| `status` | `SubscriptionStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `is_write_allowed` | boolean | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `current_period_end` | string (date) | Oui | — | — |
| `grace_period_end` | string (date) \| null | Non | — | — |
| `payment_method` | string | Non | max=30 | — |
| `auto_renew` | boolean | Non | — | — |
| `addon_features` | object | Non | — | — |
| `extra_companies_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_users_purchased` | integer | Non | min=0, max=2147483647 | — |
| `extra_ocr_quota_purchased` | integer | Non | min=0, max=2147483647 | — |
| `effective_max_companies` | integer | Oui | readOnly | — |
| `effective_max_users` | integer | Oui | readOnly | — |
| `effective_monthly_ocr_quota` | integer | Oui | readOnly | — |
| `ocr_scans_used_current_month` | integer | Non | min=0, max=2147483647 | — |
| `invoices_issued_current_month` | integer | Non | min=0, max=2147483647 | — |
| `effective_features` | object | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---
