# 04. Gestion des Tiers Clients & Fournisseurs (`third-parties`)

> Gestion des Tiers (Clients & Fournisseurs) et numérotation séquentielle automatique des comptes auxiliaires (4111xxxx / 4011xxxx).

**Nombre d'endpoints :** 7

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/third-parties/` | Lister et rechercher les tiers (Clients & Fournisseurs) | `200 OK` |
| `POST` | `/api/third-parties/` | Créer un nouveau tiers (avec génération automatique du compte auxiliaire) | — |
| `GET` | `/api/third-parties/{id}/` | Consulter la fiche détaillée d'un tiers et son compte auxiliaire | `200 OK` |
| `PUT` | `/api/third-parties/{id}/` | Mettre à jour intégralement la fiche d'un tiers | — |
| `PATCH` | `/api/third-parties/{id}/` | Mettre à jour partiellement les informations d'un tiers | — |
| `DELETE` | `/api/third-parties/{id}/` | Supprimer ou désactiver un tiers | — |
| `GET` | `/api/third-parties/next-code/` | Obtenir le prochain numéro de compte auxiliaire disponible (4011xxxx / 4111xxxx) | `200 OK` |

---

## Spécifications détaillées

### `GET /api/third-parties/`

**Lister et rechercher les tiers (Clients & Fournisseurs)**

Retourne le répertoire des tiers (Clients `4111xxxx` et Fournisseurs `4011xxxx`) avec filtrage par type (`CLIENT`, `SUPPLIER`), statut actif et recherche par nom, NCC/IFU, téléphone ou email.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `third_parties_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `is_active` | `query` | boolean | Non | — |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `party_type` | `query` | "CLIENT" \| "FOURNISSEUR" | Non | * `FOURNISSEUR` - Fournisseur * `CLIENT` - Client |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedThirdPartyList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`ThirdParty`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/third-parties/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=40, results=40)`

```json
{
  "count": 40,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "party_type",
    "party_type_label",
    "code",
    "name",
    "tax_identifier",
    "email",
    "phone",
    "address",
    "payment_terms_days",
    "default_account",
    "default_account_code",
    "default_account_name",
    "legal_entity_type",
    "legal_entity_type_label",
    "is_resident",
    "tax_regime",
    "tax_regime_label",
    "withholding_category",
    "withholding_category_label",
    "has_property_tax_clearance",
    "applicable_withholding_rate",
    "is_active",
    "created_at",
    "created_by",
    "updated_by",
    "created_by_name",
    "updated_by_name"
  ],
  "firstResult": {
    "id": "b1786937-9bb5-48d7-8479-0b1d040693c9",
    "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
    "party_type": "FOURNISSEUR",
    "party_type_label": "Fournisseur",
    "code": "40110001",
    "name": "WEST AFRICA IT DISTRIBUTION (GROSSISTE)",
    "tax_identifier": "CI-ABJ-01-2015-B14-01010",
    "email": "sales@waitd.ci",
    "phone": "+225 27 21 75 00 00",
    "address": "Abidjan, Côte d'Ivoire",
    "payment_terms_days": 30,
    "default_account": 40,
    "d
  // ... tronqué
```

---

### `POST /api/third-parties/`

**Créer un nouveau tiers (avec génération automatique du compte auxiliaire)**

Enregistre un nouveau Client ou Fournisseur. Si le champ `code` est omis, le moteur génère automatiquement le prochain numéro de compte auxiliaire séquentiel (`41110001`, `40110001`, etc.).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `third_parties_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `ThirdPartyRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `party_type` | `PartyTypeEnum` | Oui | — | — |
| `code` | string | Oui | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Oui | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `ThirdParty`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `party_type` | `PartyTypeEnum` | Oui | — | — |
| `party_type_label` | string | Oui | readOnly | — |
| `code` | string | Oui | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Oui | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `default_account_code` | string | Oui | readOnly | — |
| `default_account_name` | string | Oui | readOnly | — |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `legal_entity_type_label` | string | Oui | readOnly | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `withholding_category_label` | string | Oui | readOnly | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `applicable_withholding_rate` | string (decimal) | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |

---

### `GET /api/third-parties/{id}/`

**Consulter la fiche détaillée d'un tiers et son compte auxiliaire**

Retourne les coordonnées fiscales (N° NCC / IFU), le compte collectif de rattachement (`4111` ou `4011`) et le code de compte auxiliaire unique du tiers.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `third_parties_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Tiers (Client / Fournisseur). |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `ThirdParty`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `party_type` | `PartyTypeEnum` | Oui | — | — |
| `party_type_label` | string | Oui | readOnly | — |
| `code` | string | Oui | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Oui | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `default_account_code` | string | Oui | readOnly | — |
| `default_account_name` | string | Oui | readOnly | — |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `legal_entity_type_label` | string | Oui | readOnly | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `withholding_category_label` | string | Oui | readOnly | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `applicable_withholding_rate` | string (decimal) | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/third-parties/b1786937-9bb5-48d7-8479-0b1d040693c9/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "b1786937-9bb5-48d7-8479-0b1d040693c9",
  "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
  "party_type": "FOURNISSEUR",
  "party_type_label": "Fournisseur",
  "code": "40110001",
  "name": "WEST AFRICA IT DISTRIBUTION (GROSSISTE)",
  "tax_identifier": "CI-ABJ-01-2015-B14-01010",
  "email": "sales@waitd.ci",
  "phone": "+225 27 21 75 00 00",
  "address": "Abidjan, Côte d'Ivoire",
  "payment_terms_days": 30,
  "default_account": 40,
  "default_account_code": "6011",
  "default_account_name": "Achats de marchandises dans la Région",
  "legal_entity_type": "PERSONNE_MORALE",
  "legal_entity_type_label": "Société / Personne Morale",
  "is_resident": true,
  "tax_regime": "RNI",
  "tax_regime_label": "Réel Normal (RNI > 500M)",
  "withholding_category": "AUCUNE"
}
```

---

### `PUT /api/third-parties/{id}/`

**Mettre à jour intégralement la fiche d'un tiers**

Modifie l'ensemble des informations administratives, fiscales (NCC/IFU) et comptables d'un client ou fournisseur existant.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `third_parties_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Tiers (Client / Fournisseur). |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `ThirdPartyRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `party_type` | `PartyTypeEnum` | Oui | — | — |
| `code` | string | Oui | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Oui | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `ThirdParty`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `party_type` | `PartyTypeEnum` | Oui | — | — |
| `party_type_label` | string | Oui | readOnly | — |
| `code` | string | Oui | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Oui | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `default_account_code` | string | Oui | readOnly | — |
| `default_account_name` | string | Oui | readOnly | — |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `legal_entity_type_label` | string | Oui | readOnly | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `withholding_category_label` | string | Oui | readOnly | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `applicable_withholding_rate` | string (decimal) | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |

---

### `PATCH /api/third-parties/{id}/`

**Mettre à jour partiellement les informations d'un tiers**

Modifie un ou plusieurs champs spécifiques (ex: numéro NCC/IFU, téléphone, email, délai de paiement) de la fiche d'un tiers.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `third_parties_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Tiers (Client / Fournisseur). |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedThirdPartyRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `party_type` | `PartyTypeEnum` | Non | — | — |
| `code` | string | Non | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Non | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `ThirdParty`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `party_type` | `PartyTypeEnum` | Oui | — | — |
| `party_type_label` | string | Oui | readOnly | — |
| `code` | string | Oui | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Oui | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `default_account_code` | string | Oui | readOnly | — |
| `default_account_name` | string | Oui | readOnly | — |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `legal_entity_type_label` | string | Oui | readOnly | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `withholding_category_label` | string | Oui | readOnly | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `applicable_withholding_rate` | string (decimal) | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |

---

### `DELETE /api/third-parties/{id}/`

**Supprimer ou désactiver un tiers**

Supprime la fiche d'un tiers n'ayant pas encore fait l'objet d'écritures comptables verrouillées au Grand Livre.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `third_parties_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Tiers (Client / Fournisseur). |

#### Réponses possibles

- **`204`** — No response body
---

### `GET /api/third-parties/next-code/`

**Obtenir le prochain numéro de compte auxiliaire disponible (4011xxxx / 4111xxxx)**

Calcule et réserve virtuellement le prochain code auxiliaire séquentiel SYSCOHADA disponible pour un nouveau Fournisseur (`4011xxxx`) ou un nouveau Client (`4111xxxx`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `third_parties_next_code_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `ThirdParty`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `party_type` | `PartyTypeEnum` | Oui | — | — |
| `party_type_label` | string | Oui | readOnly | — |
| `code` | string | Oui | max=20 | Numéro auxiliaire rattaché au compte collectif SYSCOHADA 4011 ou 4111 |
| `name` | string | Oui | max=255 | — |
| `tax_identifier` | string \| null | Non | max=60 | — |
| `email` | string (email) \| string | Non | — | — |
| `phone` | string \| null | Non | max=50 | — |
| `address` | string \| null | Non | — | — |
| `payment_terms_days` | integer | Non | min=0, max=2147483647 | Délai accordé pour calculer la date d'échéance des factures |
| `default_account` | integer \| null | Non | — | Permet au système d'imputer automatiquement les factures de ce tiers |
| `default_account_code` | string | Oui | readOnly | — |
| `default_account_name` | string | Oui | readOnly | — |
| `legal_entity_type` | `LegalEntityTypeEnum` | Non | — | — |
| `legal_entity_type_label` | string | Oui | readOnly | — |
| `is_resident` | boolean | Non | — | Si Faux : Prestataire étranger soumis à la retenue à la source de 20% (Art. 92 CGI) |
| `tax_regime` | `ThirdPartyTaxRegimeEnum` | Non | — | — |
| `tax_regime_label` | string | Oui | readOnly | — |
| `withholding_category` | `WithholdingCategoryEnum` | Non | — | — |
| `withholding_category_label` | string | Oui | readOnly | — |
| `has_property_tax_clearance` | boolean | Non | — | Si Vrai : le bailleur a prouvé le paiement de son impôt foncier annuel, aucune retenue de 12%/15% n'est opérée |
| `applicable_withholding_rate` | string (decimal) | Oui | readOnly | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/third-parties/next-code/?company_id=80a1729b-3d14-4b68-ad8e-98c1ff1689b4&type=CLIENT`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "next_code": "40110009",
  "party_type": "FOURNISSEUR"
}
```

---
