export interface TrialBalance {
  company: TrialBalanceCompany;
  fiscal_year: FiscalYear;
  accounts: TrialBalanceAccount[];
  totals: TrialBalanceTotals;
  is_balanced: boolean;
  accounts_count: number;
  generated_at: string;
}

export interface TrialBalanceCompany {
  id: string;
  name: string;
  tax_identifier: string;
}

export interface FiscalYear {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
}

export interface TrialBalanceAccount {
  code: string;
  name: string;
  class_code: number;
  category: string;
  debit_opening: number;
  credit_opening: number;
  debit_movement: number;
  credit_movement: number;
  debit_closing: number;
  credit_closing: number;
}

export interface TrialBalanceTotals {
  total_debit_opening: string;
  total_credit_opening: string;
  total_debit_movement: string;
  total_credit_movement: string;
  total_debit_closing: string;
  total_credit_closing: string;
}
