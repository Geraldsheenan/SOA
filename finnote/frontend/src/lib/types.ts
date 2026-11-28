export type TxType = 'income' | 'expense';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface CategoryRef {
  id: number;
  name: string;
  icon: string;
  color: string;
}

export interface Category extends CategoryRef {
  type: TxType;
  transaction_count: number;
}

export interface Transaction {
  id: number;
  type: TxType;
  amount: number;
  description: string;
  date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
  category: CategoryRef;
}

export interface TransactionInput {
  type: TxType;
  amount: number;
  category_id: number;
  date: string;
  description: string;
}

export interface DashboardSummary {
  balance: number;
  month: string;
  period: { start: string; end: string };
  income: number;
  expense: number;
}

export interface ReportSummary {
  period: { start: string; end: string };
  income: number;
  expense: number;
  net: number;
  transaction_count: number;
  trend: { month: string; income: number; expense: number }[];
}

export interface CategoryBreakdown {
  period: { start: string; end: string };
  type: TxType;
  total: number;
  items: { category: CategoryRef; amount: number; count: number; percentage: number }[];
}

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}
