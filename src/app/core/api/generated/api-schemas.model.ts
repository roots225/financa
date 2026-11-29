/* eslint-disable */
/**
 * Modèles TypeScript stricts générés depuis la spécification OpenAPI 3.0.3 de FINANÇA ERP.
 * Zéro `any` — tous les types reflètent exactement le contrat Django REST Framework.
 */

export interface AccountClass {
  readonly code: number;
  readonly name: string;
  readonly category?: CategoryEnum;
  readonly description?: string | null;
  readonly accounts_count: number;
}

/** * `BANK` - Compte Bancaire Commercial */
export type AccountTypeEnum = "BANK" | "CASH" | "MOBILE_MONEY";

export interface AuthErrorResponse {
  readonly error: string;
  readonly message?: string;
}

export interface BankAccount {
  readonly id: string;
  readonly company: string;
  readonly name: string;
  readonly account_type?: AccountTypeEnum;
  readonly account_type_label: string;
  readonly provider: string;
  readonly account_number: string;
  readonly syscohada_account: number;
  readonly syscohada_account_code: string;
  readonly syscohada_account_name: string;
  readonly journal: string;
  readonly journal_code: string;
  readonly currency?: string;
  readonly initial_balance?: string;
  readonly current_balance?: string;
  readonly is_active?: boolean;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface BankAccountRequest {
  readonly company: string;
  readonly name: string;
  readonly account_type?: AccountTypeEnum;
  readonly provider: string;
  readonly account_number: string;
  readonly syscohada_account: number;
  readonly journal: string;
  readonly currency?: string;
  readonly initial_balance?: string;
  readonly current_balance?: string;
  readonly is_active?: boolean;
}

export interface BankReconciliation {
  readonly id: string;
  readonly company: string;
  readonly bank_account: string;
  readonly bank_account_name: string;
  readonly statement?: string | null;
  readonly reconciliation_date: string;
  readonly bank_statement_balance: string;
  readonly ledger_balance: string;
  readonly uncredited_deposits?: string;
  readonly unpresented_checks?: string;
  readonly adjusted_bank_balance: string;
  readonly discrepancy: string;
  readonly is_balanced: boolean;
  readonly status?: BankReconciliationStatusEnum;
  readonly status_label: string;
  readonly validated_at: string | null;
  readonly notes?: string | null;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface BankReconciliationRequest {
  readonly company: string;
  readonly bank_account: string;
  readonly statement?: string | null;
  readonly reconciliation_date: string;
  readonly bank_statement_balance: string;
  readonly ledger_balance: string;
  readonly uncredited_deposits?: string;
  readonly unpresented_checks?: string;
  readonly status?: BankReconciliationStatusEnum;
  readonly notes?: string | null;
}

/** * `DRAFT` - Brouillon (En cours d ajustement) */
export type BankReconciliationStatusEnum = "DRAFT" | "VALIDATED" | "LOCKED";

export interface BankStatement {
  readonly id: string;
  readonly company: string;
  readonly bank_account: string;
  readonly bank_account_name: string;
  readonly bank_account_number: string;
  readonly statement_reference: string;
  readonly source_format?: SourceFormatEnum;
  readonly format_label: string;
  readonly file?: string | null;
  readonly file_sha256: string;
  readonly start_date: string;
  readonly end_date: string;
  readonly opening_balance?: string;
  readonly closing_balance?: string;
  readonly total_debits: string;
  readonly total_credits: string;
  readonly total_lines: number;
  readonly reconciled_lines_count: number;
  readonly status: Status394Enum;
  readonly status_label: string;
  readonly created_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface BankStatementDetail {
  readonly id: string;
  readonly company: string;
  readonly bank_account: string;
  readonly bank_account_name: string;
  readonly bank_account_number: string;
  readonly statement_reference: string;
  readonly source_format?: SourceFormatEnum;
  readonly format_label: string;
  readonly file?: string | null;
  readonly file_sha256: string;
  readonly start_date: string;
  readonly end_date: string;
  readonly opening_balance?: string;
  readonly closing_balance?: string;
  readonly total_debits: string;
  readonly total_credits: string;
  readonly total_lines: number;
  readonly reconciled_lines_count: number;
  readonly status: Status394Enum;
  readonly status_label: string;
  readonly created_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
  readonly lines: readonly (BankStatementLine)[];
}

export interface BankStatementLine {
  readonly id: number;
  readonly statement: string;
  readonly operation_date: string;
  readonly value_date?: string | null;
  readonly label: string;
  readonly reference?: string | null;
  readonly debit?: string;
  readonly credit?: string;
  readonly balance?: string | null;
  readonly is_reconciled: boolean;
  readonly reconciled_journal_line: number | null;
  readonly reconciled_entry_number: string;
  readonly reconciliation_method?: string | null;
  readonly reconciled_at: string | null;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface BankStatementRequest {
  readonly company: string;
  readonly bank_account: string;
  readonly statement_reference: string;
  readonly source_format?: SourceFormatEnum;
  readonly file?: Blob | File | null;
  readonly start_date: string;
  readonly end_date: string;
  readonly opening_balance?: string;
  readonly closing_balance?: string;
}

export interface BankStatementUploadRequest {
  readonly bank_account_id: string;
  readonly file: Blob | File;
  readonly auto_reconcile?: boolean;
  readonly auto_generate_fees?: boolean;
}

/** * `MENSUEL` - Mensuel */
export type BillingCycleEnum = "MENSUEL" | "TRIMESTRIEL" | "ANNUEL";

export interface Branch {
  readonly id: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly name: string;
  readonly code?: string;
  readonly city?: string | null;
  readonly is_headquarters?: boolean;
  readonly is_active?: boolean;
  readonly created_by?: number | null;
  readonly updated_by?: number | null;
  readonly company: string;
}

export interface BranchRequest {
  readonly name: string;
  readonly code?: string;
  readonly city?: string | null;
  readonly is_headquarters?: boolean;
  readonly is_active?: boolean;
  readonly created_by?: number | null;
  readonly updated_by?: number | null;
  readonly company: string;
}

/** * `STANDARD` - Commerce & Services Généraux */
export type BusinessSectorEnum = "STANDARD" | "BTP" | "TOURISME_HOTELLERIE" | "TELECOM_TIC" | "BANQUE_ASSURANCE" | "HYDROCARBURES_ENERGIE" | "AGRICULTURE" | "CAFE_CACAO" | "TRANSPORT" | "MINES_FORETS" | "SANTE" | "ENSEIGNEMENT" | "PROFESSION_LIBERALE";

/** * `ACTIF` - Actif */
export type CategoryEnum = "ACTIF" | "PASSIF" | "CHARGE" | "PRODUIT" | "TRESORERIE" | "HORS_BILAN";

export interface Company {
  readonly id: string;
  readonly organization?: string | null;
  readonly organization_name: string;
  readonly organization_type: string;
  readonly name: string;
  readonly tax_number?: string | null;
  readonly country?: string | null;
  readonly country_code: string;
  readonly country_name: string;
  readonly currency?: string | null;
  readonly currency_code: string;
  readonly currency_symbol: string;
  readonly tax_regime?: CompanyTaxRegimeEnum;
  readonly tax_regime_label: string;
  readonly business_sector?: BusinessSectorEnum;
  readonly business_sector_label: string;
  readonly rni_sub_category?: RniSubCategoryEnum;
  readonly is_cga_member?: boolean;
  readonly is_labeled_startup?: boolean;
  readonly is_brvm_listed?: boolean;
  readonly is_first_fiscal_year?: boolean;
  readonly is_vat_subject: boolean;
  readonly is_active?: boolean;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface CompanyRequest {
  readonly organization?: string | null;
  readonly name: string;
  readonly tax_number?: string | null;
  readonly country?: string | null;
  readonly currency?: string | null;
  readonly tax_regime?: CompanyTaxRegimeEnum;
  readonly business_sector?: BusinessSectorEnum;
  readonly rni_sub_category?: RniSubCategoryEnum;
  readonly is_cga_member?: boolean;
  readonly is_labeled_startup?: boolean;
  readonly is_brvm_listed?: boolean;
  readonly is_first_fiscal_year?: boolean;
  readonly is_active?: boolean;
}

/** * `TCE` - Taxe Communale de l'Entreprenant (<= 5M FCFA) */
export type CompanyTaxRegimeEnum = "TCE" | "TEE" | "RME" | "RSI" | "RNI";

export interface Country {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly currency: string;
  readonly currency_symbol: string;
  readonly currency_name: string;
  readonly region?: string;
  readonly vat_standard_rate?: string;
  readonly tax_id_label?: string;
  readonly phone_prefix?: string | null;
  readonly is_active?: boolean;
}

export interface Currency {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly symbol?: string;
  readonly decimal_places?: number;
  readonly is_active?: boolean;
}

export interface CurrentUserMeResponse {
  readonly authenticated?: boolean;
  readonly auth_method?: string;
  readonly user: UserRbacContext;
}

export interface CustomerInvoice {
  readonly id: string;
  readonly company: string;
  readonly document_type?: DocumentTypeEnum;
  readonly document_type_label: string;
  readonly invoice_number: string;
  readonly client: string;
  readonly client_name: string;
  readonly client_code: string;
  readonly client_tax_identifier: string;
  readonly issue_date?: string;
  readonly due_date?: string | null;
  readonly status?: CustomerInvoiceStatusEnum;
  readonly status_label: string;
  readonly taxable_amount_ht: string;
  readonly vat_amount: string;
  readonly sectoral_tax_rate?: string;
  readonly sectoral_tax_amount?: string;
  readonly withholding_rate?: string;
  readonly withholding_amount?: string;
  readonly fne_number?: string | null;
  readonly total_amount_ttc: string;
  readonly paid_amount?: string;
  readonly remaining_amount: string;
  readonly posted_entry: string | null;
  readonly posted_entry_number: string;
  readonly pdf_url: string | null;
  readonly qr_code_data: string | null;
  readonly origin_invoice?: string | null;
  readonly origin_invoice_number: string;
  readonly mirror_invoice: string | null;
  readonly notes?: string | null;
  readonly payment_terms_notes?: string | null;
  readonly lines: readonly (CustomerInvoiceLine)[];
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
  readonly created_by_name: string;
  readonly updated_by_name: string;
}

export interface CustomerInvoiceLine {
  readonly id: number;
  readonly invoice: string;
  readonly product?: string | null;
  readonly product_name: string;
  readonly product_sku: string;
  readonly description: string;
  readonly quantity?: string;
  readonly unit_price_ht: string;
  readonly discount_rate?: string;
  readonly tax_rate?: string;
  readonly amount_ht: string;
  readonly amount_tva: string;
  readonly amount_ttc: string;
  readonly syscohada_account?: number | null;
}

export interface CustomerInvoiceLineRequest {
  readonly invoice: string;
  readonly product?: string | null;
  readonly description: string;
  readonly quantity?: string;
  readonly unit_price_ht: string;
  readonly discount_rate?: string;
  readonly tax_rate?: string;
  readonly syscohada_account?: number | null;
}

export interface CustomerInvoiceRequest {
  readonly company: string;
  readonly document_type?: DocumentTypeEnum;
  readonly client: string;
  readonly issue_date?: string;
  readonly due_date?: string | null;
  readonly status?: CustomerInvoiceStatusEnum;
  readonly sectoral_tax_rate?: string;
  readonly sectoral_tax_amount?: string;
  readonly withholding_rate?: string;
  readonly withholding_amount?: string;
  readonly fne_number?: string | null;
  readonly paid_amount?: string;
  readonly origin_invoice?: string | null;
  readonly notes?: string | null;
  readonly payment_terms_notes?: string | null;
}

/** * `DRAFT` - Brouillon */
export type CustomerInvoiceStatusEnum = "DRAFT" | "VALIDATED" | "PARTIALLY_PAID" | "PAID" | "CANCELLED";

export interface DemoJwtAccountsResponse {
  readonly default_password?: string;
  readonly count: number;
  readonly accounts: readonly (UserRbacContext)[];
}

/** * `QUOTE` - Devis Commercial */
export type DocumentTypeEnum = "QUOTE" | "PROFORMA" | "ORDER" | "INVOICE" | "CREDIT_NOTE";

export interface ExternalMandate {
  readonly id: string;
  readonly company: string;
  readonly company_name: string;
  readonly partner_organization: string;
  readonly partner_organization_name: string;
  readonly partner_organization_type: string;
  readonly mandate_type?: MandateTypeEnum;
  readonly mandate_type_label: string;
  readonly can_post_entries?: boolean;
  readonly can_close_fiscal_year?: boolean;
  readonly start_date: string;
  readonly end_date?: string | null;
  readonly is_active?: boolean;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface ExternalMandateRequest {
  readonly company: string;
  readonly partner_organization: string;
  readonly mandate_type?: MandateTypeEnum;
  readonly can_post_entries?: boolean;
  readonly can_close_fiscal_year?: boolean;
  readonly start_date: string;
  readonly end_date?: string | null;
  readonly is_active?: boolean;
}

export interface FiscalYear {
  readonly id: string;
  readonly company: string;
  readonly name: string;
  readonly start_date: string;
  readonly end_date: string;
  readonly status: number;
  readonly status_code: string;
  readonly status_label: string;
  readonly is_closed?: boolean;
  readonly closed_at?: string | null;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface FiscalYearRequest {
  readonly company: string;
  readonly name: string;
  readonly start_date: string;
  readonly end_date: string;
  readonly status: number;
  readonly is_closed?: boolean;
  readonly closed_at?: string | null;
}

export interface FiscalYearStatus {
  readonly id: number;
  readonly code: string;
  readonly label: string;
  readonly description?: string | null;
  readonly order?: number;
  readonly is_closed?: boolean;
}

export interface InvoiceConfirmRequest {
  readonly third_party_id?: string | null;
  readonly account_id?: number | null;
  readonly detected_supplier_name?: string;
  readonly detected_tax_identifier?: string;
  readonly detected_invoice_number?: string;
  readonly detected_invoice_date?: string | null;
  readonly total_amount_ttc?: string;
  readonly vat_rate?: string;
  readonly taxable_amount_ht?: string;
  readonly vat_amount?: string;
  readonly fne_number?: string;
  readonly payment_mode?: string;
  readonly is_gasoil_lubricant?: boolean;
  readonly withholding_rate?: string;
}

export interface InvoiceDocument {
  readonly id: string;
  readonly company: string;
  readonly file: string;
  readonly file_hash: string;
  readonly original_filename: string;
  readonly file_type?: string;
  readonly raw_text?: string | null;
  readonly detected_supplier_name?: string | null;
  readonly detected_tax_identifier?: string | null;
  readonly detected_invoice_number?: string | null;
  readonly detected_invoice_date?: string | null;
  readonly total_amount_ttc?: string | null;
  readonly vat_rate?: string;
  readonly vat_amount?: string | null;
  readonly taxable_amount_ht?: string | null;
  readonly fne_number?: string | null;
  readonly payment_mode?: string;
  readonly is_gasoil_lubricant?: boolean;
  readonly withholding_rate?: string;
  readonly withholding_amount?: string;
  readonly non_deductible_vat_amount?: string;
  readonly is_fiscally_deductible?: boolean;
  readonly matched_third_party?: string | null;
  readonly matched_third_party_name: string;
  readonly matched_third_party_code: string;
  readonly suggested_account?: number | null;
  readonly suggested_account_code: string;
  readonly suggested_account_name: string;
  readonly confidence_score?: number;
  readonly status: string;
  readonly status_id?: number;
  readonly status_code: string;
  readonly status_label: string;
  readonly status_detail: InvoiceStatus;
  readonly posted_entry: string | null;
  readonly posted_entry_number: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface InvoiceDocumentRequest {
  readonly company: string;
  readonly file: Blob | File;
  readonly original_filename: string;
  readonly file_type?: string;
  readonly raw_text?: string | null;
  readonly detected_supplier_name?: string | null;
  readonly detected_tax_identifier?: string | null;
  readonly detected_invoice_number?: string | null;
  readonly detected_invoice_date?: string | null;
  readonly total_amount_ttc?: string | null;
  readonly vat_rate?: string;
  readonly vat_amount?: string | null;
  readonly taxable_amount_ht?: string | null;
  readonly fne_number?: string | null;
  readonly payment_mode?: string;
  readonly is_gasoil_lubricant?: boolean;
  readonly withholding_rate?: string;
  readonly withholding_amount?: string;
  readonly non_deductible_vat_amount?: string;
  readonly is_fiscally_deductible?: boolean;
  readonly matched_third_party?: string | null;
  readonly suggested_account?: number | null;
  readonly confidence_score?: number;
  readonly status_id?: number;
}

export interface InvoiceStatus {
  readonly id: number;
  readonly code: string;
  readonly label: string;
  readonly description?: string | null;
  readonly order?: number;
  readonly is_terminal?: boolean;
}

export interface InvoiceStatusRequest {
  readonly code: string;
  readonly label: string;
  readonly description?: string | null;
  readonly order?: number;
  readonly is_terminal?: boolean;
}

export interface InvoiceUploadRequest {
  readonly company_id: string;
  readonly file: Blob | File;
}

export interface Journal {
  readonly id: string;
  readonly company: string;
  readonly code: string;
  readonly name: string;
  readonly journal_type: number;
  readonly journal_type_code: string;
  readonly journal_type_name: string;
  readonly is_financial: boolean;
  readonly is_active?: boolean;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface JournalEntry {
  readonly id: string;
  readonly company: string;
  readonly branch?: string | null;
  readonly fiscal_year: string;
  readonly journal: string;
  readonly journal_code: string;
  readonly journal_name: string;
  readonly entry_number: string;
  readonly entry_date: string;
  readonly memo: string;
  readonly source_document_ref?: string | null;
  readonly is_balanced: boolean;
  readonly is_locked?: boolean;
  readonly lines: readonly (JournalLine)[];
  readonly created_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface JournalEntryRequest {
  readonly company: string;
  readonly branch?: string | null;
  readonly fiscal_year: string;
  readonly journal: string;
  readonly entry_number: string;
  readonly entry_date: string;
  readonly memo: string;
  readonly source_document_ref?: string | null;
  readonly is_locked?: boolean;
}

export interface JournalLine {
  readonly id: number;
  readonly account: number;
  readonly account_code: string;
  readonly account_name: string;
  readonly third_party?: string | null;
  readonly third_party_code: string;
  readonly third_party_name: string;
  readonly lettering?: string | null;
  readonly letter_code: string;
  readonly due_date?: string | null;
  readonly memo: string;
  readonly debit?: string;
  readonly credit?: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface JournalLineRequest {
  readonly account: number;
  readonly third_party?: string | null;
  readonly lettering?: string | null;
  readonly due_date?: string | null;
  readonly memo: string;
  readonly debit?: string;
  readonly credit?: string;
}

export interface JournalRequest {
  readonly company: string;
  readonly code: string;
  readonly name: string;
  readonly journal_type: number;
  readonly is_active?: boolean;
}

export interface JournalType {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly description?: string | null;
  readonly is_financial?: boolean;
  readonly order?: number;
}

export interface JwtDecodedClaims {
  readonly user_id: number;
  readonly username: string;
  readonly email: string;
  readonly full_name: string;
  readonly primary_role: string;
  readonly primary_role_label: string;
  readonly is_read_only_auditor: boolean;
  readonly default_company_id: string | null;
  readonly accessible_company_ids: readonly (string)[];
  readonly token_type?: string;
  readonly jti: string;
  readonly iat: number;
  readonly exp: number;
}

export interface JwtLoginRequestRequest {
  readonly email?: (string | string);
  readonly username?: string;
  readonly password?: string;
  readonly demo_email?: (string | string);
}

export interface JwtRefreshRequestRequest {
  readonly refresh: string;
}

export interface JwtTokenPairResponse {
  readonly access: string;
  readonly refresh: string;
  readonly token_type?: string;
  readonly algorithm?: string;
  readonly user: UserRbacContext;
}

export interface JwtVerifyRequestRequest {
  readonly token: string;
}

export interface JwtVerifyResponse {
  readonly valid?: boolean;
  readonly claims: JwtDecodedClaims;
}

/** * `PERSONNE_MORALE` - Société / Personne Morale */
export type LegalEntityTypeEnum = "PERSONNE_MORALE" | "PERSONNE_PHYSIQUE" | "ORGANISME_PUBLIC";

export interface Lettering {
  readonly id: string;
  readonly company: string;
  readonly third_party: string;
  readonly third_party_name: string;
  readonly letter_code: string;
  readonly matched_amount: string;
  readonly is_partial?: boolean;
  readonly lines_count: number;
  readonly reconciled_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface LetteringRequest {
  readonly company: string;
  readonly third_party: string;
  readonly letter_code: string;
  readonly matched_amount: string;
  readonly is_partial?: boolean;
}

/** * `MANDAT_CGA` - Adhésion & Supervision Centre de Gestion Agréé (CGA) */
export type MandateTypeEnum = "MANDAT_CGA" | "TENUE_REVISION_CABINET" | "COMMISSARIAT_COMPTES";

export interface ManualReconcileRequest {
  readonly statement_line_id: number;
  readonly journal_line_id: number;
}

/** * `SINGLE_COMPANY` - Entreprise Individuelle / PME Autonome */
export type OrgTypeEnum = "SINGLE_COMPANY" | "CORPORATE_GROUP" | "CGA" | "ACCOUNTING_FIRM" | "NGO_INSTITUTION";

export interface Organization {
  readonly id: string;
  readonly name: string;
  readonly org_type?: OrgTypeEnum;
  readonly org_type_label: string;
  readonly registration_number?: string | null;
  readonly tax_number?: string | null;
  readonly billing_email?: (string | string) | null;
  readonly billing_phone?: string | null;
  readonly country?: string;
  readonly companies_count: number;
  readonly mandates_count: number;
  readonly subscription_detail: Subscription;
  readonly is_active?: boolean;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface OrganizationRequest {
  readonly name: string;
  readonly org_type?: OrgTypeEnum;
  readonly registration_number?: string | null;
  readonly tax_number?: string | null;
  readonly billing_email?: (string | string) | null;
  readonly billing_phone?: string | null;
  readonly country?: string;
  readonly is_active?: boolean;
}

export interface PaginatedBankAccountList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (BankAccount)[];
}

export interface PaginatedBankReconciliationList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (BankReconciliation)[];
}

export interface PaginatedBankStatementList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (BankStatement)[];
}

export interface PaginatedBranchList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Branch)[];
}

export interface PaginatedCompanyList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Company)[];
}

export interface PaginatedCountryList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Country)[];
}

export interface PaginatedCurrencyList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Currency)[];
}

export interface PaginatedCustomerInvoiceList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (CustomerInvoice)[];
}

export interface PaginatedExternalMandateList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (ExternalMandate)[];
}

export interface PaginatedFiscalYearList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (FiscalYear)[];
}

export interface PaginatedFiscalYearStatusList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (FiscalYearStatus)[];
}

export interface PaginatedInvoiceDocumentList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (InvoiceDocument)[];
}

export interface PaginatedJournalEntryList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (JournalEntry)[];
}

export interface PaginatedJournalList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Journal)[];
}

export interface PaginatedJournalTypeList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (JournalType)[];
}

export interface PaginatedLetteringList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Lettering)[];
}

export interface PaginatedOrganizationList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Organization)[];
}

export interface PaginatedProductList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Product)[];
}

export interface PaginatedSubscriptionList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (Subscription)[];
}

export interface PaginatedSubscriptionPlanList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (SubscriptionPlan)[];
}

export interface PaginatedSyscohadaAccountList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (SyscohadaAccount)[];
}

export interface PaginatedThirdPartyList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (ThirdParty)[];
}

export interface PaginatedUserMembershipList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (UserMembership)[];
}

export interface PaginatedVatDeclarationList {
  readonly count: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly (VatDeclaration)[];
}

/** * `FOURNISSEUR` - Fournisseur */
export type PartyTypeEnum = "FOURNISSEUR" | "CLIENT";

export interface PatchedBankAccountRequest {
  readonly company?: string;
  readonly name?: string;
  readonly account_type?: AccountTypeEnum;
  readonly provider?: string;
  readonly account_number?: string;
  readonly syscohada_account?: number;
  readonly journal?: string;
  readonly currency?: string;
  readonly initial_balance?: string;
  readonly current_balance?: string;
  readonly is_active?: boolean;
}

export interface PatchedBankReconciliationRequest {
  readonly company?: string;
  readonly bank_account?: string;
  readonly statement?: string | null;
  readonly reconciliation_date?: string;
  readonly bank_statement_balance?: string;
  readonly ledger_balance?: string;
  readonly uncredited_deposits?: string;
  readonly unpresented_checks?: string;
  readonly status?: BankReconciliationStatusEnum;
  readonly notes?: string | null;
}

export interface PatchedBankStatementRequest {
  readonly company?: string;
  readonly bank_account?: string;
  readonly statement_reference?: string;
  readonly source_format?: SourceFormatEnum;
  readonly file?: Blob | File | null;
  readonly start_date?: string;
  readonly end_date?: string;
  readonly opening_balance?: string;
  readonly closing_balance?: string;
}

export interface PatchedBranchRequest {
  readonly name?: string;
  readonly code?: string;
  readonly city?: string | null;
  readonly is_headquarters?: boolean;
  readonly is_active?: boolean;
  readonly created_by?: number | null;
  readonly updated_by?: number | null;
  readonly company?: string;
}

export interface PatchedCompanyRequest {
  readonly organization?: string | null;
  readonly name?: string;
  readonly tax_number?: string | null;
  readonly country?: string | null;
  readonly currency?: string | null;
  readonly tax_regime?: CompanyTaxRegimeEnum;
  readonly business_sector?: BusinessSectorEnum;
  readonly rni_sub_category?: RniSubCategoryEnum;
  readonly is_cga_member?: boolean;
  readonly is_labeled_startup?: boolean;
  readonly is_brvm_listed?: boolean;
  readonly is_first_fiscal_year?: boolean;
  readonly is_active?: boolean;
}

export interface PatchedCustomerInvoiceRequest {
  readonly company?: string;
  readonly document_type?: DocumentTypeEnum;
  readonly client?: string;
  readonly issue_date?: string;
  readonly due_date?: string | null;
  readonly status?: CustomerInvoiceStatusEnum;
  readonly sectoral_tax_rate?: string;
  readonly sectoral_tax_amount?: string;
  readonly withholding_rate?: string;
  readonly withholding_amount?: string;
  readonly fne_number?: string | null;
  readonly paid_amount?: string;
  readonly origin_invoice?: string | null;
  readonly notes?: string | null;
  readonly payment_terms_notes?: string | null;
}

export interface PatchedExternalMandateRequest {
  readonly company?: string;
  readonly partner_organization?: string;
  readonly mandate_type?: MandateTypeEnum;
  readonly can_post_entries?: boolean;
  readonly can_close_fiscal_year?: boolean;
  readonly start_date?: string;
  readonly end_date?: string | null;
  readonly is_active?: boolean;
}

export interface PatchedFiscalYearRequest {
  readonly company?: string;
  readonly name?: string;
  readonly start_date?: string;
  readonly end_date?: string;
  readonly status?: number;
  readonly is_closed?: boolean;
  readonly closed_at?: string | null;
}

export interface PatchedInvoiceDocumentRequest {
  readonly company?: string;
  readonly file?: Blob | File;
  readonly original_filename?: string;
  readonly file_type?: string;
  readonly raw_text?: string | null;
  readonly detected_supplier_name?: string | null;
  readonly detected_tax_identifier?: string | null;
  readonly detected_invoice_number?: string | null;
  readonly detected_invoice_date?: string | null;
  readonly total_amount_ttc?: string | null;
  readonly vat_rate?: string;
  readonly vat_amount?: string | null;
  readonly taxable_amount_ht?: string | null;
  readonly fne_number?: string | null;
  readonly payment_mode?: string;
  readonly is_gasoil_lubricant?: boolean;
  readonly withholding_rate?: string;
  readonly withholding_amount?: string;
  readonly non_deductible_vat_amount?: string;
  readonly is_fiscally_deductible?: boolean;
  readonly matched_third_party?: string | null;
  readonly suggested_account?: number | null;
  readonly confidence_score?: number;
  readonly status_id?: number;
}

export interface PatchedJournalEntryRequest {
  readonly company?: string;
  readonly branch?: string | null;
  readonly fiscal_year?: string;
  readonly journal?: string;
  readonly entry_number?: string;
  readonly entry_date?: string;
  readonly memo?: string;
  readonly source_document_ref?: string | null;
  readonly is_locked?: boolean;
}

export interface PatchedJournalRequest {
  readonly company?: string;
  readonly code?: string;
  readonly name?: string;
  readonly journal_type?: number;
  readonly is_active?: boolean;
}

export interface PatchedOrganizationRequest {
  readonly name?: string;
  readonly org_type?: OrgTypeEnum;
  readonly registration_number?: string | null;
  readonly tax_number?: string | null;
  readonly billing_email?: (string | string) | null;
  readonly billing_phone?: string | null;
  readonly country?: string;
  readonly is_active?: boolean;
}

export interface PatchedProductRequest {
  readonly company?: string;
  readonly sku?: string;
  readonly name?: string;
  readonly description?: string | null;
  readonly product_type?: ProductTypeEnum;
  readonly unit_of_measure?: UnitOfMeasureEnum;
  readonly unit_price_ht?: string;
  readonly default_tax_rate?: string;
  readonly syscohada_account?: number;
  readonly current_stock?: string;
  readonly min_stock_alert?: string;
  readonly is_active?: boolean;
}

export interface PatchedSubscriptionPlanRequest {
  readonly code?: string;
  readonly name?: string;
  readonly target_org_type?: TargetOrgTypeEnum;
  readonly recommended_tax_regimes?: string;
  readonly description?: string | null;
  readonly price_monthly_xof?: string;
  readonly price_quarterly_xof?: string;
  readonly price_annual_xof?: string;
  readonly extra_company_monthly_xof?: string;
  readonly max_companies?: number;
  readonly max_branches_per_company?: number;
  readonly max_users?: number;
  readonly monthly_ocr_quota?: number;
  readonly monthly_invoices_quota?: number;
  readonly features?: unknown;
  readonly display_order?: number;
  readonly is_active?: boolean;
}

export interface PatchedSubscriptionRequest {
  readonly organization?: string;
  readonly plan?: number;
  readonly billing_cycle?: BillingCycleEnum;
  readonly status?: SubscriptionStatusEnum;
  readonly start_date?: string;
  readonly current_period_end?: string;
  readonly grace_period_end?: string | null;
  readonly payment_method?: string;
  readonly auto_renew?: boolean;
  readonly addon_features?: unknown;
  readonly extra_companies_purchased?: number;
  readonly extra_users_purchased?: number;
  readonly extra_ocr_quota_purchased?: number;
  readonly ocr_scans_used_current_month?: number;
  readonly invoices_issued_current_month?: number;
}

export interface PatchedThirdPartyRequest {
  readonly company?: string;
  readonly party_type?: PartyTypeEnum;
  readonly code?: string;
  readonly name?: string;
  readonly tax_identifier?: string | null;
  readonly email?: (string | string) | null;
  readonly phone?: string | null;
  readonly address?: string | null;
  readonly payment_terms_days?: number;
  readonly default_account?: number | null;
  readonly legal_entity_type?: LegalEntityTypeEnum;
  readonly is_resident?: boolean;
  readonly tax_regime?: ThirdPartyTaxRegimeEnum;
  readonly withholding_category?: WithholdingCategoryEnum;
  readonly has_property_tax_clearance?: boolean;
  readonly is_active?: boolean;
}

export interface PatchedUserMembershipRequest {
  readonly organization?: string;
  readonly company?: string | null;
  readonly branch?: string | null;
  readonly full_name?: string;
  readonly email?: string;
  readonly role?: RoleEnum;
  readonly is_active?: boolean;
}

export interface Product {
  readonly id: string;
  readonly company: string;
  readonly sku: string;
  readonly name: string;
  readonly description?: string | null;
  readonly product_type?: ProductTypeEnum;
  readonly unit_of_measure?: UnitOfMeasureEnum;
  readonly unit_price_ht?: string;
  readonly default_tax_rate?: string;
  readonly syscohada_account: number;
  readonly syscohada_account_code: string;
  readonly syscohada_account_name: string;
  readonly current_stock?: string;
  readonly min_stock_alert?: string;
  readonly is_active?: boolean;
  readonly created_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
  readonly created_by_name: string;
  readonly updated_by_name: string;
}

export interface ProductRequest {
  readonly company: string;
  readonly sku: string;
  readonly name: string;
  readonly description?: string | null;
  readonly product_type?: ProductTypeEnum;
  readonly unit_of_measure?: UnitOfMeasureEnum;
  readonly unit_price_ht?: string;
  readonly default_tax_rate?: string;
  readonly syscohada_account: number;
  readonly current_stock?: string;
  readonly min_stock_alert?: string;
  readonly is_active?: boolean;
}

/** * `GOODS` - Marchandise (Bien stockable) */
export type ProductTypeEnum = "GOODS" | "SERVICE";

export interface RbacMembershipItem {
  readonly membership_id: string;
  readonly organization_id: string;
  readonly organization_name: string;
  readonly org_type: string;
  readonly company_id: string | null;
  readonly company_name: string;
  readonly role: string;
  readonly role_label: string;
}

/** * `INDUSTRIEL_MINIER` - Industriel, Pétrolier & Minier (Échéance le 10) */
export type RniSubCategoryEnum = "INDUSTRIEL_MINIER" | "COMMERCE" | "SERVICES";

/** * `DIRIGEANT_PROPRIETAIRE` - Gérant / Dirigeant Propriétaire (Tous droits & Abonnement) */
export type RoleEnum = "DIRIGEANT_PROPRIETAIRE" | "DAF_GROUPE_DIRECTEUR" | "CONSEILLER_CGA_COLLABORATEUR" | "CHEF_COMPTABLE" | "COMPTABLE_SAISIE" | "CAISSIER_FACTURIER" | "COMMISSAIRE_AUX_COMPTES";

/** * `CSV` - Fichier CSV standard */
export type SourceFormatEnum = "CSV" | "EXCEL" | "MT940" | "OFX" | "WAVE" | "ORANGE";

/** * `IMPORTED` - Importé (En attente de rapprochement) */
export type Status394Enum = "IMPORTED" | "PARTIALLY_RECONCILED" | "RECONCILED";

export interface Subscription {
  readonly id: string;
  readonly organization: string;
  readonly organization_name: string;
  readonly plan: number;
  readonly plan_code: string;
  readonly plan_name: string;
  readonly billing_cycle?: BillingCycleEnum;
  readonly billing_cycle_label: string;
  readonly status?: SubscriptionStatusEnum;
  readonly status_label: string;
  readonly is_write_allowed: boolean;
  readonly start_date: string;
  readonly current_period_end: string;
  readonly grace_period_end?: string | null;
  readonly payment_method?: string;
  readonly auto_renew?: boolean;
  readonly addon_features?: unknown;
  readonly extra_companies_purchased?: number;
  readonly extra_users_purchased?: number;
  readonly extra_ocr_quota_purchased?: number;
  readonly effective_max_companies: number;
  readonly effective_max_users: number;
  readonly effective_monthly_ocr_quota: number;
  readonly ocr_scans_used_current_month?: number;
  readonly invoices_issued_current_month?: number;
  readonly effective_features: Readonly<Record<string, unknown>>;
  readonly created_at: string;
  readonly updated_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface SubscriptionPlan {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly target_org_type?: TargetOrgTypeEnum;
  readonly target_org_type_label: string;
  readonly recommended_tax_regimes?: string;
  readonly description?: string | null;
  readonly price_monthly_xof?: string;
  readonly price_quarterly_xof?: string;
  readonly price_annual_xof?: string;
  readonly extra_company_monthly_xof?: string;
  readonly max_companies?: number;
  readonly max_branches_per_company?: number;
  readonly max_users?: number;
  readonly monthly_ocr_quota?: number;
  readonly monthly_invoices_quota?: number;
  readonly features?: unknown;
  readonly display_order?: number;
  readonly is_active?: boolean;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface SubscriptionPlanRequest {
  readonly code: string;
  readonly name: string;
  readonly target_org_type?: TargetOrgTypeEnum;
  readonly recommended_tax_regimes?: string;
  readonly description?: string | null;
  readonly price_monthly_xof?: string;
  readonly price_quarterly_xof?: string;
  readonly price_annual_xof?: string;
  readonly extra_company_monthly_xof?: string;
  readonly max_companies?: number;
  readonly max_branches_per_company?: number;
  readonly max_users?: number;
  readonly monthly_ocr_quota?: number;
  readonly monthly_invoices_quota?: number;
  readonly features?: unknown;
  readonly display_order?: number;
  readonly is_active?: boolean;
}

export interface SubscriptionRequest {
  readonly organization: string;
  readonly plan: number;
  readonly billing_cycle?: BillingCycleEnum;
  readonly status?: SubscriptionStatusEnum;
  readonly start_date: string;
  readonly current_period_end: string;
  readonly grace_period_end?: string | null;
  readonly payment_method?: string;
  readonly auto_renew?: boolean;
  readonly addon_features?: unknown;
  readonly extra_companies_purchased?: number;
  readonly extra_users_purchased?: number;
  readonly extra_ocr_quota_purchased?: number;
  readonly ocr_scans_used_current_month?: number;
  readonly invoices_issued_current_month?: number;
}

/** * `ESSAI` - Période d'essai gratuit (14 jours) */
export type SubscriptionStatusEnum = "ESSAI" | "ACTIF" | "PERIODE_GRACE" | "LECTURE_SEULE" | "SUSPENDU";

export interface SyscohadaAccount {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly account_class: number;
  readonly class_name: string;
  readonly parent?: number | null;
  readonly level: number;
  readonly category: CategoryEnum;
  readonly is_reconcilable?: boolean;
  readonly keywords?: string | null;
  readonly is_active?: boolean;
}

/** * `SINGLE_COMPANY` - Entreprise Individuelle / PME Autonome */
export type TargetOrgTypeEnum = "SINGLE_COMPANY" | "CORPORATE_GROUP" | "CGA" | "ACCOUNTING_FIRM" | "NGO_INSTITUTION";

export interface ThirdParty {
  readonly id: string;
  readonly company: string;
  readonly party_type: PartyTypeEnum;
  readonly party_type_label: string;
  readonly code: string;
  readonly name: string;
  readonly tax_identifier?: string | null;
  readonly email?: (string | string) | null;
  readonly phone?: string | null;
  readonly address?: string | null;
  readonly payment_terms_days?: number;
  readonly default_account?: number | null;
  readonly default_account_code: string;
  readonly default_account_name: string;
  readonly legal_entity_type?: LegalEntityTypeEnum;
  readonly legal_entity_type_label: string;
  readonly is_resident?: boolean;
  readonly tax_regime?: ThirdPartyTaxRegimeEnum;
  readonly tax_regime_label: string;
  readonly withholding_category?: WithholdingCategoryEnum;
  readonly withholding_category_label: string;
  readonly has_property_tax_clearance?: boolean;
  readonly applicable_withholding_rate: string;
  readonly is_active?: boolean;
  readonly created_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
  readonly created_by_name: string;
  readonly updated_by_name: string;
}

export interface ThirdPartyRequest {
  readonly company: string;
  readonly party_type: PartyTypeEnum;
  readonly code: string;
  readonly name: string;
  readonly tax_identifier?: string | null;
  readonly email?: (string | string) | null;
  readonly phone?: string | null;
  readonly address?: string | null;
  readonly payment_terms_days?: number;
  readonly default_account?: number | null;
  readonly legal_entity_type?: LegalEntityTypeEnum;
  readonly is_resident?: boolean;
  readonly tax_regime?: ThirdPartyTaxRegimeEnum;
  readonly withholding_category?: WithholdingCategoryEnum;
  readonly has_property_tax_clearance?: boolean;
  readonly is_active?: boolean;
}

/** * `RNI` - Réel Normal (RNI > 500M) */
export type ThirdPartyTaxRegimeEnum = "RNI" | "RSI" | "RME" | "TEE" | "TCE" | "ETRANGER" | "EXONERE";

/** * `U` - Unité */
export type UnitOfMeasureEnum = "U" | "H" | "J" | "M" | "KG" | "L" | "FORFAIT" | "CARTON";

export interface UserMembership {
  readonly id: string;
  readonly organization: string;
  readonly organization_name: string;
  readonly company?: string | null;
  readonly company_name: string;
  readonly branch?: string | null;
  readonly branch_name: string;
  readonly full_name: string;
  readonly email: string;
  readonly role?: RoleEnum;
  readonly role_label: string;
  readonly is_active?: boolean;
  readonly created_at: string;
  readonly created_by: number | null;
  readonly updated_by: number | null;
}

export interface UserMembershipRequest {
  readonly organization: string;
  readonly company?: string | null;
  readonly branch?: string | null;
  readonly full_name: string;
  readonly email: string;
  readonly role?: RoleEnum;
  readonly is_active?: boolean;
}

export interface UserRbacContext {
  readonly user_id: number;
  readonly username: string;
  readonly email: string;
  readonly full_name: string;
  readonly primary_role: string;
  readonly primary_role_label: string;
  readonly is_read_only_auditor: boolean;
  readonly is_write_allowed: boolean;
  readonly default_company_id: string | null;
  readonly accessible_company_ids: readonly (string)[];
  readonly memberships: readonly (RbacMembershipItem)[];
}

export interface VatDeclaration {
  readonly id: string;
  readonly status_label: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly period_month: number;
  readonly period_year: number;
  readonly total_taxable_sales?: string;
  readonly total_collected_goods?: string;
  readonly total_collected_services?: string;
  readonly total_deductible_goods?: string;
  readonly total_deductible_transport?: string;
  readonly total_deductible_services?: string;
  readonly total_deductible_assets?: string;
  readonly previous_credit_used?: string;
  readonly net_vat_due?: string;
  readonly new_vat_credit?: string;
  readonly status?: VatDeclarationStatusEnum;
  readonly created_by?: number | null;
  readonly updated_by?: number | null;
  readonly company: string;
  readonly fiscal_year: string;
  readonly posted_entry?: string | null;
}

export interface VatDeclarationRequest {
  readonly period_month: number;
  readonly period_year: number;
  readonly total_taxable_sales?: string;
  readonly total_collected_goods?: string;
  readonly total_collected_services?: string;
  readonly total_deductible_goods?: string;
  readonly total_deductible_transport?: string;
  readonly total_deductible_services?: string;
  readonly total_deductible_assets?: string;
  readonly previous_credit_used?: string;
  readonly net_vat_due?: string;
  readonly new_vat_credit?: string;
  readonly status?: VatDeclarationStatusEnum;
  readonly created_by?: number | null;
  readonly updated_by?: number | null;
  readonly company: string;
  readonly fiscal_year: string;
  readonly posted_entry?: string | null;
}

/** * `DRAFT` - Brouillon / Prévisionnel */
export type VatDeclarationStatusEnum = "DRAFT" | "POSTED";

/** * `AUCUNE` - Aucune retenue à la source (0%) */
export type WithholdingCategoryEnum = "AUCUNE" | "ETRANGER_20" | "LIBERAL_7_5" | "BTP_PP_7_5" | "CONSULTANT_7_5" | "ARTISTE_SPORTIF_7_5" | "MANDATAIRE_7_5" | "TEE_RME_2" | "TEE_RME_PUBLIC_5" | "LOYER_PARTICULIER_12" | "LOYER_SOCIETE_15";
