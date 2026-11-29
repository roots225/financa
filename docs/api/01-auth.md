# 01. Authentification & RBAC (`auth`)

> Authentification JWT RFC 7519 (HS256), rotation des jetons, inspection du profil RBAC et comptes de démonstration.

**Nombre d'endpoints :** 6

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/auth/demo-accounts/` | Liste des comptes RBAC pré-configurés pour tester l'authentification JWT en 1 clic | `200 OK` |
| `POST` | `/api/auth/login/` | Authentification JWT (Obtenir Access & Refresh Tokens avec Claims Multi-Tenants & RBAC) | `200 OK` |
| `GET` | `/api/auth/me/` | Profil de l'utilisateur authentifié par JWT Bearer et périmètre RBAC autorisé | `200 OK` |
| `POST` | `/api/auth/token/` | Authentification JWT (Obtenir Access & Refresh Tokens avec Claims Multi-Tenants & RBAC) | — |
| `POST` | `/api/auth/token/refresh/` | Rafraîchir un Access Token JWT à partir d'un Refresh Token (Rotation RFC 7519 HS256) | `200 OK` |
| `POST` | `/api/auth/token/verify/` | Vérifier la signature HS256 et l'expiration d'un jeton JWT | `200 OK` |

---

## Spécifications détaillées

### `GET /api/auth/demo-accounts/`

**Liste des comptes RBAC pré-configurés pour tester l'authentification JWT en 1 clic**

Retourne le catalogue des profils utilisateurs de démonstration (Dirigeant PME, Chef Comptable, DAF Holding, Directeur CGA/Cabinet, Commissaire aux Comptes CAC) prêts à être utilisés pour tester le cloisonnement Multi-Tenant et les permissions RBAC.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `auth_demo_accounts_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `DemoJwtAccountsResponse`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `default_password` | string | Non | default="Financa2026!" | Mot de passe universel des comptes de démonstration |
| `count` | integer | Oui | — | Nombre total de profils RBAC disponibles |
| `accounts` | Array<`UserRbacContext`> | Oui | — | Liste des profils utilisateurs pré-configurés |


#### Résultat du test en direct

- **URL testée :** `/api/auth/demo-accounts/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "default_password": "Financa2026!",
  "count": 13,
  "accounts": "[Array(13)]"
}
```

---

### `POST /api/auth/login/`

**Authentification JWT (Obtenir Access & Refresh Tokens avec Claims Multi-Tenants & RBAC)**

Authentifie un utilisateur par `email`/`username` + `password` (ou via `demo_email` pour le banc d'essai) et émet une paire de jetons JWT conformes à la **RFC 7519 (`HS256`)**.

**Tâche exécutée :**
- Vérifie les identifiants de l'utilisateur et synchronise ses habilitations `UserMembership`.
- Calcule la liste des sociétés (`accessible_company_ids`) accessibles en propre, par groupe ou via mandat externe (`ExternalMandate`).
- Génère un `access` token et un `refresh` token embarquant les claims RBAC (`primary_role`, `is_read_only_auditor`, `default_company_id`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `auth_login_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JwtLoginRequestRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `email` | string (email) \| string | Non | — | Adresse email de connexion (ex: dg@di-techsarl.ci, admin@financa.local) |
| `username` | string | Non | — | Nom d'utilisateur alternatif si vous n'utilisez pas l'email (ex: admin) |
| `password` | string | Non | default="Financa2026!" | Mot de passe du compte utilisateur (défaut démo : Financa2026! ou admin1234) |
| `demo_email` | string (email) \| string | Non | — | Optionnel : adresse email d'un compte de démonstration pour connexion directe sans mot de passe |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JwtTokenPairResponse`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `access` | string | Oui | — | Jeton JWT d'accès signé HS256 (à envoyer dans le header Authorization: Bearer <access>) |
| `refresh` | string | Oui | — | Jeton JWT de rafraîchissement signé HS256 (pour /api/auth/token/refresh/) |
| `token_type` | string | Non | default="Bearer" | Type de jeton HTTP (Bearer) |
| `algorithm` | string | Non | default="HS256" | Algorithme cryptographique de signature (HMAC-SHA256) |
| `user` | `UserRbacContext` | Oui | — | Profil complet et périmètre RBAC Multi-Tenants de l'utilisateur authentifié |

- **`401`** (`application/json`)

#### Résultat du test en direct

- **URL testée :** `/api/auth/login/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "access": "<JWT 769 chars>",
  "refresh": "<JWT 771 chars>",
  "token_type": "Bearer",
  "algorithm": "HS256",
  "user": "{keys: user_id, username, email, full_name, primary_role, primary_role_label, is_read_only_auditor, is_write_allowed, default_company_id, accessible_company_ids}"
}
```

---

### `GET /api/auth/me/`

**Profil de l'utilisateur authentifié par JWT Bearer et périmètre RBAC autorisé**

Inspecte le jeton JWT `Authorization: Bearer <token>` courant et retourne le profil complet de l'utilisateur connecté.

**Tâche exécutée :**
- Valide la session JWT active.
- Retourne l'identité de l'utilisateur, son rôle principal (`ORG_OWNER`, `GROUP_CFO`, `CHIEF_ACCOUNTANT`, `CGA_ADVISOR`, `EXTERNAL_AUDITOR`), ses droits d'écriture (`is_write_allowed`) et la liste détaillée de ses rattachements multi-organisations et sociétés.

- **Authentification :** JWT Bearer requis (`Authorization: Bearer <access>`)
- **Operation ID :** `auth_me_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `CurrentUserMeResponse`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `authenticated` | boolean | Non | default=true | Statut d'authentification |
| `auth_method` | string | Non | default="JWT Bearer (HS256)" | Méthode d'authentification active |
| `user` | `UserRbacContext` | Oui | — | Contexte RBAC et sociétés autorisées de l'utilisateur courant |


#### Résultat du test en direct

- **URL testée :** `/api/auth/me/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "authenticated": true,
  "auth_method": "JWT Bearer (HS256)",
  "user": {
    "user_id": 10,
    "username": "dg_di-techsarl",
    "email": "dg@di-techsarl.ci",
    "full_name": "Directeur Général — Di-Tech SARL",
    "primary_role": "DIRIGEANT_PROPRIETAIRE",
    "primary_role_label": "Gérant / Dirigeant Propriétaire (Tous droits & Abonnement)",
    "is_read_only_auditor": false,
    "is_write_allowed": true,
    "default_company_id": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
    "accessible_company_ids": [
      "80a1729b-3d14-4b68-ad8e-98c1ff1689b4"
    ],
    "memberships": [
      {
        "membership_id": "beb9d841-0fcc-4a03-b498-ca2f16987975",
        "organization_id": "4cbf571d-626a-489a-b675-5ac757dbefa7",
        "organization_name": "Di-Tech SARL",
        "org_type": "SINGLE_COMPANY",
        "company_id": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
        "company_name": "Di-Tech SARL",
        "role": "DIRIGEANT_PROPRIETAIRE",
        "role_label": "Gérant / Dirigeant Propriétaire (Tous droits & Abonnement)"
      }
    ]
  }
}
```

---

### `POST /api/auth/token/`

**Authentification JWT (Obtenir Access & Refresh Tokens avec Claims Multi-Tenants & RBAC)**

Authentifie un utilisateur par `email`/`username` + `password` (ou via `demo_email` pour le banc d'essai) et émet une paire de jetons JWT conformes à la **RFC 7519 (`HS256`)**.

**Tâche exécutée :**
- Vérifie les identifiants de l'utilisateur et synchronise ses habilitations `UserMembership`.
- Calcule la liste des sociétés (`accessible_company_ids`) accessibles en propre, par groupe ou via mandat externe (`ExternalMandate`).
- Génère un `access` token et un `refresh` token embarquant les claims RBAC (`primary_role`, `is_read_only_auditor`, `default_company_id`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `auth_token_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JwtLoginRequestRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `email` | string (email) \| string | Non | — | Adresse email de connexion (ex: dg@di-techsarl.ci, admin@financa.local) |
| `username` | string | Non | — | Nom d'utilisateur alternatif si vous n'utilisez pas l'email (ex: admin) |
| `password` | string | Non | default="Financa2026!" | Mot de passe du compte utilisateur (défaut démo : Financa2026! ou admin1234) |
| `demo_email` | string (email) \| string | Non | — | Optionnel : adresse email d'un compte de démonstration pour connexion directe sans mot de passe |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JwtTokenPairResponse`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `access` | string | Oui | — | Jeton JWT d'accès signé HS256 (à envoyer dans le header Authorization: Bearer <access>) |
| `refresh` | string | Oui | — | Jeton JWT de rafraîchissement signé HS256 (pour /api/auth/token/refresh/) |
| `token_type` | string | Non | default="Bearer" | Type de jeton HTTP (Bearer) |
| `algorithm` | string | Non | default="HS256" | Algorithme cryptographique de signature (HMAC-SHA256) |
| `user` | `UserRbacContext` | Oui | — | Profil complet et périmètre RBAC Multi-Tenants de l'utilisateur authentifié |

- **`401`** (`application/json`)
---

### `POST /api/auth/token/refresh/`

**Rafraîchir un Access Token JWT à partir d'un Refresh Token (Rotation RFC 7519 HS256)**

Vérifie la validité cryptographique et la date d'expiration d'un `refresh` token JWT, recharge en temps réel les habilitations RBAC et les sociétés autorisées de l'utilisateur, et émet une nouvelle paire de jetons (`access` + `refresh`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `auth_token_refresh_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JwtRefreshRequestRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `refresh` | string | Oui | — | Jeton JWT de rafraîchissement (refresh token) obtenu lors du login |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JwtTokenPairResponse`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `access` | string | Oui | — | Jeton JWT d'accès signé HS256 (à envoyer dans le header Authorization: Bearer <access>) |
| `refresh` | string | Oui | — | Jeton JWT de rafraîchissement signé HS256 (pour /api/auth/token/refresh/) |
| `token_type` | string | Non | default="Bearer" | Type de jeton HTTP (Bearer) |
| `algorithm` | string | Non | default="HS256" | Algorithme cryptographique de signature (HMAC-SHA256) |
| `user` | `UserRbacContext` | Oui | — | Profil complet et périmètre RBAC Multi-Tenants de l'utilisateur authentifié |

- **`401`** (`application/json`)

#### Résultat du test en direct

- **URL testée :** `/api/auth/token/refresh/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`
---

### `POST /api/auth/token/verify/`

**Vérifier la signature HS256 et l'expiration d'un jeton JWT**

Contrôle l'authenticité de la signature `HMAC-SHA256` (`HS256`) et la validité temporelle (`exp`) d'un jeton JWT (`access` ou `refresh`) et retourne l'intégralité de ses *claims* décodés.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `auth_token_verify_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JwtVerifyRequestRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `token` | string | Oui | — | Jeton JWT (access ou refresh) dont on veut vérifier la signature HS256 et la validité temporelle |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JwtVerifyResponse`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `valid` | boolean | Non | default=true | Indique si la signature et la date d'expiration du jeton sont valides |
| `claims` | `JwtDecodedClaims` | Oui | — | Contenu intégral des claims RFC 7519 et RBAC décodés du jeton |

- **`401`** (`application/json`)

#### Résultat du test en direct

- **URL testée :** `/api/auth/token/verify/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "valid": true,
  "claims": {
    "user_id": 10,
    "username": "dg_di-techsarl",
    "email": "dg@di-techsarl.ci",
    "iat": 1795816900,
    "full_name": "Directeur Général — Di-Tech SARL",
    "primary_role": "DIRIGEANT_PROPRIETAIRE",
    "primary_role_label": "Gérant / Dirigeant Propriétaire (Tous droits & Abonnement)",
    "is_read_only_auditor": false,
    "default_company_id": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
    "accessible_company_ids": [
      "80a1729b-3d14-4b68-ad8e-98c1ff1689b4"
    ],
    "token_type": "access",
    "jti": "b35d29f6837a4bbeafa76508c80b56c0",
    "exp": 1798408900
  }
}
```

---
