# 07. Trésorerie, Relevés & Rapprochement Bancaire (`treasury`)

> Trésorerie Multi-Comptes (Banques 521, Mobile Money Wave/Orange 5521/5522, Caisses 5711), import de relevés et états de rapprochement bancaire.

**Nombre d'endpoints :** 24

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/treasury/bank-accounts/` | Lister les comptes de trésorerie (Banques 521, Mobile Money 5521/5522, Caisses 5711) | `200 OK` |
| `POST` | `/api/treasury/bank-accounts/` | Créer un nouveau compte de trésorerie (Banque, Mobile Money ou Caisse) | — |
| `GET` | `/api/treasury/bank-accounts/{id}/` | Consulter le détail d'un compte de trésorerie | _vide_ |
| `PUT` | `/api/treasury/bank-accounts/{id}/` | Mettre à jour intégralement un compte de trésorerie | — |
| `PATCH` | `/api/treasury/bank-accounts/{id}/` | Mettre à jour partiellement un compte de trésorerie | — |
| `DELETE` | `/api/treasury/bank-accounts/{id}/` | Supprimer un compte de trésorerie non mouvementé | — |
| `POST` | `/api/treasury/bank-accounts/{id}/refresh-balance/` | Recalculer et synchroniser le solde du compte de trésorerie depuis le Grand Livre | — |
| `GET` | `/api/treasury/reconciliations/` | Lister les états de rapprochement bancaire générés | `200 OK` |
| `POST` | `/api/treasury/reconciliations/` | Créer un enregistrement d'état de rapprochement bancaire | — |
| `GET` | `/api/treasury/reconciliations/{id}/` | Consulter le détail d'un état de rapprochement bancaire | _vide_ |
| `PUT` | `/api/treasury/reconciliations/{id}/` | Mettre à jour un état de rapprochement bancaire | — |
| `PATCH` | `/api/treasury/reconciliations/{id}/` | Mise à jour partielle d'un état de rapprochement bancaire | — |
| `DELETE` | `/api/treasury/reconciliations/{id}/` | Supprimer un état de rapprochement bancaire en brouillon | — |
| `POST` | `/api/treasury/reconciliations/calculate/` | Simuler le calcul d'un état de rapprochement bancaire (sans enregistrement) | — |
| `POST` | `/api/treasury/reconciliations/generate/` | Générer et sceller officiellement l'état de rapprochement bancaire | — |
| `GET` | `/api/treasury/statements/` | Lister les relevés bancaires et Mobile Money importés | `200 OK` |
| `POST` | `/api/treasury/statements/` | Créer manuellement un en-tête de relevé bancaire | — |
| `GET` | `/api/treasury/statements/{id}/` | Consulter un relevé bancaire et l'intégralité de ses lignes d'opérations | _vide_ |
| `PUT` | `/api/treasury/statements/{id}/` | Mettre à jour les métadonnées d'un relevé bancaire | — |
| `PATCH` | `/api/treasury/statements/{id}/` | Mise à jour partielle d'un relevé bancaire | — |
| `DELETE` | `/api/treasury/statements/{id}/` | Supprimer un relevé bancaire importé | — |
| `POST` | `/api/treasury/statements/{id}/auto-reconcile/` | Lancer ou relancer le moteur de rapprochement bancaire automatique sur un relevé | — |
| `POST` | `/api/treasury/statements/manual-match/` | Apparier manuellement une ligne de relevé bancaire avec une ligne d'écriture du Grand Livre | — |
| `POST` | `/api/treasury/statements/upload/` | Importer un relevé bancaire ou Mobile Money (MT940, CSV, Excel, OFX, Wave, Orange) et lancer le pointage automatique | — |

---

## Spécifications détaillées

### `GET /api/treasury/bank-accounts/`

**Lister les comptes de trésorerie (Banques 521, Mobile Money 5521/5522, Caisses 5711)**

Retourne l'ensemble des comptes de trésorerie de la société (Banques commerciales `521x`, Instruments de monnaie électronique Wave `5521` / Orange & MTN `5522`, Caisses espèces `5711`) avec leur solde comptable synchronisé.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_bank_accounts_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `account_type` | `query` | "BANK" \| "CASH" \| "MOBILE_MONEY" | Non | * `BANK` - Compte Bancaire Commercial * `CASH` - Caisse Physique (Espèces) * `MOBILE_MONEY` - Portefeuille Mobile Money Professionnel |
| `company` | `query` | string (uuid) | Non | — |
| `is_active` | `query` | boolean | Non | — |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedBankAccountList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`BankAccount`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/treasury/bank-accounts/?company=29e2d2b0-1ddc-4902-8254-cf169f560c77`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=0, results=0)`

```json
{
  "count": 0,
  "next": null,
  "previous": null,
  "firstResult": null
}
```

---

### `POST /api/treasury/bank-accounts/`

**Créer un nouveau compte de trésorerie (Banque, Mobile Money ou Caisse)**

Enregistre un nouveau compte bancaire (`521`), portefeuille Mobile Money (`5521`/`5522`) ou caisse physique (`5711`) et le rattache à son journal comptable (`BQ` ou `CA`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_bank_accounts_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `BankAccountRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `BankAccount`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `account_type_label` | string | Oui | readOnly | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/treasury/bank-accounts/{id}/`

**Consulter le détail d'un compte de trésorerie**

Retourne les coordonnées bancaires (IBAN/RIB ou numéro marchand Mobile Money), le compte SYSCOHADA associé, le journal de trésorerie lié et le solde actuel.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_bank_accounts_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Compte de trésorerie. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankAccount`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `account_type_label` | string | Oui | readOnly | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PUT /api/treasury/bank-accounts/{id}/`

**Mettre à jour intégralement un compte de trésorerie**

Modifie les paramètres d'un compte de trésorerie (intitulé, numéro de compte, banque/opérateur, compte SYSCOHADA).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_bank_accounts_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Compte de trésorerie. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `BankAccountRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankAccount`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `account_type_label` | string | Oui | readOnly | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/treasury/bank-accounts/{id}/`

**Mettre à jour partiellement un compte de trésorerie**

Modifie un ou plusieurs attributs d'un compte de trésorerie.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_bank_accounts_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Compte de trésorerie. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedBankAccountRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `name` | string | Non | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `provider` | string | Non | max=100 | — |
| `account_number` | string | Non | max=100 | — |
| `syscohada_account` | integer | Non | — | — |
| `journal` | string (uuid) | Non | — | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankAccount`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `account_type_label` | string | Oui | readOnly | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/treasury/bank-accounts/{id}/`

**Supprimer un compte de trésorerie non mouvementé**

Supprime un compte de trésorerie qui ne comporte aucun relevé bancaire ni écriture comptable rattachée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_bank_accounts_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Compte de trésorerie. |

#### Réponses possibles

- **`204`** — No response body
---

### `POST /api/treasury/bank-accounts/{id}/refresh-balance/`

**Recalculer et synchroniser le solde du compte de trésorerie depuis le Grand Livre**

Interroge toutes les lignes d'écritures comptables (`JournalLine`) imputées sur le compte SYSCOHADA de ce compte de trésorerie et met à jour son solde `current_balance`.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_bank_accounts_refresh_balance_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Compte de trésorerie. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `BankAccountRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankAccount`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `name` | string | Oui | max=150 | — |
| `account_type` | `AccountTypeEnum` | Non | — | — |
| `account_type_label` | string | Oui | readOnly | — |
| `provider` | string | Oui | max=100 | — |
| `account_number` | string | Oui | max=100 | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `currency` | string | Non | — | — |
| `initial_balance` | string (decimal) | Non | — | — |
| `current_balance` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/treasury/reconciliations/`

**Lister les états de rapprochement bancaire générés**

Retourne la liste des états de rapprochement bancaire (`BankReconciliation`) confrontant le solde du relevé bancaire et le solde comptable du Grand Livre (521 / 5521).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `bank_account` | `query` | string (uuid) | Non | — |
| `company` | `query` | string (uuid) | Non | — |
| `is_balanced` | `query` | boolean | Non | — |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |
| `status` | `query` | "DRAFT" \| "LOCKED" \| "VALIDATED" | Non | * `DRAFT` - Brouillon (En cours d ajustement) * `VALIDATED` - Validé (Écart contrôlé à 0.00 FCFA) * `LOCKED` - Clôturé & Verrouillé |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedBankReconciliationList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`BankReconciliation`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/treasury/reconciliations/?company=29e2d2b0-1ddc-4902-8254-cf169f560c77`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=0, results=0)`

```json
{
  "count": 0,
  "next": null,
  "previous": null,
  "firstResult": null
}
```

---

### `POST /api/treasury/reconciliations/`

**Créer un enregistrement d'état de rapprochement bancaire**

Enregistre un état de rapprochement bancaire (utiliser de préférence `POST /api/treasury/reconciliations/generate/` pour le calcul automatique des suspens).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `BankReconciliationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Oui | — | — |
| `bank_statement_balance` | string (decimal) | Oui | — | — |
| `ledger_balance` | string (decimal) | Oui | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `notes` | string \| null | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `BankReconciliation`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Oui | — | — |
| `bank_statement_balance` | string (decimal) | Oui | — | — |
| `ledger_balance` | string (decimal) | Oui | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `adjusted_bank_balance` | string (decimal) | Oui | readOnly | — |
| `discrepancy` | string (decimal) | Oui | readOnly | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `validated_at` | string (date-time) \| null | Oui | readOnly | — |
| `notes` | string \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/treasury/reconciliations/{id}/`

**Consulter le détail d'un état de rapprochement bancaire**

Retourne le détail des suspens bancaires (opérations en comptabilité non encore débitées/créditées par la banque et opérations sur le relevé non encore comptabilisées) ainsi que l'écart résiduel.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) État de rapprochement bancaire. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankReconciliation`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Oui | — | — |
| `bank_statement_balance` | string (decimal) | Oui | — | — |
| `ledger_balance` | string (decimal) | Oui | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `adjusted_bank_balance` | string (decimal) | Oui | readOnly | — |
| `discrepancy` | string (decimal) | Oui | readOnly | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `validated_at` | string (date-time) \| null | Oui | readOnly | — |
| `notes` | string \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PUT /api/treasury/reconciliations/{id}/`

**Mettre à jour un état de rapprochement bancaire**

Modifie les notes ou le statut d'un état de rapprochement bancaire.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) État de rapprochement bancaire. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `BankReconciliationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Oui | — | — |
| `bank_statement_balance` | string (decimal) | Oui | — | — |
| `ledger_balance` | string (decimal) | Oui | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `notes` | string \| null | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankReconciliation`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Oui | — | — |
| `bank_statement_balance` | string (decimal) | Oui | — | — |
| `ledger_balance` | string (decimal) | Oui | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `adjusted_bank_balance` | string (decimal) | Oui | readOnly | — |
| `discrepancy` | string (decimal) | Oui | readOnly | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `validated_at` | string (date-time) \| null | Oui | readOnly | — |
| `notes` | string \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/treasury/reconciliations/{id}/`

**Mise à jour partielle d'un état de rapprochement bancaire**

Modifie partiellement un état de rapprochement bancaire.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) État de rapprochement bancaire. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedBankReconciliationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `bank_account` | string (uuid) | Non | — | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Non | — | — |
| `bank_statement_balance` | string (decimal) | Non | — | — |
| `ledger_balance` | string (decimal) | Non | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `notes` | string \| null | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankReconciliation`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Oui | — | — |
| `bank_statement_balance` | string (decimal) | Oui | — | — |
| `ledger_balance` | string (decimal) | Oui | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `adjusted_bank_balance` | string (decimal) | Oui | readOnly | — |
| `discrepancy` | string (decimal) | Oui | readOnly | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `validated_at` | string (date-time) \| null | Oui | readOnly | — |
| `notes` | string \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/treasury/reconciliations/{id}/`

**Supprimer un état de rapprochement bancaire en brouillon**

Supprime un état de rapprochement bancaire non verrouillé.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) État de rapprochement bancaire. |

#### Réponses possibles

- **`204`** — No response body
---

### `POST /api/treasury/reconciliations/calculate/`

**Simuler le calcul d'un état de rapprochement bancaire (sans enregistrement)**

Calcule en temps réel la concordance entre le solde de clôture du relevé bancaire et le solde du compte `521`/`5521` au Grand Livre, isole les suspens de part et d'autre et vérifie que l'écart résiduel corrigé est égal à `0 FCFA`.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_calculate_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`

---

### `POST /api/treasury/reconciliations/generate/`

**Générer et sceller officiellement l'état de rapprochement bancaire**

Calcule, persiste en base de données et valide formellement l'état de rapprochement bancaire si la concordance mathématique (`is_balanced=True`) est atteinte.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_reconciliations_generate_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `BankReconciliation`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `statement` | string (uuid) \| null | Non | — | — |
| `reconciliation_date` | string (date) | Oui | — | — |
| `bank_statement_balance` | string (decimal) | Oui | — | — |
| `ledger_balance` | string (decimal) | Oui | — | — |
| `uncredited_deposits` | string (decimal) | Non | — | — |
| `unpresented_checks` | string (decimal) | Non | — | — |
| `adjusted_bank_balance` | string (decimal) | Oui | readOnly | — |
| `discrepancy` | string (decimal) | Oui | readOnly | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `status` | `BankReconciliationStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `validated_at` | string (date-time) \| null | Oui | readOnly | — |
| `notes` | string \| null | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/treasury/statements/`

**Lister les relevés bancaires et Mobile Money importés**

Retourne l'historique des extraits de compte bancaires (`521`) et Mobile Money (`5521`/`5522`) avec leur taux de rapprochement, soldes d'ouverture/clôture et statut (`IMPORTED`, `PARTIALLY_RECONCILED`, `RECONCILED`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `bank_account` | `query` | string (uuid) | Non | — |
| `company` | `query` | string (uuid) | Non | — |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |
| `source_format` | `query` | "CSV" \| "EXCEL" \| "MT940" \| "OFX" \| "ORANGE" \| "WAVE" | Non | * `CSV` - Fichier CSV standard * `EXCEL` - Tableur Excel (.xlsx / .xls) * `MT940` - Relevé bancaire SWIFT MT940 * `OFX` - Relevé bancaire OFX * `WAVE` |
| `status` | `query` | "IMPORTED" \| "PARTIALLY_RECONCILED" \| "RECONCILED" | Non | * `IMPORTED` - Importé (En attente de rapprochement) * `PARTIALLY_RECONCILED` - Partiellement rapproché * `RECONCILED` - Entièrement rapproché & vérif |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedBankStatementList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`BankStatement`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/treasury/statements/?company=29e2d2b0-1ddc-4902-8254-cf169f560c77`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=0, results=0)`

```json
{
  "count": 0,
  "next": null,
  "previous": null,
  "firstResult": null
}
```

---

### `POST /api/treasury/statements/`

**Créer manuellement un en-tête de relevé bancaire**

Crée un enregistrement de relevé bancaire (pour l'import automatisé de fichier CSV/MT940/OFX/Excel avec parsing et rapprochement, utiliser `POST /api/treasury/statements/upload/`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_create`

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded, application/json`)

**Schéma :** `BankStatementRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `statement_reference` | string | Oui | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `file` | string (binary) \| null | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `BankStatement`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `bank_account_number` | string | Oui | readOnly | — |
| `statement_reference` | string | Oui | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `format_label` | string | Oui | readOnly | — |
| `file` | string (uri) \| null | Non | — | — |
| `file_sha256` | string | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |
| `total_debits` | string (decimal) | Oui | readOnly | — |
| `total_credits` | string (decimal) | Oui | readOnly | — |
| `total_lines` | integer | Oui | readOnly | — |
| `reconciled_lines_count` | integer | Oui | readOnly | — |
| `status` | `Status394Enum` | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/treasury/statements/{id}/`

**Consulter un relevé bancaire et l'intégralité de ses lignes d'opérations**

Retourne l'en-tête du relevé ainsi que toutes ses lignes (`BankStatementLine`) et leurs pointages avec les écritures du Grand Livre.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Relevé bancaire / Mobile Money. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankStatementDetail`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `bank_account_number` | string | Oui | readOnly | — |
| `statement_reference` | string | Oui | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `format_label` | string | Oui | readOnly | — |
| `file` | string (uri) \| null | Non | — | — |
| `file_sha256` | string | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |
| `total_debits` | string (decimal) | Oui | readOnly | — |
| `total_credits` | string (decimal) | Oui | readOnly | — |
| `total_lines` | integer | Oui | readOnly | — |
| `reconciled_lines_count` | integer | Oui | readOnly | — |
| `status` | `Status394Enum` | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `lines` | Array<`BankStatementLine`> | Oui | readOnly | — |

---

### `PUT /api/treasury/statements/{id}/`

**Mettre à jour les métadonnées d'un relevé bancaire**

Modifie la référence, les dates ou les soldes déclarés d'un relevé bancaire.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Relevé bancaire / Mobile Money. |

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded, application/json`)

**Schéma :** `BankStatementRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `statement_reference` | string | Oui | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `file` | string (binary) \| null | Non | — | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankStatement`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `bank_account_number` | string | Oui | readOnly | — |
| `statement_reference` | string | Oui | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `format_label` | string | Oui | readOnly | — |
| `file` | string (uri) \| null | Non | — | — |
| `file_sha256` | string | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |
| `total_debits` | string (decimal) | Oui | readOnly | — |
| `total_credits` | string (decimal) | Oui | readOnly | — |
| `total_lines` | integer | Oui | readOnly | — |
| `reconciled_lines_count` | integer | Oui | readOnly | — |
| `status` | `Status394Enum` | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/treasury/statements/{id}/`

**Mise à jour partielle d'un relevé bancaire**

Modifie partiellement un relevé bancaire.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Relevé bancaire / Mobile Money. |

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded, application/json`)

**Schéma :** `PatchedBankStatementRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `bank_account` | string (uuid) | Non | — | — |
| `statement_reference` | string | Non | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `file` | string (binary) \| null | Non | — | — |
| `start_date` | string (date) | Non | — | — |
| `end_date` | string (date) | Non | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `BankStatement`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `bank_account_number` | string | Oui | readOnly | — |
| `statement_reference` | string | Oui | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `format_label` | string | Oui | readOnly | — |
| `file` | string (uri) \| null | Non | — | — |
| `file_sha256` | string | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |
| `total_debits` | string (decimal) | Oui | readOnly | — |
| `total_credits` | string (decimal) | Oui | readOnly | — |
| `total_lines` | integer | Oui | readOnly | — |
| `reconciled_lines_count` | integer | Oui | readOnly | — |
| `status` | `Status394Enum` | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/treasury/statements/{id}/`

**Supprimer un relevé bancaire importé**

Supprime un relevé bancaire et détache ses lignes non verrouillées.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Relevé bancaire / Mobile Money. |

#### Réponses possibles

- **`204`** — No response body
---

### `POST /api/treasury/statements/{id}/auto-reconcile/`

**Lancer ou relancer le moteur de rapprochement bancaire automatique sur un relevé**

Exécute l'algorithme d'appariement multi-critères (égalité inverse Débit Relevé ↔ Crédit Comptable ou Crédit Relevé ↔ Débit Comptable, fenêtre temporelle paramétrable `date_window_days` et similarité de libellé/référence) et génère optionnellement les écritures de frais bancaires/Mobile Money (`6318`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_auto_reconcile_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Relevé bancaire / Mobile Money. |

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded, application/json`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`

---

### `POST /api/treasury/statements/manual-match/`

**Apparier manuellement une ligne de relevé bancaire avec une ligne d'écriture du Grand Livre**

Lie manuellement une ligne d'extrait bancaire (`statement_line_id`) et une ligne comptable (`journal_line_id`) après vérification de la symétrie exacte des montants (Débit relevé = Crédit comptable ou Crédit relevé = Débit comptable), et met à jour l'avancement du relevé.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_manual_match_create`

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded, application/json`)

**Schéma :** `ManualReconcileRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `statement_line_id` | integer | Oui | — | — |
| `journal_line_id` | integer | Oui | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`

- **`400`** (`application/json`)
---

### `POST /api/treasury/statements/upload/`

**Importer un relevé bancaire ou Mobile Money (MT940, CSV, Excel, OFX, Wave, Orange) et lancer le pointage automatique**

Analyse un fichier d'extrait bancaire ou Mobile Money, vérifie l'absence de doublon par empreinte **SHA-256**, extrait toutes les lignes d'opérations, comptabilise automatiquement les frais/commissions Mobile Money (`6318`) et exécute l'algorithme de rapprochement automatique avec le Grand Livre.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `treasury_statements_upload_create`

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded, application/json`)

**Schéma :** `BankStatementUploadRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `bank_account_id` | string (uuid) | Oui | — | — |
| `file` | string (binary) | Oui | — | — |
| `auto_reconcile` | boolean | Non | default=true | — |
| `auto_generate_fees` | boolean | Non | default=true | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `BankStatementDetail`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `bank_account` | string (uuid) | Oui | — | — |
| `bank_account_name` | string | Oui | readOnly | — |
| `bank_account_number` | string | Oui | readOnly | — |
| `statement_reference` | string | Oui | max=150 | — |
| `source_format` | `SourceFormatEnum` | Non | — | — |
| `format_label` | string | Oui | readOnly | — |
| `file` | string (uri) \| null | Non | — | — |
| `file_sha256` | string | Oui | readOnly | — |
| `start_date` | string (date) | Oui | — | — |
| `end_date` | string (date) | Oui | — | — |
| `opening_balance` | string (decimal) | Non | — | — |
| `closing_balance` | string (decimal) | Non | — | — |
| `total_debits` | string (decimal) | Oui | readOnly | — |
| `total_credits` | string (decimal) | Oui | readOnly | — |
| `total_lines` | integer | Oui | readOnly | — |
| `reconciled_lines_count` | integer | Oui | readOnly | — |
| `status` | `Status394Enum` | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `lines` | Array<`BankStatementLine`> | Oui | readOnly | — |

- **`400`** (`application/json`)
- **`409`** (`application/json`)
---
