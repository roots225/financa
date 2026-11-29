# 05. Grand Livre, Pièces, Lettrage & TVA (`ledger`)

> Moteur du Grand Livre : Pièces comptables en partie double, Lettrage manuel et automatique 1-to-1, et Liquidation mensuelle de TVA (18% / 9%).

**Nombre d'endpoints :** 14

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/ledger/entries/` | Lister les pièces comptables du Grand Livre | `200 OK` |
| `POST` | `/api/ledger/entries/` | Saisir et comptabiliser une nouvelle pièce comptable en partie double | — |
| `GET` | `/api/ledger/entries/{id}/` | Consulter le détail d'une pièce comptable et ses lignes Débit/Crédit | `200 OK` |
| `PUT` | `/api/ledger/entries/{id}/` | Modifier une pièce comptable en brouillon (interdit si verrouillée) | — |
| `PATCH` | `/api/ledger/entries/{id}/` | Mise à jour partielle d'une pièce comptable en brouillon | — |
| `DELETE` | `/api/ledger/entries/{id}/` | Supprimer une pièce comptable en brouillon (interdit si verrouillée) | — |
| `GET` | `/api/ledger/letterings/` | Lister les opérations de lettrage comptable des comptes de tiers | `200 OK` |
| `GET` | `/api/ledger/letterings/{id}/` | Consulter le détail d'un groupe de lignes lettrées | `200 OK` |
| `POST` | `/api/ledger/letterings/auto-reconcile/` | Lancer le lettrage automatique 1-to-1 par montant exact pour un tiers | — |
| `POST` | `/api/ledger/letterings/reconcile/` | Effectuer un lettrage manuel sur un ensemble de lignes Débit/Crédit | — |
| `GET` | `/api/ledger/vat-declarations/` | Lister les déclarations mensuelles de TVA OHADA (18% / 9%) | `200 OK` |
| `GET` | `/api/ledger/vat-declarations/{id}/` | Consulter le détail d'une déclaration mensuelle de TVA | `200 OK` |
| `POST` | `/api/ledger/vat-declarations/calculate/` | Calculer le prévisionnel de déclaration de TVA pour un mois donné | `400` |
| `POST` | `/api/ledger/vat-declarations/post-liquidation/` | Comptabiliser et verrouiller l'écriture de liquidation de TVA au journal OD | — |

---

## Spécifications détaillées

### `GET /api/ledger/entries/`

**Lister les pièces comptables du Grand Livre**

Retourne la liste paginée des écritures comptables (`JournalEntry`) avec leurs lignes d'imputation (`JournalLine`), filtrables par journal (`ACH`, `VTE`, `BQ`, `CA`, `OD`, `AN`), exercice et statut de verrouillage.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_entries_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `fiscal_year` | `query` | string (uuid) | Non | — |
| `is_balanced` | `query` | boolean | Non | — |
| `is_locked` | `query` | boolean | Non | — |
| `journal` | `query` | string (uuid) | Non | — |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedJournalEntryList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`JournalEntry`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/ledger/entries/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=748, results=50)`

```json
{
  "count": 748,
  "next": "http://localhost:8000/api/ledger/entries/?page=2",
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "branch",
    "fiscal_year",
    "journal",
    "journal_code",
    "journal_name",
    "entry_number",
    "entry_date",
    "memo",
    "source_document_ref",
    "is_balanced",
    "is_locked",
    "lines",
    "created_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "dbd0df55-070f-4e0c-b835-d1e3e214dcf2",
    "company": "db471423-d9cf-460c-9172-7d8898640699",
    "branch": null,
    "fiscal_year": "84221eb4-8263-4064-9bf1-ef24341927dc",
    "journal": "18738c36-e7df-4a53-aa9f-18feef67513d",
    "journal_code": "BQ",
    "journal_name": "Journal de Banque",
    "entry_number": "AGIO-IDN-2026-11",
    "entry_date": "2026-11-22",
    "memo": "Frais bancaires et tenue de compte — 11/2026",
    "source_document_ref": "AVIS-DEBIT-2026-11",
    "is_balanced": true,
    "is_locked": true,
    "lines": [
      {
        "id": 6348,
        "account": 87,
        "account_code": "6311",
        "account_name": "Frais de tenue de compte",
        "third_party": null,
        "lettering": null,
        "due_date": 
  // ... tronqué
```

---

### `POST /api/ledger/entries/`

**Saisir et comptabiliser une nouvelle pièce comptable en partie double**

Enregistre une nouvelle écriture comptable au Grand Livre après vérification de la partie double stricte ($\sum \text{Débits} = \sum \text{Crédits}$).

**Tâche exécutée :**
- Attribue un numéro chrono-séquentiel unique verrouillé par `select_for_update()`.
- Si le règlement est en espèces (`CA`) au-delà du seuil légal (`5 000 FCFA` en CI), applique les règles de droit de timbre fiscal (`6462` / `5711`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_entries_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JournalEntryRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `entry_number` | string | Oui | max=50 | — |
| `entry_date` | string (date) | Oui | — | — |
| `memo` | string | Oui | max=255 | — |
| `source_document_ref` | string \| null | Non | max=100 | — |
| `is_locked` | boolean | Non | — | Verrouillée après validation définitive ou clôture d'exercice |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `JournalEntry`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `journal_name` | string | Oui | readOnly | — |
| `entry_number` | string | Oui | max=50 | — |
| `entry_date` | string (date) | Oui | — | — |
| `memo` | string | Oui | max=255 | — |
| `source_document_ref` | string \| null | Non | max=100 | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `is_locked` | boolean | Non | — | Verrouillée après validation définitive ou clôture d'exercice |
| `lines` | Array<`JournalLine`> | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/ledger/entries/{id}/`

**Consulter le détail d'une pièce comptable et ses lignes Débit/Crédit**

Retourne l'en-tête de la pièce comptable (numéro chrono-séquentiel, date, journal, libellé, statut `is_locked`) ainsi que toutes ses lignes d'imputation en partie double et leurs tiers associés.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_entries_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Pièce comptable. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JournalEntry`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `journal_name` | string | Oui | readOnly | — |
| `entry_number` | string | Oui | max=50 | — |
| `entry_date` | string (date) | Oui | — | — |
| `memo` | string | Oui | max=255 | — |
| `source_document_ref` | string \| null | Non | max=100 | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `is_locked` | boolean | Non | — | Verrouillée après validation définitive ou clôture d'exercice |
| `lines` | Array<`JournalLine`> | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/ledger/entries/dbd0df55-070f-4e0c-b835-d1e3e214dcf2/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "dbd0df55-070f-4e0c-b835-d1e3e214dcf2",
  "company": "db471423-d9cf-460c-9172-7d8898640699",
  "branch": null,
  "fiscal_year": "84221eb4-8263-4064-9bf1-ef24341927dc",
  "journal": "18738c36-e7df-4a53-aa9f-18feef67513d",
  "journal_code": "BQ",
  "journal_name": "Journal de Banque",
  "entry_number": "AGIO-IDN-2026-11",
  "entry_date": "2026-11-22",
  "memo": "Frais bancaires et tenue de compte — 11/2026",
  "source_document_ref": "AVIS-DEBIT-2026-11",
  "is_balanced": true,
  "is_locked": true,
  "lines": "[Array(2)]",
  "created_at": "2026-11-23T05:00:47.660803Z",
  "created_by": 1,
  "updated_by": 1
}
```

---

### `PUT /api/ledger/entries/{id}/`

**Modifier une pièce comptable en brouillon (interdit si verrouillée)**

Met à jour une écriture comptable non verrouillée (`is_locked=False`). Conformément à l'Article 17 de l'AUDCIF, toute modification d'une pièce verrouillée est rejetée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_entries_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Pièce comptable. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `JournalEntryRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `entry_number` | string | Oui | max=50 | — |
| `entry_date` | string (date) | Oui | — | — |
| `memo` | string | Oui | max=255 | — |
| `source_document_ref` | string \| null | Non | max=100 | — |
| `is_locked` | boolean | Non | — | Verrouillée après validation définitive ou clôture d'exercice |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JournalEntry`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `journal_name` | string | Oui | readOnly | — |
| `entry_number` | string | Oui | max=50 | — |
| `entry_date` | string (date) | Oui | — | — |
| `memo` | string | Oui | max=255 | — |
| `source_document_ref` | string \| null | Non | max=100 | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `is_locked` | boolean | Non | — | Verrouillée après validation définitive ou clôture d'exercice |
| `lines` | Array<`JournalLine`> | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `PATCH /api/ledger/entries/{id}/`

**Mise à jour partielle d'une pièce comptable en brouillon**

Modifie partiellement les métadonnées ou le statut d'une écriture comptable tant qu'elle n'est pas verrouillée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_entries_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Pièce comptable. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedJournalEntryRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `fiscal_year` | string (uuid) | Non | — | — |
| `journal` | string (uuid) | Non | — | — |
| `entry_number` | string | Non | max=50 | — |
| `entry_date` | string (date) | Non | — | — |
| `memo` | string | Non | max=255 | — |
| `source_document_ref` | string \| null | Non | max=100 | — |
| `is_locked` | boolean | Non | — | Verrouillée après validation définitive ou clôture d'exercice |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `JournalEntry`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `branch` | string (uuid) \| null | Non | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `journal` | string (uuid) | Oui | — | — |
| `journal_code` | string | Oui | readOnly | — |
| `journal_name` | string | Oui | readOnly | — |
| `entry_number` | string | Oui | max=50 | — |
| `entry_date` | string (date) | Oui | — | — |
| `memo` | string | Oui | max=255 | — |
| `source_document_ref` | string \| null | Non | max=100 | — |
| `is_balanced` | boolean | Oui | readOnly | — |
| `is_locked` | boolean | Non | — | Verrouillée après validation définitive ou clôture d'exercice |
| `lines` | Array<`JournalLine`> | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `DELETE /api/ledger/entries/{id}/`

**Supprimer une pièce comptable en brouillon (interdit si verrouillée)**

Supprime une écriture brouillon. Une écriture verrouillée (`is_locked=True`) est inaltérable et ne peut être annulée que par une écriture de contre-passation.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_entries_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Pièce comptable. |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/ledger/letterings/`

**Lister les opérations de lettrage comptable des comptes de tiers**

Retourne l'historique des rapprochements (codes de lettrage `AA`, `AB`...) effectués entre factures et règlements sur les comptes clients (`411`) et fournisseurs (`401`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_letterings_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `is_partial` | `query` | boolean | Non | — |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |
| `third_party` | `query` | string (uuid) | Non | — |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedLetteringList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Lettering`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/ledger/letterings/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=93, results=50)`

```json
{
  "count": 93,
  "next": "http://localhost:8000/api/ledger/letterings/?page=2",
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "third_party",
    "third_party_name",
    "letter_code",
    "matched_amount",
    "is_partial",
    "lines_count",
    "reconciled_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "1d5f9608-91a3-4f44-9574-6cd8c9baaebe",
    "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
    "third_party": "c1d429ce-a98b-46bd-a513-62dfdec51436",
    "third_party_name": "PHARMACIE DES LAGUNES SARL",
    "letter_code": "DO",
    "matched_amount": "6136000.00",
    "is_partial": false,
    "lines_count": 2,
    "reconciled_at": "2026-11-10T12:57:47.453846Z",
    "created_by": 1,
    "updated_by": 1
  }
}
```

---

### `GET /api/ledger/letterings/{id}/`

**Consulter le détail d'un groupe de lignes lettrées**

Retourne le code de lettrage, le tiers concerné, la date de rapprochement et la liste des lignes Débit/Crédit appariées.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_letterings_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Lettrage comptable. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Lettering`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `third_party` | string (uuid) | Oui | — | — |
| `third_party_name` | string | Oui | readOnly | — |
| `letter_code` | string | Oui | max=10 | — |
| `matched_amount` | string (decimal) | Oui | — | — |
| `is_partial` | boolean | Non | — | — |
| `lines_count` | integer | Oui | readOnly | — |
| `reconciled_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/ledger/letterings/1d5f9608-91a3-4f44-9574-6cd8c9baaebe/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "1d5f9608-91a3-4f44-9574-6cd8c9baaebe",
  "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
  "third_party": "c1d429ce-a98b-46bd-a513-62dfdec51436",
  "third_party_name": "PHARMACIE DES LAGUNES SARL",
  "letter_code": "DO",
  "matched_amount": "6136000.00",
  "is_partial": false,
  "lines_count": 2,
  "reconciled_at": "2026-11-10T12:57:47.453846Z",
  "created_by": 1,
  "updated_by": 1
}
```

---

### `POST /api/ledger/letterings/auto-reconcile/`

**Lancer le lettrage automatique 1-to-1 par montant exact pour un tiers**

Parcourt toutes les lignes non lettrées du tiers (`third_party_id`), détecte automatiquement les couples Facture (Débit/Crédit) ↔ Règlement de montant strictement identique et génère les codes de lettrage correspondants.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_letterings_auto_reconcile_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `LetteringRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `third_party` | string (uuid) | Oui | — | — |
| `letter_code` | string | Oui | max=10 | — |
| `matched_amount` | string (decimal) | Oui | — | — |
| `is_partial` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Lettering`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `third_party` | string (uuid) | Oui | — | — |
| `third_party_name` | string | Oui | readOnly | — |
| `letter_code` | string | Oui | max=10 | — |
| `matched_amount` | string (decimal) | Oui | — | — |
| `is_partial` | boolean | Non | — | — |
| `lines_count` | integer | Oui | readOnly | — |
| `reconciled_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `POST /api/ledger/letterings/reconcile/`

**Effectuer un lettrage manuel sur un ensemble de lignes Débit/Crédit**

Apparie manuellement deux ou plusieurs lignes comptables (`line_ids`) d'un même tiers (`third_party_id`), vérifie que la somme des débits égale la somme des crédits et leur attribue un code de lettrage alphabétique unique.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_letterings_reconcile_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `LetteringRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `third_party` | string (uuid) | Oui | — | — |
| `letter_code` | string | Oui | max=10 | — |
| `matched_amount` | string (decimal) | Oui | — | — |
| `is_partial` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Lettering`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `third_party` | string (uuid) | Oui | — | — |
| `third_party_name` | string | Oui | readOnly | — |
| `letter_code` | string | Oui | max=10 | — |
| `matched_amount` | string (decimal) | Oui | — | — |
| `is_partial` | boolean | Non | — | — |
| `lines_count` | integer | Oui | readOnly | — |
| `reconciled_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |

---

### `GET /api/ledger/vat-declarations/`

**Lister les déclarations mensuelles de TVA OHADA (18% / 9%)**

Retourne l'historique des déclarations mensuelles de TVA calculées ou comptabilisées pour la société (TVA collectée `443x`, TVA déductible `445x`, crédit de TVA `4449` et TVA nette à décaisser `4441`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_vat_declarations_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `period_month` | `query` | integer | Non | — |
| `period_year` | `query` | integer | Non | — |
| `status` | `query` | "DRAFT" \| "POSTED" | Non | * `DRAFT` - Brouillon / Prévisionnel * `POSTED` - Comptabilisé & Liquidé |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedVatDeclarationList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`VatDeclaration`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/ledger/vat-declarations/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=12, results=12)`

```json
{
  "count": 12,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "status_label",
    "created_at",
    "updated_at",
    "period_month",
    "period_year",
    "total_taxable_sales",
    "total_collected_goods",
    "total_collected_services",
    "total_deductible_goods",
    "total_deductible_transport",
    "total_deductible_services",
    "total_deductible_assets",
    "previous_credit_used",
    "net_vat_due",
    "new_vat_credit",
    "status",
    "created_by",
    "updated_by",
    "company",
    "fiscal_year",
    "posted_entry"
  ],
  "firstResult": {
    "id": "433f7857-860e-4b41-b6f5-98f411295ac8",
    "status_label": "Comptabilisé & Liquidé",
    "created_at": "2026-11-10T12:57:47.523745Z",
    "updated_at": "2026-11-10T12:57:47.523758Z",
    "period_month": 12,
    "period_year": 2025,
    "total_taxable_sales": "32820000.00",
    "total_collected_goods": "4701600.00",
    "total_collected_services": "1206000.00",
    "total_deductible_goods": "1890000.00",
    "total_deductible_transport": "0.00",
    "total_deductible_services": "83700.00",
    "total_deductible_assets": "0.00",
    "previous_credit_used": "0.00",
    "net_vat_due": "3933900
  // ... tronqué
```

---

### `GET /api/ledger/vat-declarations/{id}/`

**Consulter le détail d'une déclaration mensuelle de TVA**

Retourne la ventilation complète d'une déclaration mensuelle de TVA ainsi que la référence de l'écriture de liquidation au journal OD.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_vat_declarations_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Déclaration de TVA OHADA. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `VatDeclaration`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `period_month` | integer | Oui | min=0, max=32767 | — |
| `period_year` | integer | Oui | min=0, max=2147483647 | — |
| `total_taxable_sales` | string (decimal) | Non | — | — |
| `total_collected_goods` | string (decimal) | Non | — | — |
| `total_collected_services` | string (decimal) | Non | — | — |
| `total_deductible_goods` | string (decimal) | Non | — | — |
| `total_deductible_transport` | string (decimal) | Non | — | — |
| `total_deductible_services` | string (decimal) | Non | — | — |
| `total_deductible_assets` | string (decimal) | Non | — | — |
| `previous_credit_used` | string (decimal) | Non | — | — |
| `net_vat_due` | string (decimal) | Non | — | — |
| `new_vat_credit` | string (decimal) | Non | — | — |
| `status` | `VatDeclarationStatusEnum` | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `posted_entry` | string (uuid) \| null | Non | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/ledger/vat-declarations/433f7857-860e-4b41-b6f5-98f411295ac8/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "433f7857-860e-4b41-b6f5-98f411295ac8",
  "status_label": "Comptabilisé & Liquidé",
  "created_at": "2026-11-10T12:57:47.523745Z",
  "updated_at": "2026-11-10T12:57:47.523758Z",
  "period_month": 12,
  "period_year": 2025,
  "total_taxable_sales": "32820000.00",
  "total_collected_goods": "4701600.00",
  "total_collected_services": "1206000.00",
  "total_deductible_goods": "1890000.00",
  "total_deductible_transport": "0.00",
  "total_deductible_services": "83700.00",
  "total_deductible_assets": "0.00",
  "previous_credit_used": "0.00",
  "net_vat_due": "3933900.00",
  "new_vat_credit": "0.00",
  "status": "POSTED",
  "created_by": 1,
  "updated_by": 1,
  "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4"
}
```

---

### `POST /api/ledger/vat-declarations/calculate/`

**Calculer le prévisionnel de déclaration de TVA pour un mois donné**

Agrège les mouvements comptables du mois (`month`/`year`) sur les comptes de chiffre d'affaires (`70x`), de TVA collectée (`4431` à `4434`) et de TVA récupérable sur immobilisations, achats, transports et services (`4451` à `4454`), impute l'éventuel crédit de TVA antérieur (`4449`) et détermine la TVA nette à payer (`4441`) ou le nouveau crédit reportable.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_vat_declarations_calculate_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `VatDeclarationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `period_month` | integer | Oui | min=0, max=32767 | — |
| `period_year` | integer | Oui | min=0, max=2147483647 | — |
| `total_taxable_sales` | string (decimal) | Non | — | — |
| `total_collected_goods` | string (decimal) | Non | — | — |
| `total_collected_services` | string (decimal) | Non | — | — |
| `total_deductible_goods` | string (decimal) | Non | — | — |
| `total_deductible_transport` | string (decimal) | Non | — | — |
| `total_deductible_services` | string (decimal) | Non | — | — |
| `total_deductible_assets` | string (decimal) | Non | — | — |
| `previous_credit_used` | string (decimal) | Non | — | — |
| `net_vat_due` | string (decimal) | Non | — | — |
| `new_vat_credit` | string (decimal) | Non | — | — |
| `status` | `VatDeclarationStatusEnum` | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `posted_entry` | string (uuid) \| null | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `VatDeclaration`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `period_month` | integer | Oui | min=0, max=32767 | — |
| `period_year` | integer | Oui | min=0, max=2147483647 | — |
| `total_taxable_sales` | string (decimal) | Non | — | — |
| `total_collected_goods` | string (decimal) | Non | — | — |
| `total_collected_services` | string (decimal) | Non | — | — |
| `total_deductible_goods` | string (decimal) | Non | — | — |
| `total_deductible_transport` | string (decimal) | Non | — | — |
| `total_deductible_services` | string (decimal) | Non | — | — |
| `total_deductible_assets` | string (decimal) | Non | — | — |
| `previous_credit_used` | string (decimal) | Non | — | — |
| `net_vat_due` | string (decimal) | Non | — | — |
| `new_vat_credit` | string (decimal) | Non | — | — |
| `status` | `VatDeclarationStatusEnum` | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `posted_entry` | string (uuid) \| null | Non | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/ledger/vat-declarations/calculate/`
- **Statut HTTP :** `400`
- **Forme réelle :** `object`

```json
{
  "error": "Entreprise ou exercice comptable ouvert introuvable."
}
```

---

### `POST /api/ledger/vat-declarations/post-liquidation/`

**Comptabiliser et verrouiller l'écriture de liquidation de TVA au journal OD**

Valide définitivement la déclaration mensuelle de TVA et génère l'écriture comptable équilibrée au journal des Opérations Diverses (`OD`) : solde les comptes de TVA collectée (`443x` au Débit) et de TVA déductible (`445x` au Crédit) par le compte `4441` (État, TVA due) ou `4449` (État, crédit de TVA à reporter).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `ledger_vat_declarations_post_liquidation_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `VatDeclarationRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `period_month` | integer | Oui | min=0, max=32767 | — |
| `period_year` | integer | Oui | min=0, max=2147483647 | — |
| `total_taxable_sales` | string (decimal) | Non | — | — |
| `total_collected_goods` | string (decimal) | Non | — | — |
| `total_collected_services` | string (decimal) | Non | — | — |
| `total_deductible_goods` | string (decimal) | Non | — | — |
| `total_deductible_transport` | string (decimal) | Non | — | — |
| `total_deductible_services` | string (decimal) | Non | — | — |
| `total_deductible_assets` | string (decimal) | Non | — | — |
| `previous_credit_used` | string (decimal) | Non | — | — |
| `net_vat_due` | string (decimal) | Non | — | — |
| `new_vat_credit` | string (decimal) | Non | — | — |
| `status` | `VatDeclarationStatusEnum` | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `posted_entry` | string (uuid) \| null | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `VatDeclaration`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `status_label` | string | Oui | readOnly | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `updated_at` | string (date-time) | Oui | readOnly | — |
| `period_month` | integer | Oui | min=0, max=32767 | — |
| `period_year` | integer | Oui | min=0, max=2147483647 | — |
| `total_taxable_sales` | string (decimal) | Non | — | — |
| `total_collected_goods` | string (decimal) | Non | — | — |
| `total_collected_services` | string (decimal) | Non | — | — |
| `total_deductible_goods` | string (decimal) | Non | — | — |
| `total_deductible_transport` | string (decimal) | Non | — | — |
| `total_deductible_services` | string (decimal) | Non | — | — |
| `total_deductible_assets` | string (decimal) | Non | — | — |
| `previous_credit_used` | string (decimal) | Non | — | — |
| `net_vat_due` | string (decimal) | Non | — | — |
| `new_vat_credit` | string (decimal) | Non | — | — |
| `status` | `VatDeclarationStatusEnum` | Non | — | — |
| `created_by` | integer \| null | Non | — | — |
| `updated_by` | integer \| null | Non | — | — |
| `company` | string (uuid) | Oui | — | — |
| `fiscal_year` | string (uuid) | Oui | — | — |
| `posted_entry` | string (uuid) \| null | Non | — | — |

---
