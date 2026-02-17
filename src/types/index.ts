export type TransactionType = 'income' | 'expense';

export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'wallet' | 'investment';
  balance: number;
  color: string;
  icon: string;
}

export interface Card {
  id: string;
  name: string;
  type: 'credit' | 'debit';
  lastDigits: string;
  limit: number;
  usedLimit: number;
  closingDay: number;
  dueDay: number;
  color: string;
  accountId?: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  accountId?: string;
  cardId?: string;
  date: string;
  notes?: string;
  isRecurring: boolean;
  recurringId?: string;
}

export interface RecurringTransaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  accountId?: string;
  cardId?: string;
  recurrence: RecurrenceType;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  lastProcessed?: string;
  confirmedMonths?: string[]; // Array de meses confirmados no formato 'YYYY-MM'
  dayOfMonth?: number; // Dia do mês para lançamento
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: string;
}

export interface FinancialData {
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
  accounts: Account[];
  cards: Card[];
  categories: Category[];
  budgets: Budget[];
}
