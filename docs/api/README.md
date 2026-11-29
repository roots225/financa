# Documentation API Complète — FINANÇA ERP (v2.0.0)

> **Source :** OpenAPI 3.0.3 (`/api/schema/?format=json`) + Tests en direct exécutés le `2026-11-27T22:04:02.843Z`  
> **Host de test :** `https://fitting-sustained-baghdad-construction.trycloudflare.com`  
> **Couverture :** **170 endpoints** documentés sur **10 modules** (78 endpoints testés en direct, **77 succès 2xx**, **0 erreur serveur 5xx**).

---

## 1. Conventions techniques critiques (à respecter par tous les agents)

Ces règles ont été **vérifiées en direct** sur l'API Django REST Framework (DRF) :

1. **Slash final obligatoire (`/`) :** Toutes les routes Django exigent un trailing slash (ex: `/api/auth/login/`, `/api/sales/products/`). Sans slash final, les requêtes POST/PUT/PATCH échouent ou sont redirigées.
2. **Enveloppe de réponse réelle (DRF) :**
   - **Listes paginées :** `{ "count": number, "next": string | null, "previous": string | null, "results": T[] }` (paramètre de pagination `?page=1`).
   - **Détails / Objets uniques / Rapports :** Objet JSON retourné **directement** (pas d'enveloppe `{ success, data }`).
   - **Certains référentiels :** Tableau JSON direct `T[]` (ex: `/api/syscohada/classes/`, `/api/invoices/statuses/`).
   - **Exports binaires :** `application/pdf` ou `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (`responseType: 'blob'`).
3. **Format des erreurs HTTP :**
   - `401 / 403 / 404` : `{ "detail": "Message d'erreur" }`
   - `400` (règle métier) : `{ "error": "Message d'erreur" }`
   - `400` (validation DRF) : `{ "<champ>": ["Message 1", ...] }`
4. **Montants monétaires & Dates :**
   - Les montants décimaux (FCFA / taux TVA) sont sérialisés en **chaînes décimales** (`"9086000.00"`, `"18.00"`) pour éviter les erreurs de précision flottante.
   - Les dates suivent ISO 8601 (`YYYY-MM-DD` ou `YYYY-MM-DDTHH:mm:ss.ssssssZ`).
5. **Contexte Multi-Tenant (`company` vs `company_id`) :**
   - La majorité des endpoints filtrent avec `?company=<uuid>`.
   - **Attention aux exceptions vérifiées :** `GET /api/third-parties/next-code/` et certains endpoints `/api/reports/*` ou `/api/ledger/vat-declarations/calculate/` attendent `company_id` (vérifier le tableau des paramètres dans chaque fiche module).

---

## 2. Authentification JWT Bearer (HS256)

- **Login :** `POST /api/auth/login/` (ou `POST /api/auth/token/`) avec `SKIP_AUTH: true`
  - Payload : `{ "email": "dg@di-techsarl.ci", "password": "Financa2026!" }` (ou `username` / `demo_email`)
  - Réponse `200 OK` :
    ```json
    {
      "access": "<JWT_ACCESS_TOKEN>",
      "refresh": "<JWT_REFRESH_TOKEN>",
      "token_type": "Bearer",
      "algorithm": "HS256",
      "user": {
        "user_id": 10,
        "username": "dg_di-techsarl",
        "email": "dg@di-techsarl.ci",
        "full_name": "Directeur Général — Di-Tech SARL",
        "primary_role": "DIRIGEANT_PROPRIETAIRE",
        "is_read_only_auditor": false,
        "is_write_allowed": true,
        "default_company_id": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
        "accessible_company_ids": ["80a1729b-3d14-4b68-ad8e-98c1ff1689b4"]
      }
    }
    ```
- **En-tête requis :** `Authorization: Bearer <access>`
- **Refresh Token :** `POST /api/auth/token/refresh/` avec `{ "refresh": "<refresh_token>" }` → retourne un nouveau couple `{ access, refresh, token_type, algorithm, user }` (rotation active).
- **Vérification :** `POST /api/auth/token/verify/` avec `{ "token": "<access_token>" }`.
- **Profil courant :** `GET /api/auth/me/` → retourne `user` et `memberships[]`.

### Comptes de démonstration vérifiés (mot de passe universel : `Financa2026!`)

| Email | Rôle RBAC | Écriture | Sociétés | Usage recommandé |
| --- | --- | :---: | :---: | --- |
| `dg@di-techsarl.ci` | `DIRIGEANT_PROPRIETAIRE` | Oui | 1 | Compte principal PME |
| `compta@di-techsarl.ci` | `CHEF_COMPTABLE` | Oui | 1 | Tenue comptable & TVA |
| `facturation@di-techsarl.ci` | `CAISSIER_FACTURIER` | Oui | 1 | Ventes & Caisse |
| `ibamba340@gmail.com` | `CONSEILLER_CGA_COLLABORATEUR` | Oui | 7 | Tests Multi-Dossiers / Portfolio |
| `daf@alladjey-holding.ci` | `DAF_GROUPE_DIRECTEUR` | Oui | 1 | Holding / Consolidation |
| `jmbamba@fiduciaire-eburnie.ci` | `DIRIGEANT_PROPRIETAIRE` | Oui | 1 | Cabinet d'Expertise Comptable |
| `caka@fiduciaire-eburnie.ci` | `COMMISSAIRE_AUX_COMPTES` | Non | 1 | Tests RBAC Lecture Seule (CAC) |
| `admin` (mdp: `admin1234`) | Super-Admin | Oui | Toutes | Administration globale |

---

## 3. Index des modules (à distribuer aux agents d'intégration)

| # | Module | Fichier de spécification | Endpoints | Testés Live | Succès 2xx |
| :---: | --- | --- | :---: | :---: | :---: |
| 1 | `auth` | [01-auth.md](./01-auth.md) | 6 | 5 | 5 |
| 2 | `tenants` | [02-tenants.md](./02-tenants.md) | 67 | 28 | 28 |
| 3 | `syscohada` | [03-syscohada.md](./03-syscohada.md) | 4 | 4 | 4 |
| 4 | `third-parties` | [04-third-parties.md](./04-third-parties.md) | 7 | 3 | 3 |
| 5 | `ledger` | [05-ledger.md](./05-ledger.md) | 14 | 7 | 6 |
| 6 | `invoices` | [06-invoices.md](./06-invoices.md) | 10 | 3 | 3 |
| 7 | `treasury` | [07-treasury.md](./07-treasury.md) | 24 | 3 | 3 |
| 8 | `sales` | [08-sales.md](./08-sales.md) | 19 | 6 | 6 |
| 9 | `reports` | [09-reports.md](./09-reports.md) | 16 | 16 | 16 |
| 10 | `audit` | [10-audit.md](./10-audit.md) | 3 | 3 | 3 |
| | **Total** | | **170** | **78** | **77** |

---

## 4. Guide de distribution pour les agents Angular

Chaque agent chargé d'implémenter un module métier dans `src/app/features/<module>/` doit recevoir :
1. Ce fichier `docs/api/README.md` (règles globales DRF, auth, erreurs, pagination).
2. La fiche spécifique de son module (ex: `docs/api/08-sales.md` pour le module Ventes).
3. La consigne d'étendre `BaseApiService` (`src/app/core/api/services/base-api.service.ts`) en adaptant si besoin les types DRF (`DrfPaginatedResponse<T>` et `{ access, refresh }` pour le backend FINANÇA).
