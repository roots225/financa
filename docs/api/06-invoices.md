# 06. Factures Fournisseurs & OCR/NLP (`invoices`)

> Moteur OCR & NLP d'ingestion des factures fournisseurs : Upload unitaire ou par lot (découpeur PDF), anti-doublon SHA-256 et imputation assistée au journal ACH.

**Nombre d'endpoints :** 10

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/invoices/` | Lister les factures fournisseurs numérisées avec filtrage multi-critères | `200 OK` |
| `POST` | `/api/invoices/` | Créer manuellement une fiche de document facture (métadonnées JSON) | — |
| `GET` | `/api/invoices/{id}/` | Consulter le détail d'une facture numérisée et ses métadonnées extraites par OCR/NLP | `200 OK` |
| `PUT` | `/api/invoices/{id}/` | Modifier les métadonnées extraites d'une facture (avant validation comptable) | — |
| `PATCH` | `/api/invoices/{id}/` | Mise à jour partielle des champs d'une facture numérisée | — |
| `DELETE` | `/api/invoices/{id}/` | Supprimer une facture brouillon (interdit si déjà comptabilisée) | — |
| `POST` | `/api/invoices/{id}/confirm/` | Confirmer les données extraites et générer l'écriture ACH équilibrée | — |
| `POST` | `/api/invoices/bulk-upload/` | Ingestion par lot (Bulk Upload) avec découpeur intelligent de PDF | — |
| `GET` | `/api/invoices/statuses/` | Lister les statuts disponibles du workflow de traitement des factures | `200 OK` |
| `POST` | `/api/invoices/upload/` | Ingérer une facture numérisée (PDF / Image) et déclencher l'extraction OCR & NLP | — |

---

## Spécifications détaillées

### `GET /api/invoices/`

**Lister les factures fournisseurs numérisées avec filtrage multi-critères**

Retourne la file de traitement des factures numérisées (`BROUILLON`, `COMPTABILISE`, `REJETE`), filtrable par société, fournisseur détecté, score de confiance OCR et période.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_list`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `company` | `query` | string (uuid) | Non | UUID de l'entreprise |
| `date_from` | `query` | string (date) | Non | Date facture début (AAAA-MM-JJ) |
| `date_to` | `query` | string (date) | Non | Date facture fin (AAAA-MM-JJ) |
| `invoice_number` | `query` | string | Non | Numéro de facture |
| `is_posted` | `query` | boolean | Non | Comptabilisée au journal ACH (True/False) |
| `max_ttc` | `query` | number | Non | Montant TTC maximum |
| `min_confidence` | `query` | number (float) | Non | Score de confiance IA minimum (0.0 à 1.0) |
| `min_ttc` | `query` | number | Non | Montant TTC minimum |
| `ordering` | `query` | string | Non | Quel champ utiliser pour classer les résultats. |
| `page` | `query` | integer | Non | Un numéro de page de l'ensemble des résultats. |
| `search` | `query` | string | Non | Un terme de recherche. |
| `status` | `query` | integer | Non | Identifiant du statut |
| `status_code` | `query` | string | Non | Code statut (BROUILLON, VERIFIE, COMPTABILISE, REJETE) |
| `status_id` | `query` | integer | Non | Identifiant du statut (1, 2, 3, 4) |
| `supplier` | `query` | string | Non | Fournisseur (recherche partielle insensible à la casse) |
| `tax_identifier` | `query` | string | Non | Identifiant fiscal (IFU / NIF / CCM) |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `PaginatedInvoiceDocumentList`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `count` | integer | Oui | — | — |
| `next` | string (uri) \| null | Non | — | — |
| `previous` | string (uri) \| null | Non | — | — |
| `results` | Array<`InvoiceDocument`> | Oui | — | — |


#### Résultat du test en direct

- **URL testée :** `/api/invoices/`
- **Statut HTTP :** `200`
- **Forme réelle :** `paginated(count=16, results=16)`

```json
{
  "count": 16,
  "next": null,
  "previous": null,
  "firstResultKeys": [
    "id",
    "company",
    "file",
    "file_hash",
    "original_filename",
    "file_type",
    "raw_text",
    "detected_supplier_name",
    "detected_tax_identifier",
    "detected_invoice_number",
    "detected_invoice_date",
    "total_amount_ttc",
    "vat_rate",
    "vat_amount",
    "taxable_amount_ht",
    "fne_number",
    "payment_mode",
    "is_gasoil_lubricant",
    "withholding_rate",
    "withholding_amount",
    "non_deductible_vat_amount",
    "is_fiscally_deductible",
    "matched_third_party",
    "suggested_account",
    "suggested_account_code",
    "suggested_account_name",
    "confidence_score",
    "status",
    "status_id",
    "status_code",
    "status_label",
    "status_detail",
    "posted_entry",
    "created_at",
    "updated_at",
    "created_by",
    "updated_by"
  ],
  "firstResult": {
    "id": "e998953e-a030-41d3-b707-58c78f7ab122",
    "company": "29e2d2b0-1ddc-4902-8254-cf169f560c77",
    "file": "http://localhost:8000/media/invoices/2026/11/03_facture_achat_marchandises.pdf",
    "file_hash": "f6323550bb2d647b080f4df29e692049098a6618ab0fe23c27bd76cd304ea1a9",
    
  // ... tronqué
```

---

### `POST /api/invoices/`

**Créer manuellement une fiche de document facture (métadonnées JSON)**

Crée un enregistrement de facture fournisseur à partir de métadonnées JSON (pour l'upload d'un fichier binaire PDF/image avec extraction OCR automatique, utiliser `POST /api/invoices/upload/`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `InvoiceDocumentRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (binary) | Oui | — | — |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `suggested_account` | integer \| null | Non | — | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status_id` | integer | Non | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `InvoiceDocument`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (uri) | Oui | — | — |
| `file_hash` | string | Oui | readOnly | Empreinte cryptographique unique pour empêcher les doublons de saisie |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `matched_third_party_name` | string | Oui | readOnly | — |
| `matched_third_party_code` | string | Oui | readOnly | — |
| `suggested_account` | integer \| null | Non | — | — |
| `suggested_account_code` | string | Oui | readOnly | — |
| `suggested_account_name` | string | Oui | readOnly | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status` | string | Oui | readOnly | — |
| _... (+10 champs)_ | | | | Voir `openapi.json` |

---

### `GET /api/invoices/{id}/`

**Consulter le détail d'une facture numérisée et ses métadonnées extraites par OCR/NLP**

Retourne le texte brut OCR, les champs structurés extraits (fournisseur, N° NCC/IFU, N° FNE, montants HT/TVA/TTC, score de confiance), le tiers rapproché et le compte de charge SYSCOHADA suggéré.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture numérisée (OCR). |

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `InvoiceDocument`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (uri) | Oui | — | — |
| `file_hash` | string | Oui | readOnly | Empreinte cryptographique unique pour empêcher les doublons de saisie |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `matched_third_party_name` | string | Oui | readOnly | — |
| `matched_third_party_code` | string | Oui | readOnly | — |
| `suggested_account` | integer \| null | Non | — | — |
| `suggested_account_code` | string | Oui | readOnly | — |
| `suggested_account_name` | string | Oui | readOnly | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status` | string | Oui | readOnly | — |
| _... (+10 champs)_ | | | | Voir `openapi.json` |


#### Résultat du test en direct

- **URL testée :** `/api/invoices/e998953e-a030-41d3-b707-58c78f7ab122/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "id": "e998953e-a030-41d3-b707-58c78f7ab122",
  "company": "29e2d2b0-1ddc-4902-8254-cf169f560c77",
  "file": "http://localhost:8000/media/invoices/2026/11/03_facture_achat_marchandises.pdf",
  "file_hash": "f6323550bb2d647b080f4df29e692049098a6618ab0fe23c27bd76cd304ea1a9",
  "original_filename": "03_facture_achat_marchandises.pdf",
  "file_type": "application/pdf",
  "raw_text": "SINO IMPORT CI\nZone Industrielle de Vridi, Abidjan\nRCCM : CI-ABJ-2009-B-3312\nNCC : 0765432A\n FACTURE\n N FA-2026-0091\n Date : 02/06/2026\nFOURNISSEUR\nSINO IMPORT CI\nZone Industrielle de Vridi, Abidjan\nRCCM : CI-ABJ-2009-B-3312\nNCC : 0765432A\nCLIENT\nIVOIRE DISTRIBUTION SARL\nZone 4, Rue du Commerce, Abidjan - Cote d'Ivoire\nRCCM : CI-ABJ-2015-B-1234 | NCC : 1102345K\nTel : 27 21 35 67 89 | Email : contact@ivoiredistribution.ci\nDesignation\nQte\nP.U. (FCFA)\nMontant HT (FCFA)\nPerceuse electrique Bosch 650W (import)\n50\n30 000\n1 500 000\nGroupe electrogene 3.5 KVA (import)\n10\n260 000\n2 600 000\nClimatiseur split 1.5 CV (import)\n20\n180 000\n3 600 000\nTotal HT\n7 700 000 FCFA\nTVA (18 %)\n1 386 000 FCFA\nTotal TTC\n9 086 000 FCFA\nMode de paiement : Virement bancaire\nEcheance de paieme
  // ... tronqué
```

---

### `PUT /api/invoices/{id}/`

**Modifier les métadonnées extraites d'une facture (avant validation comptable)**

Permet à l'opérateur de corriger ou compléter les champs détectés par l'OCR avant la génération de l'écriture définitive au journal ACH.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture numérisée (OCR). |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `InvoiceDocumentRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (binary) | Oui | — | — |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `suggested_account` | integer \| null | Non | — | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status_id` | integer | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `InvoiceDocument`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (uri) | Oui | — | — |
| `file_hash` | string | Oui | readOnly | Empreinte cryptographique unique pour empêcher les doublons de saisie |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `matched_third_party_name` | string | Oui | readOnly | — |
| `matched_third_party_code` | string | Oui | readOnly | — |
| `suggested_account` | integer \| null | Non | — | — |
| `suggested_account_code` | string | Oui | readOnly | — |
| `suggested_account_name` | string | Oui | readOnly | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status` | string | Oui | readOnly | — |
| _... (+10 champs)_ | | | | Voir `openapi.json` |

---

### `PATCH /api/invoices/{id}/`

**Mise à jour partielle des champs d'une facture numérisée**

Met à jour un sous-ensemble de champs (ex: compte de charge suggéré, numéro FNE, option gasoil 95% ou taux de retenue AIRSI/BNC) sur une facture en brouillon.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_partial_update`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture numérisée (OCR). |

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

**Schéma :** `PatchedInvoiceDocumentRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Non | — | — |
| `file` | string (binary) | Non | — | — |
| `original_filename` | string | Non | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `suggested_account` | integer \| null | Non | — | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status_id` | integer | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `InvoiceDocument`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (uri) | Oui | — | — |
| `file_hash` | string | Oui | readOnly | Empreinte cryptographique unique pour empêcher les doublons de saisie |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `matched_third_party_name` | string | Oui | readOnly | — |
| `matched_third_party_code` | string | Oui | readOnly | — |
| `suggested_account` | integer \| null | Non | — | — |
| `suggested_account_code` | string | Oui | readOnly | — |
| `suggested_account_name` | string | Oui | readOnly | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status` | string | Oui | readOnly | — |
| _... (+10 champs)_ | | | | Voir `openapi.json` |

---

### `DELETE /api/invoices/{id}/`

**Supprimer une facture brouillon (interdit si déjà comptabilisée)**

Supprime une facture numérisée non encore validée. Toute facture déjà comptabilisée au journal ACH est protégée contre la suppression par la piste d'audit AUDCIF.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_destroy`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture numérisée (OCR). |

#### Réponses possibles

- **`204`** — No response body
---

### `POST /api/invoices/{id}/confirm/`

**Confirmer les données extraites et générer l'écriture ACH équilibrée**

Valide les données d'une facture fournisseur en brouillon, crée le tiers auxiliaire `4011xxxx` s'il n'existe pas encore, applique les règles fiscales (TVA déductible `4452`, prorata Gasoil 95% `4452` + 5% `645`, retenue à la source `4478`, droit de timbre espèces `6462` si paiement comptant) et scelle l'écriture comptable équilibrée au journal des Achats (`ACH`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_confirm_create`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `id` | `path` | string (uuid) | Oui | Un(une) Chaîne UUID identifiant ce(cette) Facture numérisée (OCR). |

#### Corps de requête (`application/json`)

**Schéma :** `InvoiceConfirmRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `third_party_id` | string (uuid) \| null | Non | — | — |
| `account_id` | integer \| null | Non | — | — |
| `detected_supplier_name` | string | Non | — | — |
| `detected_tax_identifier` | string | Non | — | — |
| `detected_invoice_number` | string | Non | — | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | — |
| `taxable_amount_ht` | string (decimal) | Non | — | — |
| `vat_amount` | string (decimal) | Non | — | — |
| `fne_number` | string | Non | — | — |
| `payment_mode` | string | Non | — | — |
| `is_gasoil_lubricant` | boolean | Non | — | — |
| `withholding_rate` | string (decimal) | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `InvoiceDocument`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (uri) | Oui | — | — |
| `file_hash` | string | Oui | readOnly | Empreinte cryptographique unique pour empêcher les doublons de saisie |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `matched_third_party_name` | string | Oui | readOnly | — |
| `matched_third_party_code` | string | Oui | readOnly | — |
| `suggested_account` | integer \| null | Non | — | — |
| `suggested_account_code` | string | Oui | readOnly | — |
| `suggested_account_name` | string | Oui | readOnly | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status` | string | Oui | readOnly | — |
| _... (+10 champs)_ | | | | Voir `openapi.json` |

- **`400`** (`application/json`)
---

### `POST /api/invoices/bulk-upload/`

**Ingestion par lot (Bulk Upload) avec découpeur intelligent de PDF**

Permet d'uploader plusieurs factures d'un coup ou des scans de classeurs multipages.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_bulk_upload_create`

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded`)

**Schéma :** `InvoiceDocumentRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (binary) | Oui | — | — |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `suggested_account` | integer \| null | Non | — | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status_id` | integer | Non | — | — |


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`

- **`400`** (`application/json`)
---

### `GET /api/invoices/statuses/`

**Lister les statuts disponibles du workflow de traitement des factures**

Retourne les états normalisés du cycle de vie d'une pièce justificative (`BROUILLON`, `EN_VERIFICATION`, `COMPTABILISE`, `REJETE`) avec leurs libellés en français.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_statuses_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

**Schéma :** `InvoiceDocument`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (uri) | Oui | — | — |
| `file_hash` | string | Oui | readOnly | Empreinte cryptographique unique pour empêcher les doublons de saisie |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `matched_third_party_name` | string | Oui | readOnly | — |
| `matched_third_party_code` | string | Oui | readOnly | — |
| `suggested_account` | integer \| null | Non | — | — |
| `suggested_account_code` | string | Oui | readOnly | — |
| `suggested_account_name` | string | Oui | readOnly | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status` | string | Oui | readOnly | — |
| _... (+10 champs)_ | | | | Voir `openapi.json` |


#### Résultat du test en direct

- **URL testée :** `/api/invoices/statuses/`
- **Statut HTTP :** `200`
- **Forme réelle :** `array[4]`

```json
{
  "id": 1,
  "code": "BROUILLON",
  "label": "Brouillon IA (Prêt pour contrôle)",
  "description": "Facture importée par OCR/NLP en attente de vérification",
  "order": 1,
  "is_terminal": false
}
```

---

### `POST /api/invoices/upload/`

**Ingérer une facture numérisée (PDF / Image) et déclencher l'extraction OCR & NLP**

Téléverse un fichier justificatif (PDF ou image PNG/JPG), contrôle l'absence de doublon par empreinte **SHA-256**, extrait automatiquement les mentions fiscales (Fournisseur, NCC/IFU, Date, HT, TVA 18%, TTC), rapproche le fournisseur existant et suggère le compte de charge SYSCOHADA (`601` à `638`) par classification NLP.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `invoices_upload_create`

#### Corps de requête (`multipart/form-data, application/x-www-form-urlencoded`)

**Schéma :** `InvoiceUploadRequest`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `company_id` | string (uuid) | Oui | — | — |
| `file` | string (binary) | Oui | — | — |


#### Réponses possibles

- **`201`** (`application/json`)

**Schéma :** `InvoiceDocument`

| Champ | Type | Requis | Lecture seule / Options | Description |
| --- | --- | :---: | --- | --- |
| `id` | string (uuid) | Oui | readOnly | — |
| `company` | string (uuid) | Oui | — | — |
| `file` | string (uri) | Oui | — | — |
| `file_hash` | string | Oui | readOnly | Empreinte cryptographique unique pour empêcher les doublons de saisie |
| `original_filename` | string | Oui | max=255 | — |
| `file_type` | string | Non | max=50 | — |
| `raw_text` | string \| null | Non | — | — |
| `detected_supplier_name` | string \| null | Non | max=255 | — |
| `detected_tax_identifier` | string \| null | Non | max=60 | — |
| `detected_invoice_number` | string \| null | Non | max=100 | — |
| `detected_invoice_date` | string (date) \| null | Non | — | — |
| `total_amount_ttc` | string (decimal) \| null | Non | — | — |
| `vat_rate` | string (decimal) | Non | — | Taux légal OHADA (18%, 9%, 0%, 19.25% ou taux personnalisé) |
| `vat_amount` | string (decimal) \| null | Non | — | — |
| `taxable_amount_ht` | string (decimal) \| null | Non | — | — |
| `fne_number` | string \| null | Non | max=80 | Requis par le CGI pour la déductibilité de la charge et de la TVA |
| `payment_mode` | string | Non | max=25 | Un règlement en ESPECES > 250 000 FCFA rend la charge et la TVA non déductibles (Mobile Money exempté dès 2026) |
| `is_gasoil_lubricant` | boolean | Non | — | 95% en TVA récupérable (4452) et 5% en charge fiscale non déductible (645) |
| `withholding_rate` | string (decimal) | Non | — | 20% étranger (Art. 92), 7.5% libéral/BTP PP/consultant/artiste, 2% TEE/RME (Art. 84 bis) |
| `withholding_amount` | string (decimal) | Non | — | — |
| `non_deductible_vat_amount` | string (decimal) | Non | — | — |
| `is_fiscally_deductible` | boolean | Non | — | Faux si paiement en espèces > 250 000 FCFA ou absence de FNE |
| `matched_third_party` | string (uuid) \| null | Non | — | — |
| `matched_third_party_name` | string | Oui | readOnly | — |
| `matched_third_party_code` | string | Oui | readOnly | — |
| `suggested_account` | integer \| null | Non | — | — |
| `suggested_account_code` | string | Oui | readOnly | — |
| `suggested_account_name` | string | Oui | readOnly | — |
| `confidence_score` | number (double) | Non | — | Indice de certitude de l'extraction OCR et du rapprochement |
| `status` | string | Oui | readOnly | — |
| _... (+10 champs)_ | | | | Voir `openapi.json` |

- **`400`** (`application/json`)
- **`409`** (`application/json`)
---
