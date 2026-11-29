# 10. Piste d’Audit AUDCIF & Diagnostic Système (`audit`)

> Piste d'Audit Légale (AUDCIF), contrôle d'intégrité comptable vectorisé, journal d'audit horodaté et diagnostic du Plan de Reprise d'Activité (DRP).

**Nombre d'endpoints :** 3

## Sommaire des endpoints

| Méthode | Endpoint | Résumé | Test Live |
| --- | --- | --- | :---: |
| `GET` | `/api/audit/integrity-check/` | Audit d'intégrité comptable (Piste d'Audit Légale AUDCIF) | `200 OK` |
| `GET` | `/api/audit/logs/` | Journal d'audit horodaté des pièces comptables et verrouillages | `200 OK` |
| `GET` | `/api/audit/system-status/` | Diagnostic système, Base PostgreSQL & Plan de Reprise d'Activité (DRP) | `200 OK` |

---

## Spécifications détaillées

### `GET /api/audit/integrity-check/`

**Audit d'intégrité comptable (Piste d'Audit Légale AUDCIF)**

Exécute en une seule requête SQL vectorisée le contrôle de conformité à l'**Article 17 de l'AUDCIF** sur le Grand Livre.

**Tâche exécutée :**
- Vérifie l'équilibre strict $\sum \text{Débits} = \sum \text{Crédits} > 0$ sur l'ensemble des pièces comptables verrouillées (`is_locked=True`).
- Certifie l'immutabilité des écritures validées et détecte toute anomalie ou écriture déséquilibrée.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `audit_integrity_check_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/audit/integrity-check/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "status": "CONFORME_AUDCIF",
  "integrity_passed": true,
  "total_entries_audited": 226,
  "locked_entries_count": 226,
  "unbalanced_locked_count": 0,
  "unbalanced_entries": "[Array(0)]",
  "rules_verified": "[Array(4)]",
  "timestamp": "2026-11-27T22:01:41.992757"
}
```

---

### `GET /api/audit/logs/`

**Journal d'audit horodaté des pièces comptables et verrouillages**

Retourne l'historique chronologique des dernières écritures comptables créées, modifiées ou scellées pour une société donnée (`company_id`), avec leur statut d'équilibre, leur statut de verrouillage (`is_locked`) et le nombre de lignes d'imputation.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `audit_logs_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/audit/logs/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "count": 30,
  "logs": "[Array(30)]"
}
```

---

### `GET /api/audit/system-status/`

**Diagnostic système, Base PostgreSQL & Plan de Reprise d'Activité (DRP)**

Fournit un rapport d'état technique complet de l'infrastructure FINANÇA.

**Tâche exécutée :**
- Teste la connectivité et la version du moteur PostgreSQL 16.
- Inspecte le répertoire des sauvegardes binaires (`pg_dump -Fc`) et vérifie leur empreinte SHA-256 (`RTO < 15 min`, `RPO < 24h`).
- Retourne les indicateurs d'isolation Multi-Tenants et l'état des verrous de sécurité RBAC.

- **Authentification :** Publique (`SKIP_AUTH: true`)
- **Operation ID :** `audit_system_status_retrieve`

#### Réponses possibles

- **`200`** (`application/json`)

Type : `object`


#### Résultat du test en direct

- **URL testée :** `/api/audit/system-status/`
- **Statut HTTP :** `200`
- **Forme réelle :** `object`

```json
{
  "environment": "Production / On-Premise",
  "database": "{keys: engine, status, version_raw}",
  "multi_tenancy": "{keys: isolation_mode, active_companies, fiscal_years_count}",
  "disaster_recovery": "{keys: drp_target_rto, drp_target_rpo, backup_engine, latest_backup}",
  "security": "{keys: rbac_roles, immutability_enforced, anti_tamper_validation}",
  "timestamp": "2026-11-27T22:01:43.222197"
}
```

---
