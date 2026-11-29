# 08. Ventes, Catalogue, Devis, Factures & Avoirs (`sales`)

> Cycle des Ventes à 360° : Catalogue articles & stocks, Devis/Proforma, Factures normalisées avec QR Code fiscal, Avoirs, Règlements, Réseau Miroir B2B et Balance Âgée (DSO).

**Nombre d'endpoints :** 19

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/sales/invoices/` | Lister les Devis, Factures de vente normalisées et Avoirs clients | `200 OK` |
| `POST` | `/api/sales/invoices/` | Créer un nouveau Devis ou une Facture client avec calcul automatique HT/TVA/TTC | — |
| `GET` | `/api/sales/invoices/{id}/` | Consulter le détail d'un Devis, d'une Facture client ou d'un Avoir | `200 OK` |
| `PUT` | `/api/sales/invoices/{id}/` | Modifier un Devis ou une Facture client en brouillon | — |
| `PATCH` | `/api/sales/invoices/{id}/` | Mise à jour partielle d'un Devis ou d'une Facture client en brouillon | — |
| `DELETE` | `/api/sales/invoices/{id}/` | Supprimer un Devis ou une Facture client en brouillon (interdit si validée) | — |
| `POST` | `/api/sales/invoices/{id}/convert-to-invoice/` | Convertir un Devis (QUOTE) en Facture client (INVOICE) en 1 clic | — |
| `POST` | `/api/sales/invoices/{id}/create-credit-note/` | Émettre un Avoir client (Note de Crédit) avec contre-passation VTE et réintégration en stock | — |
| `GET` | `/api/sales/invoices/{id}/download-pdf/` | Télécharger le PDF certifié de la Facture normalisée (avec QR Code fiscal) | `200 OK` |
| `POST` | `/api/sales/invoices/{id}/record-payment/` | Enregistrer un règlement client (acompte ou solde), générer l'écriture de trésorerie et lettrer le compte 4111 | — |
| `POST` | `/api/sales/invoices/{id}/validate/` | Valider définitivement la facture client, comptabiliser au journal VTE et déclencher le Miroir B2B | — |
| `GET` | `/api/sales/invoices/aging-balance/` | Calculer la Balance Âgée dynamique des créances clients (0-30j, 31-60j, 61-90j, >90j) et le DSO | `200 OK` |
| `GET` | `/api/sales/products/` | Lister le catalogue des produits, marchandises et prestations de services | `200 OK` |
| `POST` | `/api/sales/products/` | Ajouter un nouvel article ou service au catalogue | — |
| `GET` | `/api/sales/products/{id}/` | Consulter la fiche détaillée d'un article ou service | `200 OK` |
| `PUT` | `/api/sales/products/{id}/` | Mettre à jour intégralement la fiche d'un produit ou service | — |
| `PATCH` | `/api/sales/products/{id}/` | Mise à jour partielle d'un produit ou service | — |
| `DELETE` | `/api/sales/products/{id}/` | Supprimer un produit ou service du catalogue | — |
| `POST` | `/api/sales/products/{id}/adjust-stock/` | Ajuster manuellement le niveau de stock d'un article (Entrée, Sortie ou Inventaire) | — |

---

## Spécifications détaillées

### `GET /api/sales/invoices/`

**Lister les Devis, Factures de vente normalisées et Avoirs clients**

Retourne l'ensemble des documents commerciaux (`QUOTE`, `INVOICE`, `CREDIT_NOTE`) avec leurs lignes, montants HT/TVA/TTC, reste à payer, statut de règlement et écriture comptable liée au journal `VTE`.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `client` | `query` | string (uuid) | Non | — |
| `company` | `query` | string (uuid) | Non | — |
| `document_type` | `query` | "CREDIT_NOTE" \| "INVOICE" \| "ORDER" \| "PROFORMA" \| "QUOTE" | Non | * `QUOTE` - Devis Commercial * `PROFORMA` - Facture Proforma * `ORDER` - Bon de Commande Client * `INVOICE` - Facture de Vente Définitive * `CREDIT_NO |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |
| `status` | `query` | "CANCELLED" \| "DRAFT" \| "PAID" \| "PARTIALLY_PAID" \| "VALIDATED" | Non | * `DRAFT` - Brouillon * `VALIDATED` - Validé & Émis (Comptabilisé) * `PARTIALLY_PAID` - Partiellement Réglé * `PAID` - Soldé / Entièrement réglé * `CA |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedCustomerInvoiceList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`CustomerInvoice`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/sales/invoices/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=193, results=50)`

```json
{
  "count": 193,
  "next": "http://localhost:8000/api/sales/invoices/?page=2",
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "document_type",
    "document_type_label",
    "invoice_number",
    "client",
    "client_name",
    "client_code",
    "client_tax_identifier",
    "issue_date",
    "due_date",
    "status",
    "status_label",
    "taxable_amount_ht",
    "vat_amount",
    "sectoral_tax_rate",
    "sectoral_tax_amount",
    "withholding_rate",
    "withholding_amount",
    "fne_number",
    "total_amount_ttc",
    "paid_amount",
    "remaining_amount",
    "posted_entry",
    "posted_entry_number",
    "pdf_url",
    "qr_code_data",
    "origin_invoice",
    "mirror_invoice",
    "notes",
    "payment_terms_notes",
    "lines",
    "created_at",
    "updated_at",
    "created_by",
    "updated_by",
    "created_by_name",
    "updated_by_name"
  ],
  "firstResult": {
    "id": "c3b67574-4883-4a86-b8ba-a271db0a1c2a",
    "company": "db471423-d9cf-460c-9172-7d8898640699",
    "document_type": "INVOICE",
    "document_type_label": "Facture de Vente Définitive",
    "invoice_number": "FAC-IDN-2026-0075",
    "client": "329a2991-c705-4c0a-8307-47d25a
  // ... tronqué
```

---

### `POST /api/sales/invoices/`

**Créer un nouveau Devis ou une Facture client avec calcul automatique HT/TVA/TTC**

Génère un Devis (`QUOTE`) ou une Facture en brouillon (`INVOICE`) avec numérotation chrono-séquentielle automatique et calcul des remises, bases HT, TVA 18% et total TTC.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `CustomerInvoiceRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `client` | string (uuid) | Oui | — | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `notes` | string \| null | Non | — | — |
| `payment_terms_notes` | string \| null | Non | max=255 | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `CustomerInvoice`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `document_type_label` | string | Oui | readOnly | — |
| `invoice_number` | string | Oui | readOnly | — |
| `client` | string (uuid) | Oui | — | — |
| `client_name` | string | Oui | readOnly | — |
| `client_code` | string | Oui | readOnly | — |
| `client_tax_identifier` | string | Oui | readOnly | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `taxable_amount_ht` | string (decimal) | Oui | readOnly | — |
| `vat_amount` | string (decimal) | Oui | readOnly | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `total_amount_ttc` | string (decimal) | Oui | readOnly | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `remaining_amount` | string (decimal) | Oui | readOnly | — |
| `posted_entry` | string (uuid) \| null | Oui | readOnly | — |
| `posted_entry_number` | string | Oui | readOnly | — |
| `pdf_url` | string (uri) \| null | Oui | readOnly | — |
| `qr_code_data` | string \| null | Oui | readOnly | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `origin_invoice_number` | string | Oui | readOnly | — |
| `mirror_invoice` | string (uuid) \| null | Oui | readOnly | — |
| _... (+9 champs)_ | | | | Voir `openapi.json` |

---

### `GET /api/sales/invoices/{id}/`

**Consulter le détail d'un Devis, d'une Facture client ou d'un Avoir**

Retourne l'en-tête commercial, les coordonnées du client, le détail des lignes d'articles, la ventilation de la TVA, le QR Code fiscal et les références d'écritures comptables.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `CustomerInvoice`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `document_type_label` | string | Oui | readOnly | — |
| `invoice_number` | string | Oui | readOnly | — |
| `client` | string (uuid) | Oui | — | — |
| `client_name` | string | Oui | readOnly | — |
| `client_code` | string | Oui | readOnly | — |
| `client_tax_identifier` | string | Oui | readOnly | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `taxable_amount_ht` | string (decimal) | Oui | readOnly | — |
| `vat_amount` | string (decimal) | Oui | readOnly | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `total_amount_ttc` | string (decimal) | Oui | readOnly | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `remaining_amount` | string (decimal) | Oui | readOnly | — |
| `posted_entry` | string (uuid) \| null | Oui | readOnly | — |
| `posted_entry_number` | string | Oui | readOnly | — |
| `pdf_url` | string (uri) \| null | Oui | readOnly | — |
| `qr_code_data` | string \| null | Oui | readOnly | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `origin_invoice_number` | string | Oui | readOnly | — |
| `mirror_invoice` | string (uuid) \| null | Oui | readOnly | — |
| _... (+9 champs)_ | | | | Voir `openapi.json` |


#### Résultat du test en direct

- **URL testée :** `/api/sales/invoices/c3b67574-4883-4a86-b8ba-a271db0a1c2a/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "c3b67574-4883-4a86-b8ba-a271db0a1c2a",
  "company": "db471423-d9cf-460c-9172-7d8898640699",
  "document_type": "INVOICE",
  "document_type_label": "Facture de Vente Définitive",
  "invoice_number": "FAC-IDN-2026-0075",
  "client": "329a2991-c705-4c0a-8307-47d25a7873f7",
  "client_name": "SUPERMARCHÉ BON PRIX ABIDJAN",
  "client_code": "41110001",
  "client_tax_identifier": "CI-ABJ-01-2020-B14-01234",
  "issue_date": "2026-11-17",
  "due_date": "2026-12-17",
  "status": "VALIDATED",
  "status_label": "Validé & Émis (Comptabilisé)",
  "taxable_amount_ht": "900000.00",
  "vat_amount": "162000.00",
  "sectoral_tax_rate": "0.00",
  "sectoral_tax_amount": "0.00",
  "withholding_rate": "0.00",
  "withholding_amount": "0.00",
  "fne_number": null
}
```

---

### `PUT /api/sales/invoices/{id}/`

**Modifier un Devis ou une Facture client en brouillon**

Met à jour les informations d'un document commercial tant qu'il n'est pas validé et comptabilisé au journal des Ventes (`VTE`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `CustomerInvoiceRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `client` | string (uuid) | Oui | — | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `notes` | string \| null | Non | — | — |
| `payment_terms_notes` | string \| null | Non | max=255 | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `CustomerInvoice`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `document_type_label` | string | Oui | readOnly | — |
| `invoice_number` | string | Oui | readOnly | — |
| `client` | string (uuid) | Oui | — | — |
| `client_name` | string | Oui | readOnly | — |
| `client_code` | string | Oui | readOnly | — |
| `client_tax_identifier` | string | Oui | readOnly | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `taxable_amount_ht` | string (decimal) | Oui | readOnly | — |
| `vat_amount` | string (decimal) | Oui | readOnly | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `total_amount_ttc` | string (decimal) | Oui | readOnly | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `remaining_amount` | string (decimal) | Oui | readOnly | — |
| `posted_entry` | string (uuid) \| null | Oui | readOnly | — |
| `posted_entry_number` | string | Oui | readOnly | — |
| `pdf_url` | string (uri) \| null | Oui | readOnly | — |
| `qr_code_data` | string \| null | Oui | readOnly | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `origin_invoice_number` | string | Oui | readOnly | — |
| `mirror_invoice` | string (uuid) \| null | Oui | readOnly | — |
| _... (+9 champs)_ | | | | Voir `openapi.json` |

---

### `PATCH /api/sales/invoices/{id}/`

**Mise à jour partielle d'un Devis ou d'une Facture client en brouillon**

Modifie partiellement les notes, conditions de règlement ou dates d'échéance d'un document commercial.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedCustomerInvoiceRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `client` | string (uuid) | Non | — | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `notes` | string \| null | Non | — | — |
| `payment_terms_notes` | string \| null | Non | max=255 | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `CustomerInvoice`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `document_type_label` | string | Oui | readOnly | — |
| `invoice_number` | string | Oui | readOnly | — |
| `client` | string (uuid) | Oui | — | — |
| `client_name` | string | Oui | readOnly | — |
| `client_code` | string | Oui | readOnly | — |
| `client_tax_identifier` | string | Oui | readOnly | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `taxable_amount_ht` | string (decimal) | Oui | readOnly | — |
| `vat_amount` | string (decimal) | Oui | readOnly | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `total_amount_ttc` | string (decimal) | Oui | readOnly | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `remaining_amount` | string (decimal) | Oui | readOnly | — |
| `posted_entry` | string (uuid) \| null | Oui | readOnly | — |
| `posted_entry_number` | string | Oui | readOnly | — |
| `pdf_url` | string (uri) \| null | Oui | readOnly | — |
| `qr_code_data` | string \| null | Oui | readOnly | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `origin_invoice_number` | string | Oui | readOnly | — |
| `mirror_invoice` | string (uuid) \| null | Oui | readOnly | — |
| _... (+9 champs)_ | | | | Voir `openapi.json` |

---

### `DELETE /api/sales/invoices/{id}/`

**Supprimer un Devis ou une Facture client en brouillon (interdit si validée)**

Supprime un document commercial à l'état brouillon (`DRAFT`). Une facture validée est inaltérable et doit faire l'objet d'un Avoir (`create-credit-note`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Réponses possibles

- **`204`** — No response body
---

### `POST /api/sales/invoices/{id}/convert-to-invoice/`

**Convertir un Devis (QUOTE) en Facture client (INVOICE) en 1 clic**

Transforme un devis accepté par le client en facture de vente avec attribution d'un nouveau numéro séquentiel de facture et conservation intégrale des lignes et remises.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_convert_to_invoice_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `CustomerInvoice`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `document_type` | `DocumentTypeEnum` | Non | — | — |
| `document_type_label` | string | Oui | readOnly | — |
| `invoice_number` | string | Oui | readOnly | — |
| `client` | string (uuid) | Oui | — | — |
| `client_name` | string | Oui | readOnly | — |
| `client_code` | string | Oui | readOnly | — |
| `client_tax_identifier` | string | Oui | readOnly | — |
| `issue_date` | string (date) | Non | — | — |
| `due_date` | string (date) \| null | Non | — | — |
| `status` | `CustomerInvoiceStatusEnum` | Non | — | — |
| `status_label` | string | Oui | readOnly | — |
| `taxable_amount_ht` | string (decimal) | Oui | readOnly | — |
| `vat_amount` | string (decimal) | Oui | readOnly | — |
| `sectoral_tax_rate` | string (decimal) | Non | — | Ex: 2.5% Taxe Tourisme (4422), 5% Taxe Télécoms/TIC (4428), 3% Taxe District Mines/Eau (4428) |
| `sectoral_tax_amount` | string (decimal) | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | 7.5% (BNC/BTP PP), 2% ou 5% (TEE/RME) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | — |
| `total_amount_ttc` | string (decimal) | Oui | readOnly | — |
| `paid_amount` | string (decimal) | Non | — | — |
| `remaining_amount` | string (decimal) | Oui | readOnly | — |
| `posted_entry` | string (uuid) \| null | Oui | readOnly | — |
| `posted_entry_number` | string | Oui | readOnly | — |
| `pdf_url` | string (uri) \| null | Oui | readOnly | — |
| `qr_code_data` | string \| null | Oui | readOnly | — |
| `origin_invoice` | string (uuid) \| null | Non | — | — |
| `origin_invoice_number` | string | Oui | readOnly | — |
| `mirror_invoice` | string (uuid) \| null | Oui | readOnly | — |
| _... (+9 champs)_ | | | | Voir `openapi.json` |

---

### `POST /api/sales/invoices/{id}/create-credit-note/`

**Émettre un Avoir client (Note de Crédit) avec contre-passation VTE et réintégration en stock**

Crée et comptabilise un Avoir (`CREDIT_NOTE`) rattaché à une facture validée : génère l'écriture inverse au journal des Ventes (`VTE` : Débit `70x` + Débit `4431` / Crédit `4111xxxx`), réintègre les marchandises retournées en stock et solde la créance client.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_create_credit_note_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`201`** (`application/json`)

Type : `object`

---

### `GET /api/sales/invoices/{id}/download-pdf/`

**Télécharger le PDF certifié de la Facture normalisée (avec QR Code fiscal)**

Génère ou restitue le document PDF officiel de la facture de vente, du devis ou de l'avoir avec mentions légales OHADA (NCC/IFU, RCCM), tableau de TVA et QR Code d'authentification.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_download_pdf_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `string (binary)`


#### Résultat du test en direct

- **URL testée :** `/api/sales/invoices/c3b67574-4883-4a86-b8ba-a271db0a1c2a/download-pdf/`
- **Statut HTTP :** `200`
- **Forme réelle :** `string`

```json
"<binary 7168 bytes>"
```

---

### `POST /api/sales/invoices/{id}/record-payment/`

**Enregistrer un règlement client (acompte ou solde), générer l'écriture de trésorerie et lettrer le compte 4111**

Encaisse un paiement partiel ou total sur une facture client (par Virement/Chèque `521`, Mobile Money Wave/Orange `5521`/`5522` ou Espèces `5711` avec timbre fiscal éventuel), met à jour le reste à payer et lettre automatiquement la créance client (`4111xxxx`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_record_payment_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`

---

### `POST /api/sales/invoices/{id}/validate/`

**Valider définitivement la facture client, comptabiliser au journal VTE et déclencher le Miroir B2B**

Scelle une facture client en brouillon :
1. Génère et verrouille l'écriture comptable équilibrée au journal des Ventes (`VTE` : Débit `4111xxxx` / Crédit `701`–`706` + Crédit TVA collectée `4431`).
2. Décrémente les quantités en stock des articles matériels.
3. Génère le PDF normalisé muni du QR Code fiscal.
4. Si le client est abonné à FINANÇA (correspondance NCC/IFU), injecte automatiquement la facture d'achat miroir dans sa boîte de réception OCR.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_validate_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture Client / Devis. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`

---

### `GET /api/sales/invoices/aging-balance/`

**Calculer la Balance Âgée dynamique des créances clients (0-30j, 31-60j, 61-90j, >90j) et le DSO**

Analyse l'ensemble des créances clients non soldées à la date de référence, les ventile par tranche d'ancienneté de retard (`Non échu`, `1-30 jours`, `31-60 jours`, `61-90 jours`, `> 90 jours`), calcule le **DSO (Days Sales Outstanding)** en jours de chiffre d'affaires et identifie les clients prioritaires à relancer.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_invoices_aging_balance_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/sales/invoices/aging-balance/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "reference_date": "2026-11-27",
  "total_receivables": 0,
  "buckets": "{keys: not_due, days_1_30, days_31_60, days_61_90, over_90}",
  "buckets_percentage": "{keys: not_due, days_1_30, days_31_60, days_61_90, over_90}",
  "dso_days": 0,
  "total_suggested_provision": 0,
  "clients_details": "[Array(0)]"
}
```

---

### `GET /api/sales/products/`

**Lister le catalogue des produits, marchandises et prestations de services**

Retourne les articles et services commercialisés par la société avec leur référence SKU, prix unitaire HT, taux de TVA, niveau de stock actuel et compte de produit SYSCOHADA (`701` à `706`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_products_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `company` | `query` | string (uuid) | Non | — |
| `is_active` | `query` | boolean | Non | — |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `product_type` | `query` | "GOODS" \| "SERVICE" | Non | * `GOODS` - Marchandise (Bien stockable) * `SERVICE` - Prestation de service |
| `search` | `query` | string | Non | Un terme de recherche. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedProductList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`Product`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/sales/products/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=20, results=20)`

```json
{
  "count": 20,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "sku",
    "name",
    "description",
    "product_type",
    "unit_of_measure",
    "unit_price_ht",
    "default_tax_rate",
    "syscohada_account",
    "syscohada_account_code",
    "syscohada_account_name",
    "current_stock",
    "min_stock_alert",
    "is_active",
    "created_at",
    "created_by",
    "updated_by",
    "created_by_name",
    "updated_by_name"
  ],
  "firstResult": {
    "id": "089df072-95ca-4941-abec-e3d54711cf30",
    "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
    "sku": "WEB-MAINT",
    "name": "Contrat de Maintenance Web, Sécurité SSL & Infogérance Cloud",
    "description": "Contrat de Maintenance Web, Sécurité SSL & Infogérance Cloud - Garantie Constructeur / SLA Di-Tech Côte d'Ivoire",
    "product_type": "SERVICE",
    "unit_of_measure": "FORFAIT",
    "unit_price_ht": "250000.00",
    "default_tax_rate": "18.00",
    "syscohada_account": 81,
    "syscohada_account_code": "7061",
    "syscohada_account_name": "Services vendus dans la Région",
    "current_stock": "0.00",
    "min_stock_alert": "0.00",
    "is_active": true,
    "created_a
  // ... tronqué
```

---

### `POST /api/sales/products/`

**Ajouter un nouvel article ou service au catalogue**

Crée une nouvelle référence produit (`GOODS` avec suivi de stock ou `SERVICE`) rattachée à son compte de chiffre d'affaires SYSCOHADA (`701`, `702`, `706`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_products_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `ProductRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `sku` | string | Oui | max=60 | — |
| `name` | string | Oui | max=255 | — |
| `description` | string \| null | Non | — | — |
| `product_type` | `ProductTypeEnum` | Non | — | — |
| `unit_of_measure` | `UnitOfMeasureEnum` | Non | — | — |
| `unit_price_ht` | string (decimal) | Non | — | — |
| `default_tax_rate` | string (decimal) | Non | — | — |
| `syscohada_account` | integer | Oui | — | — |
| `current_stock` | string (decimal) | Non | — | — |
| `min_stock_alert` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `Product`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `sku` | string | Oui | max=60 | — |
| `name` | string | Oui | max=255 | — |
| `description` | string \| null | Non | — | — |
| `product_type` | `ProductTypeEnum` | Non | — | — |
| `unit_of_measure` | `UnitOfMeasureEnum` | Non | — | — |
| `unit_price_ht` | string (decimal) | Non | — | — |
| `default_tax_rate` | string (decimal) | Non | — | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `current_stock` | string (decimal) | Non | — | — |
| `min_stock_alert` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |

---

### `GET /api/sales/products/{id}/`

**Consulter la fiche détaillée d'un article ou service**

Retourne les caractéristiques commerciales, le stock disponible, le seuil d'alerte et l'imputation comptable par défaut d'un produit.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_products_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Article / Service. |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Product`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `sku` | string | Oui | max=60 | — |
| `name` | string | Oui | max=255 | — |
| `description` | string \| null | Non | — | — |
| `product_type` | `ProductTypeEnum` | Non | — | — |
| `unit_of_measure` | `UnitOfMeasureEnum` | Non | — | — |
| `unit_price_ht` | string (decimal) | Non | — | — |
| `default_tax_rate` | string (decimal) | Non | — | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `current_stock` | string (decimal) | Non | — | — |
| `min_stock_alert` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |


#### Résultat du test en direct

- **URL testée :** `/api/sales/products/089df072-95ca-4941-abec-e3d54711cf30/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "089df072-95ca-4941-abec-e3d54711cf30",
  "company": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
  "sku": "WEB-MAINT",
  "name": "Contrat de Maintenance Web, Sécurité SSL & Infogérance Cloud",
  "description": "Contrat de Maintenance Web, Sécurité SSL & Infogérance Cloud - Garantie Constructeur / SLA Di-Tech Côte d'Ivoire",
  "product_type": "SERVICE",
  "unit_of_measure": "FORFAIT",
  "unit_price_ht": "250000.00",
  "default_tax_rate": "18.00",
  "syscohada_account": 81,
  "syscohada_account_code": "7061",
  "syscohada_account_name": "Services vendus dans la Région",
  "current_stock": "0.00",
  "min_stock_alert": "0.00",
  "is_active": true,
  "created_at": "2026-11-10T12:57:46.136262Z",
  "created_by": 1,
  "updated_by": 1,
  "created_by_name": "admin",
  "updated_by_name": "admin"
}
```

---

### `PUT /api/sales/products/{id}/`

**Mettre à jour intégralement la fiche d'un produit ou service**

Modifie le prix HT, le taux de TVA, le compte comptable ou les seuils de stock d'un article.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_products_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Article / Service. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `ProductRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `sku` | string | Oui | max=60 | — |
| `name` | string | Oui | max=255 | — |
| `description` | string \| null | Non | — | — |
| `product_type` | `ProductTypeEnum` | Non | — | — |
| `unit_of_measure` | `UnitOfMeasureEnum` | Non | — | — |
| `unit_price_ht` | string (decimal) | Non | — | — |
| `default_tax_rate` | string (decimal) | Non | — | — |
| `syscohada_account` | integer | Oui | — | — |
| `current_stock` | string (decimal) | Non | — | — |
| `min_stock_alert` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Product`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `sku` | string | Oui | max=60 | — |
| `name` | string | Oui | max=255 | — |
| `description` | string \| null | Non | — | — |
| `product_type` | `ProductTypeEnum` | Non | — | — |
| `unit_of_measure` | `UnitOfMeasureEnum` | Non | — | — |
| `unit_price_ht` | string (decimal) | Non | — | — |
| `default_tax_rate` | string (decimal) | Non | — | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `current_stock` | string (decimal) | Non | — | — |
| `min_stock_alert` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |

---

### `PATCH /api/sales/products/{id}/`

**Mise à jour partielle d'un produit ou service**

Modifie un ou plusieurs champs d'un article du catalogue.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_products_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Article / Service. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedProductRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `sku` | string | Non | max=60 | — |
| `name` | string | Non | max=255 | — |
| `description` | string \| null | Non | — | — |
| `product_type` | `ProductTypeEnum` | Non | — | — |
| `unit_of_measure` | `UnitOfMeasureEnum` | Non | — | — |
| `unit_price_ht` | string (decimal) | Non | — | — |
| `default_tax_rate` | string (decimal) | Non | — | — |
| `syscohada_account` | integer | Non | — | — |
| `current_stock` | string (decimal) | Non | — | — |
| `min_stock_alert` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `Product`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `sku` | string | Oui | max=60 | — |
| `name` | string | Oui | max=255 | — |
| `description` | string \| null | Non | — | — |
| `product_type` | `ProductTypeEnum` | Non | — | — |
| `unit_of_measure` | `UnitOfMeasureEnum` | Non | — | — |
| `unit_price_ht` | string (decimal) | Non | — | — |
| `default_tax_rate` | string (decimal) | Non | — | — |
| `syscohada_account` | integer | Oui | — | — |
| `syscohada_account_code` | string | Oui | readOnly | — |
| `syscohada_account_name` | string | Oui | readOnly | — |
| `current_stock` | string (decimal) | Non | — | — |
| `min_stock_alert` | string (decimal) | Non | — | — |
| `is_active` | boolean | Non | — | — |
| `created_at` | string (date-time) | Oui | readOnly | — |
| `created_by` | integer \| null | Oui | readOnly | — |
| `updated_by` | integer \| null | Oui | readOnly | — |
| `created_by_name` | string | Oui | readOnly | — |
| `updated_by_name` | string | Oui | readOnly | — |

---

### `DELETE /api/sales/products/{id}/`

**Supprimer un produit ou service du catalogue**

Supprime une référence catalogue qui n'est pas rattachée à une facture de vente validée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_products_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Article / Service. |

#### Réponses possibles

- **`204`** — No response body
---

### `POST /api/sales/products/{id}/adjust-stock/`

**Ajuster manuellement le niveau de stock d'un article (Entrée, Sortie ou Inventaire)**

Met à jour la quantité en stock (`current_stock`) d'un produit matériel selon l'opération demandée : `ADD` (entrée en stock), `SUB` (sortie de stock) ou `SET` (inventaire physique).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `sales_products_adjust_stock_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Article / Service. |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`

---
