# 03. Plan Comptable SYSCOHADA Révisé (`syscohada`)

> Référentiel du Plan Comptable SYSCOHADA Révisé (Classes 1 à 9, comptes à 2, 3 et 4 chiffres, recherche par mots-clés).

**Nombre d'endpoints :** 4

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/syscohada/accounts/` | Rechercher et filtrer les comptes du Plan Comptable SYSCOHADA Révisé | `200 OK` |
| `GET` | `/api/syscohada/accounts/{id}/` | Consulter le détail d'un compte comptable SYSCOHADA | `200 OK` |
| `GET` | `/api/syscohada/classes/` | Lister les 9 classes de comptes SYSCOHADA Révisé (Classes 1 à 9) | `200 OK` |
| `GET` | `/api/syscohada/classes/{code}/` | Consulter le détail d'une classe de comptes SYSCOHADA | `200 OK` |

---

## Spécifications détaillées

### `GET /api/syscohada/accounts/`

**Rechercher et filtrer les comptes du Plan Comptable SYSCOHADA Révisé**

Interroge le référentiel des comptes SYSCOHADA (comptes principaux et sous-comptes à 2, 3 et 4 chiffres) avec recherche plein-texte par numéro de compte (`code`), intitulé (`name`) ou mots-clés métier (`keywords`) pour l'imputation assistée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `syscohada_accounts_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `account_class` | `query` | integer | Non | — |
| `category` | `query` | "ACTIF" \| "CHARGE" \| "HORS_BILAN" \| "PASSIF" \| "PRODUIT" \| "TRESORERIE" | Non | * `ACTIF` - Actif * `PASSIF` - Passif * `CHARGE` - Charge * `PRODUIT` - Produit * `TRESORERIE` - Trésorerie * `HORS_BILAN` - Engagements Hors Bilan |
| `is_reconcilable` | `query` | boolean | Non | — |
| `level` | `query` | integer | Non | — |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedSyscohadaAccountList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`SyscohadaAccount`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/syscohada/accounts/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=109, results=50)`

```json
{
  "count": 109,
  "next": "http://localhost:8000/api/syscohada/accounts/?page=2",
  "previous": null,
  "firstResultKeys": [
    "id",
    "code",
    "name",
    "account_class",
    "class_name",
    "parent",
    "level",
    "category",
    "is_reconcilable",
    "keywords",
    "is_active"
  ],
  "firstResult": {
    "id": 91,
    "code": "1011",
    "name": "Capital social",
    "account_class": 1,
    "class_name": "COMPTES DE RESSOURCES DURABLES",
    "parent": null,
    "level": 4,
    "category": "PASSIF",
    "is_reconcilable": false,
    "keywords": null,
    "is_active": true
  }
}
```

---

### `GET /api/syscohada/accounts/{id}/`

**Consulter le détail d'un compte comptable SYSCOHADA**

Retourne les propriétés complètes d'un compte SYSCOHADA : code, intitulé, classe d'appartenance, compte parent, sens normal du solde, caractère lettrable (`is_reconcilable`) et mots-clés NLP associés.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `syscohada_accounts_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | integer | Oui | Un(une) valeur entière unique identifiant ce(cette) Compte SYSCOHADA. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `SyscohadaAccount`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | integer | Oui | readOnly | — |
| `code` | string | Oui | max=10 | — |
| `name` | string | Oui | max=255 | — |
| `account_class` | integer | Oui | min=0, max=32767 | — |
| `class_name` | string | Oui | readOnly | — |
| `parent` | integer \| null | Non | — | — |
| `level` | integer | Oui | min=0, max=32767 | 2 = Compte principal (2 chiffres), 3 = Sous-compte (3 chiffres), 4 = Divisionnaire (4 chiffres) |
| `category` | `CategoryEnum` | Oui | enum: ACTIF, PASSIF, CHARGE, PRODUIT, TRESORERIE, HORS_BILAN | * `ACTIF` - Actif * `PASSIF` - Passif * `CHARGE` - Charge * `PRODUIT` - Produit * `TRESORERIE` - Trésorerie * `HORS_BILAN` - Engagements Hor |
| `is_reconcilable` | boolean | Non | — | Indique si le compte est lettrable (ex: comptes de tiers 40, 41) |
| `keywords` | string \| null | Non | — | Mots-clés et synonymes en langage courant pour l'imputation automatique par IA/NLP |
| `is_active` | boolean | Non | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/syscohada/accounts/91/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": 91,
  "code": "1011",
  "name": "Capital social",
  "account_class": 1,
  "class_name": "COMPTES DE RESSOURCES DURABLES",
  "parent": null,
  "level": 4,
  "category": "PASSIF",
  "is_reconcilable": false,
  "keywords": null,
  "is_active": true
}
```

---

### `GET /api/syscohada/classes/`

**Lister les 9 classes de comptes SYSCOHADA Révisé (Classes 1 à 9)**

Retourne la nomenclature officielle des 9 classes du Plan Comptable SYSCOHADA Révisé (Comptes de bilan classes 1 à 5, Comptes de gestion classes 6 à 7, Comptes spéciaux classes 8 et 9).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `syscohada_classes_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

Tableau d'objets (AccountClass) :

**Schéma :** `AccountClass`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `code` | integer | Oui | min=0, max=32767 | — |
| `name` | string | Oui | max=150 | — |
| `category` | `CategoryEnum` | Non | enum: ACTIF, PASSIF, CHARGE, PRODUIT, TRESORERIE, HORS_BILAN | * `ACTIF` - Actif * `PASSIF` - Passif * `CHARGE` - Charge * `PRODUIT` - Produit * `TRESORERIE` - Trésorerie * `HORS_BILAN` - Engagements Hor |
| `description` | string \| null | Non | — | — |
| `accounts_count` | integer | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/syscohada/classes/`
- **Statut HTTP :** `200`
- **Forme réelle :** `array[9]`

```json
{
  "code": 1,
  "name": "COMPTES DE RESSOURCES DURABLES",
  "category": "PASSIF",
  "description": "Capitaux propres et dettes financières",
  "accounts_count": 3
}
```

---

### `GET /api/syscohada/classes/{code}/`

**Consulter le détail d'une classe de comptes SYSCOHADA**

Retourne l'intitulé officiel, la catégorie comptable et la description d'une classe SYSCOHADA identifiée par son code (`1` à `9`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `syscohada_classes_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `code` | `path` | integer | Oui | Un(une) valeur unique identifiant ce(cette) Classe de compte SYSCOHADA. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `AccountClass`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `code` | integer | Oui | min=0, max=32767 | — |
| `name` | string | Oui | max=150 | — |
| `category` | `CategoryEnum` | Non | enum: ACTIF, PASSIF, CHARGE, PRODUIT, TRESORERIE, HORS_BILAN | * `ACTIF` - Actif * `PASSIF` - Passif * `CHARGE` - Charge * `PRODUIT` - Produit * `TRESORERIE` - Trésorerie * `HORS_BILAN` - Engagements Hor |
| `description` | string \| null | Non | — | — |
| `accounts_count` | integer | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/syscohada/classes/1/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "code": 1,
  "name": "COMPTES DE RESSOURCES DURABLES",
  "category": "PASSIF",
  "description": "Capitaux propres et dettes financières",
  "accounts_count": 3
}
```

---
