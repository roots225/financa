# 09. États Financiers, Liasse Fiscale & Simulateurs (`reports`)

> États Financiers SYSCOHADA Révisé, Tableaux de bord enrichis & Ratios BCEAO, Liasse Fiscale Excel/PDF et Simulateurs Fiscaux OHADA (Paie ITS/CNPS, IS vs IMF, Retenues AIRSI/BNC/Loyers D-111/RL, Enregistrement & Assurances).

**Nombre d'endpoints :** 16

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/reports/balance-sheet/` | Bilan Normalisé Actif et Passif (SYSCOHADA Révisé — Système Normal) | `200 OK` |
| `GET` | `/api/reports/cash-flow/` | Tableau des Flux de Trésorerie (TFT / ex-TAFIRE SYSCOHADA Révisé) | `200 OK` |
| `GET` | `/api/reports/corporate-tax/` | Calcul du Résultat Fiscal, Arbitrage IS (891) vs IMF (895) et Échéancier des Acomptes | `200 OK` |
| `GET` | `/api/reports/enriched-analysis/` | États Financiers Enrichis Dynamiques (Bilan Fonctionnel & Ratios BCEAO, Compte de Résultat 12 Mois & 9 SIG, TFT & Cycle Cash) | `200 OK` |
| `GET` | `/api/reports/event-duties-simulator/` | Calculateur des Droits d'enregistrement (646 : Bail, Capital, Cessions) & Taxes d'Assurance (625) — GET | `200 OK` |
| `POST` | `/api/reports/event-duties-simulator/` | Simuler les Droits d'enregistrement (646) ou Taxes d'Assurance (625) et obtenir l'écriture SYSCOHADA (POST JSON) | `200 OK` |
| `GET` | `/api/reports/fiscal-calendar/` | Calendrier Fiscal annuel personnalisé selon le pays et le régime de la société (TEE, RME, RSI, RNI) | `200 OK` |
| `GET` | `/api/reports/fiscal-parameters/` | Référentiel Multi-Pays OHADA des paramètres fiscaux datés et profils nationaux (CI, BF, SN, BJ) | `200 OK` |
| `GET` | `/api/reports/general-ledger/` | Grand Livre général et auxiliaire par compte (SYSCOHADA Révisé) | `200 OK` |
| `GET` | `/api/reports/income-statement/` | Compte de Résultat par nature et cascade des 9 SIG (SYSCOHADA Révisé) | `200 OK` |
| `GET` | `/api/reports/payroll-simulator/` | Simulateur de Paie Multi-Pays OHADA (GET : ITS/CNPS/CMU/FDFP en CI ou IUTS/CNSS/TPA au BF) | `200 OK` |
| `POST` | `/api/reports/payroll-simulator/` | Simuler un bulletin de paie et générer le schéma d'écriture comptable (POST JSON) | `200 OK` |
| `GET` | `/api/reports/tax-package/excel/` | Télécharger la Liasse Fiscale officielle multi-onglets au format Excel (.xlsx) | `200 OK` |
| `GET` | `/api/reports/tax-package/pdf/` | Télécharger la Liasse Fiscale officielle certifiée au format PDF | `200 OK` |
| `GET` | `/api/reports/trial-balance/` | Balance générale des comptes à 6 colonnes (SYSCOHADA Révisé) | `200 OK` |
| `GET` | `/api/reports/withholding-declarations/` | Attestations Individuelles de Retenue à la Source, Déclaration Loyers DGI D-111/RL & État Annuel 2% | `200 OK` |

---

## Spécifications détaillées

### `GET /api/reports/balance-sheet/`

**Bilan Normalisé Actif et Passif (SYSCOHADA Révisé — Système Normal)**

Construit en temps réel le **Bilan Patrimonial Normalisé SYSCOHADA Révisé** :
- **Actif (`AD` à `BZ`) :** Actif Immobilisé, Actif Circulant, Trésorerie-Actif, ventilés en **Brut**, **Amortissements/Dépréciations** et **Net**.
- **Passif (`CA` à `DZ`) :** Capitaux Propres (incluant dynamiquement le **Résultat Net de l'exercice**), Dettes Financières, Passif Circulant et Trésorerie-Passif.
- Garantit la règle d'or $\text{Total Actif Net} \equiv \text{Total Passif}$ (`Écart = 0.00 FCFA`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_balance_sheet_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/balance-sheet/?fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, tax_identifier}",
  "fiscal_year": "{keys: id, name}",
  "actif": "{keys: actif_immobilise, actif_circulant, tresorerie_actif, ecarts_conversion_actif, total_general}",
  "passif": "{keys: capitaux_propres, dettes_financieres, passif_circulant, tresorerie_passif, ecarts_conversion_passif, total_general}",
  "is_balanced": true,
  "discrepancy": "0.00",
  "generated_at": "2026-11-27T22:02:00.682868+00:00"
}
```

---

### `GET /api/reports/cash-flow/`

**Tableau des Flux de Trésorerie (TFT / ex-TAFIRE SYSCOHADA Révisé)**

Produit le **Tableau des Flux de Trésorerie (TFT SYSCOHADA Révisé, réf. `FA` à `FZ`)** expliquant la variation de liquidité entre l'ouverture et la clôture :
- **Flux Opérationnels (`FA`→`FG`) :** Capacité d'Autofinancement Globale (`CAFG`) et variation du BFR d'exploitation (Stocks, Créances, Dettes).
- **Flux d'Investissement (`FI`→`FL`) :** Acquisitions et cessions d'immobilisations incorporelles, corporelles et financières.
- **Flux de Financement (`FM`→`FQ`) :** Apports en capital, subventions, dividendes, nouveaux emprunts et remboursements.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_cash_flow_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/cash-flow/?fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, tax_identifier}",
  "fiscal_year": "{keys: id, name}",
  "tresorerie_ouverture": "{keys: actif, passif, nette}",
  "flux_operationnels": "{keys: cafg, var_stocks, var_creances, var_dettes_exploitation, delta_bfr, total}",
  "flux_investissement": "{keys: acquisitions_immobilisations, cessions_immobilisations, total}",
  "flux_financement": "{keys: augmentation_capital, nouveaux_emprunts, remboursements_emprunts, dividendes_verses, total}",
  "tresorerie_cloture": "{keys: actif, passif, nette}",
  "synthese": "{keys: variation_treso_calculee, variation_treso_reelle, ecart}",
  "generated_at": "2026-11-27T22:02:01.127091+00:00"
}
```

---

### `GET /api/reports/corporate-tax/`

**Calcul du Résultat Fiscal, Arbitrage IS (891) vs IMF (895) et Échéancier des Acomptes**

Détermine le résultat fiscal de l'exercice à partir du Résultat Net comptable et des réintégrations fiscales automatiques (amendes/pénalités `671`, quote-part `5%` TVA gasoil non récupérable `645`), puis arbitre entre l'**Impôt sur les Sociétés (`IS`, compte `891`)** et l'**Impôt Minimum Forfaitaire (`IMF`, compte `895`)** selon le pays (`CI` : IS `25%` vs IMF `0,5% TTC` plancher `3M` RNI / `500k` RSI ; `BF` : IS `27,5%` vs IMF `0,5% HT`) avec calcul des 3 acomptes tiers et des réductions CGA / Startup.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_corporate_tax_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `company_id` | `query` | string | Non | ID de la société |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/corporate-tax/?company_id=29e2d2b0-1ddc-4902-8254-cf169f560c77&fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, tax_regime, business_sector, is_cga_member, has_accounting_firm_mandate, is_labeled_startup, is_first_fiscal_year}",
  "fiscal_year": "{keys: id, name}",
  "turnover": "{keys: ca_ht, vat_collected, ca_ttc}",
  "fiscal_result_bridge": "{keys: accounting_result_before_tax, base_non_deductible_reintegrations, foreign_services_excess_reintegration, fiscally_reintegrated_charges, net_taxable_profit}",
  "tax_arbitration": "{keys: calculated_is_891, calculated_imf_895, forfait_tax_641, applied_tax_type, syscohada_expense_account, syscohada_liability_account, gross_tax_due, imputable_withholding_credits_449, net_tax_to_pay}",
  "installments_schedule_n_plus_1": "[Array(3)]",
  "country_profile": "{keys: country_code, country_name, tax_administration, tax_id_label, e_invoice_label, social_org_label, salary_tax_label, employer_tax_label, vat_standard_rate, vat_reduced_rate}",
  "regime_recommendation": "{keys: country_code, annual_turnover_ttc, recommended_regime, description, is_vat_subject}"
}
```

---

### `GET /api/reports/enriched-analysis/`

**États Financiers Enrichis Dynamiques (Bilan Fonctionnel & Ratios BCEAO, Compte de Résultat 12 Mois & 9 SIG, TFT & Cycle Cash)**

Génère en une seule passe SQL sur le Grand Livre PostgreSQL le dossier complet d'**Intelligence Financière Enrichie SYSCOHADA Révisé & BCEAO** :
1. **Bilan Patrimonial & Fonctionnel Enrichi (`bilan`) :** Postes `AD` à `DZ` avec drill-down aux sous-comptes à 3 et 4 chiffres, équilibre fonctionnel $\text{FRNG} - \text{BFR} = \text{TN}$, **6 Ratios de Structure comparés aux normes prudentielles BCEAO** et diagnostic automatisé (Forces, Vigilance, Recommandations).
2. **Compte de Résultat & Cascade SIG Mensuelle (`compte_resultat`) :** Matrice mensuelle réelle sur **12 mois (`Janvier` à `Décembre` + `Total Annuel`)** des **9 SIG SYSCOHADA** + `CAF`, et **6 Ratios de Rentabilité** (`EBE/CA`, `RE/CA`, `RN/CA`, `VA/CA`, `Personnel/VA`, `ROE`).
3. **Tableau des Flux de Trésorerie & Cycle Cash (`flux_tresorerie`) :** TFT indirect (`FA` à `FZ`), Waterfall `RN → Trésorerie`, courbe mensuelle de trésorerie sur 12 mois, délais de rotation **DSO / DIO / DPO / CCC** et paramètres de base du simulateur What-If.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_enriched_analysis_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/enriched-analysis/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, tax_number, country_code, tax_regime, business_sector}",
  "fiscal_year": "{keys: id, name, start_date, end_date}",
  "bilan": "{keys: actif, passif, cr_reference}",
  "compte_resultat": "{keys: charges, produits, sig_months, sig_annual, effective_is_rate_pct}",
  "flux_tresorerie": "{keys: cr, fx, fx_details, monthly_profile}"
}
```

---

### `GET /api/reports/event-duties-simulator/`

**Calculateur des Droits d'enregistrement (646 : Bail, Capital, Cessions) & Taxes d'Assurance (625) — GET**

Simule via paramètres d'URL (`event_type`, `base_amount`, `pages_count`) les droits d'enregistrement sur actes juridiques (Bail commercial à durée limitée `2,5%` + timbres de dimension, Augmentation de capital dégressive `0,3%/0,1%`, Cession de parts sociales `1%` ou fonds de commerce `10%`) ainsi que les **taxes sur conventions d'assurance** (Incendie `25%`, Auto/Flotte `14,5%`, Transport maritime/aérien `7%`, Santé groupe `8%/0%`), non récupérables en TVA et imputées directement en compte `625`.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_event_duties_simulator_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/event-duties-simulator/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "event_type": "BAIL_DUREE_LIMITEE",
  "base_amount": "6000000",
  "rate_pct": "2.50",
  "calculated_duty_or_tax": "150000",
  "stamp_duty": "2000",
  "total_tax_or_duty": "152000",
  "total_cost_ttc_if_insurance": "152000",
  "syscohada_account_code": "646",
  "is_vat_recoverable": false,
  "legal_reference": "Art. 666 & 713 CGI"
}
```

---

### `POST /api/reports/event-duties-simulator/`

**Simuler les Droits d'enregistrement (646) ou Taxes d'Assurance (625) et obtenir l'écriture SYSCOHADA (POST JSON)**

Calcule à partir d'un corps JSON (`event_type`, `base_amount`, `pages_count`) le montant des droits d'enregistrement (`646`) ou de la taxe d'assurance (`625` non récupérable en TVA), les pénalités de retard éventuelles et l'écriture comptable équilibrée correspondante.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_event_duties_simulator_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/event-duties-simulator/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "event_type": "BAIL_DUREE_LIMITEE",
  "base_amount": "6000000",
  "rate_pct": "2.50",
  "calculated_duty_or_tax": "150000",
  "stamp_duty": "2000",
  "total_tax_or_duty": "152000",
  "total_cost_ttc_if_insurance": "152000",
  "syscohada_account_code": "646",
  "is_vat_recoverable": false,
  "legal_reference": "Art. 666 & 713 CGI"
}
```

---

### `GET /api/reports/fiscal-calendar/`

**Calendrier Fiscal annuel personnalisé selon le pays et le régime de la société (TEE, RME, RSI, RNI)**

Génère l'échéancier fiscal complet de l'entreprise selon son régime d'imposition :
- Échéances mensuelles (15 du mois : TVA, AIRSI, Retenues BNC/Loyers D-111/RL, ITS/CNPS).
- Échéances trimestrielles pour les régimes **TEE** et **RME** (`10 avril`, `10 juillet`, `10 octobre`, `10 janvier`).
- Échéances annuelles des 3 tiers d'**IS / IMF** (`20 avril`, `20 juin`, `20 septembre`), Patente et dépôt de la Liasse Fiscale.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_fiscal_calendar_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/fiscal-calendar/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company_id": "80a1729b-3d14-4b68-ad8e-98c1ff1689b4",
  "company_name": "Di-Tech SARL",
  "tax_regime": "RNI",
  "rni_sub_category": "SERVICES",
  "monthly_deadline_day": 20,
  "monthly_obligations": "[Array(4)]",
  "quarterly_obligations_2026": "[Array(0)]",
  "annual_deadlines": "[Array(9)]",
  "sanctions_reference": "[Array(4)]"
}
```

---

### `GET /api/reports/fiscal-parameters/`

**Référentiel Multi-Pays OHADA des paramètres fiscaux datés et profils nationaux (CI, BF, SN, BJ)**

Retourne l'ensemble des **46 règles fiscales datées (`FiscalRuleParameter`)** ainsi que le catalogue des profils fiscaux nationaux (`CI` Côte d'Ivoire LF 2026 par défaut, `BF` Burkina Faso, `SN` Sénégal, `BJ` Bénin) couvrant la TVA, les droits de timbre, les retenues à la source, la fiscalité des loyers, les barèmes de paie et les taux d'IS/IMF.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_fiscal_parameters_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/fiscal-parameters/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "count": 46,
  "country_profiles": "{keys: CI, BF, SN, BJ}",
  "active_country_profile": "{keys: country_code, country_name, tax_administration, tax_id_label, e_invoice_label, social_org_label, salary_tax_label, employer_tax_label, vat_standard_rate, vat_reduced_rate}",
  "parameters": "[Array(46)]"
}
```

---

### `GET /api/reports/general-ledger/`

**Grand Livre général et auxiliaire par compte (SYSCOHADA Révisé)**

Extrait l'intégralité des mouvements chronologiques d'un compte spécifique (`account_code`, ex: `4111`, `5211`) ou de tous les comptes mouvementés de l'exercice, avec calcul du **solde progressif ligne par ligne**, référence de pièce, journal, tiers auxiliaire et code de lettrage.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_general_ledger_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `account_code` | `query` | string | Non | Code compte SYSCOHADA (ex: 4111) |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/general-ledger/?fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `array[36]`

```json
{
  "account": {
    "code": "1011",
    "name": "Capital social",
    "category": "PASSIF",
    "class_code": 1
  },
  "fiscal_year": {
    "id": "df0c709a-7387-4d3c-81a3-8f7437c6fdb6",
    "name": "Exercice 2025"
  },
  "opening_balance": "-25000000.00",
  "closing_balance": "-25000000.00",
  "total_debit": "0.00",
  "total_credit": "25000000.00",
  "entries_count": 0,
  "entries": []
}
```

---

### `GET /api/reports/income-statement/`

**Compte de Résultat par nature et cascade des 9 SIG (SYSCOHADA Révisé)**

Calcule le **Compte de Résultat par Nature** et la cascade officielle des **9 Soldes Intermédiaires de Gestion (SIG)** :
1. Chiffre d'Affaires Global (`701` à `707`), 2. Marge Commerciale (`MC`), 3. Production de l'exercice, 4. Valeur Ajoutée (`VA`), 5. Excédent Brut d'Exploitation (`EBE`), 6. Résultat d'Exploitation (`REX`), 7. Résultat Financier (`RF`), 8. Résultat des Activités Ordinaires (`RAO`), 9. Résultat HAO (`RHAO`) et **Résultat Net (`RN`)**.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_income_statement_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/income-statement/?fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, tax_identifier}",
  "fiscal_year": "{keys: id, name}",
  "sig": "{keys: chiffre_affaires, marge_commerciale, valeur_ajoutee, excedent_brut_exploitation, resultat_exploitation, resultat_financier, resultat_activites_ordinaires, resultat_hao, resultat_net}",
  "generated_at": "2026-11-27T22:02:05.686782+00:00"
}
```

---

### `GET /api/reports/payroll-simulator/`

**Simulateur de Paie Multi-Pays OHADA (GET : ITS/CNPS/CMU/FDFP en CI ou IUTS/CNSS/TPA au BF)**

Calcule un bulletin de paie complet à partir des paramètres d'URL (`gross_salary`, `family_parts`, `is_expatriate`, `work_accident_rate`, `include_cmu`, `country_code`) :
- **Côte d'Ivoire (`CI`) :** Barème progressif **ITS 2026** par tranches avec réduction familiale **RICF**, cotisation **CNPS Retraite** (`6,3%` salarié / `7,7%` employeur plafonné à `3 375 000 FCFA`), Prestations familiales (`5,75%`), Accident du travail (`2%–5%`), **CMU** (`500 + 500 FCFA`), **CE** et **FDFP** (`1,2%`).
- **Burkina Faso (`BF`) :** Barème **IUTS**, cotisations **CNSS** (`5,5%` salarié / `16%` employeur) et **TPA** (`3%`).
- Génère le modèle d'écriture comptable de paie équilibrée (`661` / `664` / `641` ↔ `422` / `431` / `4472`).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_payroll_simulator_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/payroll-simulator/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "gross_salary_661": "500000",
  "family_parts": "1.0",
  "is_expatriate": false,
  "its": "{keys: its_gross, family_reduction, its_net_4472, brackets}",
  "cnps_employee": "{keys: retirement_base, retirement_6_3_pct_431, cmu_employee_share}",
  "net_salary_payable_422": "387500",
  "employer_fiscal_taxes_447": "{keys: contribution_nationale_6413, taxe_apprentissage_6414, formation_pro_continue_6415, total_employer_fiscal_447}",
  "cnps_employer_664": "{keys: retirement_7_7_pct, prestations_familiales_5_pct, assurance_maternite_0_75_pct, accident_travail, cmu_employer_share, total_cnps_employer_664}",
  "total_cnps_to_remit_431": "75812",
  "total_employer_cost": "558312"
}
```

---

### `POST /api/reports/payroll-simulator/`

**Simuler un bulletin de paie et générer le schéma d'écriture comptable (POST JSON)**

Calcule à partir d'un corps JSON (`gross_salary`, `family_parts`, `is_expatriate`, `work_accident_rate`, `is_labeled_startup`, `include_cmu`, `country_code`) le détail des retenues salariales, des charges patronales, du coût total employeur et des lignes d'écritures SYSCOHADA.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_payroll_simulator_create`

#### Corps de requête (`application/json, application/x-www-form-urlencoded, multipart/form-data`)

Type : `object`


#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/payroll-simulator/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "gross_salary_661": "500000",
  "family_parts": "1.0",
  "is_expatriate": false,
  "its": "{keys: its_gross, family_reduction, its_net_4472, brackets}",
  "cnps_employee": "{keys: retirement_base, retirement_6_3_pct_431, cmu_employee_share}",
  "net_salary_payable_422": "387500",
  "employer_fiscal_taxes_447": "{keys: contribution_nationale_6413, taxe_apprentissage_6414, formation_pro_continue_6415, total_employer_fiscal_447}",
  "cnps_employer_664": "{keys: retirement_7_7_pct, prestations_familiales_5_pct, assurance_maternite_0_75_pct, accident_travail, cmu_employer_share, total_cnps_employer_664}",
  "total_cnps_to_remit_431": "75812",
  "total_employer_cost": "558312"
}
```

---

### `GET /api/reports/tax-package/excel/`

**Télécharger la Liasse Fiscale officielle multi-onglets au format Excel (.xlsx)**

Génère via `openpyxl` le classeur Excel multi-feuilles de la **Liasse Fiscale SYSCOHADA Révisé** (`Page de Garde`, `Bilan SYSCOHADA`, `Compte de Résultat (SIG)`, `Tableau Flux Trésorerie (TFT)`, `Balance Générale 6 Col`) prêt pour la télédéclaration fiscale.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_tax_package_excel_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `company_id` | `query` | string | Non | ID de la société |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `string (binary)`


#### Résultat du test en direct

- **URL testée :** `/api/reports/tax-package/excel/?company_id=29e2d2b0-1ddc-4902-8254-cf169f560c77&fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `string`

```json
"<binary 9423 bytes>"
```

---

### `GET /api/reports/tax-package/pdf/`

**Télécharger la Liasse Fiscale officielle certifiée au format PDF**

Génère à la volée via `ReportLab` le dossier complet de la **Liasse Fiscale SYSCOHADA Révisé au format PDF** (Page de garde avec mentions NCC/IFU et régime fiscal, Bilan Actif/Passif, Compte de Résultat SIG, Tableau des Flux de Trésorerie et Balance Générale à 6 colonnes).

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_tax_package_pdf_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `company_id` | `query` | string | Non | ID de la société |
| `download` | `query` | string | Non | Forcer le téléchargement en pièce jointe (1 ou true) |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `string (binary)`


#### Résultat du test en direct

- **URL testée :** `/api/reports/tax-package/pdf/?company_id=29e2d2b0-1ddc-4902-8254-cf169f560c77&fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `string`

```json
"<binary 4325 bytes>"
```

---

### `GET /api/reports/trial-balance/`

**Balance générale des comptes à 6 colonnes (SYSCOHADA Révisé)**

Génère la **Balance Générale à 6 colonnes** certifiée conforme au Système Comptable OHADA Révisé :
- Colonnes 1 & 2 : Soldes Débiteurs et Créditeurs d'Ouverture (Journal `AN`).
- Colonnes 3 & 4 : Mouvements Débits et Crédits de l'exercice (`ACH`, `VTE`, `BQ`, `CA`, `OD`).
- Colonnes 5 & 6 : Soldes Finaux Débiteurs et Créditeurs de Clôture.
- Vérifie automatiquement l'égalité arithmétique $\sum \text{Débits} = \sum \text{Crédits}$ sur les 3 couples de colonnes.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_trial_balance_retrieve`

#### Paramètres

| Nom | Emplacement | Type | Requis | Description |
| --- | --- | --- | :---: | --- |
| `company_id` | `query` | string | Non | ID de la société |
| `fiscal_year` | `query` | string | Non | ID de l'exercice comptable |
| `prefix` | `query` | string | Non | Préfixe de compte (ex: 41) |

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/trial-balance/?company_id=29e2d2b0-1ddc-4902-8254-cf169f560c77&fiscal_year=84221eb4-8263-4064-9bf1-ef24341927dc`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, tax_identifier}",
  "fiscal_year": "{keys: id, name, start_date, end_date}",
  "accounts": "[Array(0)]",
  "totals": "{keys: total_debit_opening, total_credit_opening, total_debit_movement, total_credit_movement, total_debit_closing, total_credit_closing}",
  "is_balanced": true,
  "accounts_count": 0,
  "generated_at": "2026-11-27T22:02:07.802176+00:00"
}
```

---

### `GET /api/reports/withholding-declarations/`

**Attestations Individuelles de Retenue à la Source, Déclaration Loyers DGI D-111/RL & État Annuel 2%**

Produit les états déclaratifs des retenues à la source opérées par la société au cours de l'exercice :
- **Retenues Prestataires (`4478`) :** AIRSI (`7,5%` / `2%` / `5%`), BNC (`7,5%`) et BFE/TSR non-résidents (`20%`).
- **Déclaration Mensuelle des Loyers (`DGI D-111/RL`, compte `447`) :** Retenue d'acompte d'impôt foncier (`12%` bailleur personne physique / `15%` personne morale, ou `0%` sur présentation d'un quitus fiscal foncier valide).
- **Attestations individuelles** prêtes à remettre aux fournisseurs et bailleurs.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `reports_withholding_declarations_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/reports/withholding-declarations/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "company": "{keys: id, name, ncc}",
  "fiscal_year": "Exercice 2025",
  "totals": "{keys: total_supplier_wht_4478, total_rent_wht_d111_447, certificates_count}",
  "individual_certificates": "[Array(0)]",
  "rent_declarations_d111_rl": "[Array(0)]",
  "annual_2pct_tee_rme_state_due_april_30": "[Array(0)]"
}
```

---
