import { Category, Account, Card, Transaction, RecurringTransaction } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export const defaultCategories: Category[] = [
  // Expenses
  { id: 'cat-1', name: 'Alimentação', icon: 'Utensils', color: '#ef4444', type: 'expense' },
  { id: 'cat-2', name: 'Transporte', icon: 'Car', color: '#f97316', type: 'expense' },
  { id: 'cat-3', name: 'Moradia', icon: 'Home', color: '#eab308', type: 'expense' },
  { id: 'cat-4', name: 'Saúde', icon: 'Heart', color: '#22c55e', type: 'expense' },
  { id: 'cat-5', name: 'Educação', icon: 'GraduationCap', color: '#3b82f6', type: 'expense' },
  { id: 'cat-6', name: 'Lazer', icon: 'Gamepad2', color: '#8b5cf6', type: 'expense' },
  { id: 'cat-7', name: 'Compras', icon: 'ShoppingBag', color: '#ec4899', type: 'expense' },
  { id: 'cat-8', name: 'Contas', icon: 'FileText', color: '#14b8a6', type: 'expense' },
  { id: 'cat-9', name: 'Outros', icon: 'MoreHorizontal', color: '#6b7280', type: 'expense' },
  // Income
  { id: 'cat-10', name: 'Salário', icon: 'Briefcase', color: '#10b981', type: 'income' },
  { id: 'cat-11', name: 'Freelance', icon: 'Laptop', color: '#06b6d4', type: 'income' },
  { id: 'cat-12', name: 'Investimentos', icon: 'TrendingUp', color: '#8b5cf6', type: 'income' },
  { id: 'cat-13', name: 'Outros', icon: 'Plus', color: '#6b7280', type: 'income' },
];

export const defaultAccounts: Account[] = [
  { id: 'acc-1', name: 'Conta Corrente', type: 'checking', balance: 5000, color: '#3b82f6', icon: 'Building2' },
  { id: 'acc-2', name: 'Poupança', type: 'savings', balance: 15000, color: '#10b981', icon: 'PiggyBank' },
  { id: 'acc-3', name: 'Carteira', type: 'wallet', balance: 350, color: '#f97316', icon: 'Wallet' },
];

export const defaultCards: Card[] = [
  { id: 'card-1', name: 'Nubank', type: 'credit', lastDigits: '4532', limit: 8000, usedLimit: 2500, closingDay: 15, dueDay: 22, color: '#8b5cf6', accountId: 'acc-1' },
  { id: 'card-2', name: 'Inter', type: 'credit', lastDigits: '8876', limit: 5000, usedLimit: 1200, closingDay: 10, dueDay: 17, color: '#f97316', accountId: 'acc-1' },
];

const today = new Date();
const currentMonth = today.getMonth();
const currentYear = today.getFullYear();

export const sampleTransactions: Transaction[] = [
  { id: uuidv4(), description: 'Salário', amount: 8500, type: 'income', categoryId: 'cat-10', accountId: 'acc-1', date: new Date(currentYear, currentMonth, 5).toISOString(), isRecurring: true },
  { id: uuidv4(), description: 'Supermercado Extra', amount: 450.80, type: 'expense', categoryId: 'cat-1', cardId: 'card-1', date: new Date(currentYear, currentMonth, 8).toISOString(), isRecurring: false },
  { id: uuidv4(), description: 'Gasolina', amount: 280, type: 'expense', categoryId: 'cat-2', cardId: 'card-1', date: new Date(currentYear, currentMonth, 10).toISOString(), isRecurring: false },
  { id: uuidv4(), description: 'Aluguel', amount: 1800, type: 'expense', categoryId: 'cat-3', accountId: 'acc-1', date: new Date(currentYear, currentMonth, 10).toISOString(), isRecurring: true },
  { id: uuidv4(), description: 'Netflix', amount: 55.90, type: 'expense', categoryId: 'cat-6', cardId: 'card-1', date: new Date(currentYear, currentMonth, 12).toISOString(), isRecurring: true },
  { id: uuidv4(), description: 'Freelance - Site', amount: 2500, type: 'income', categoryId: 'cat-11', accountId: 'acc-1', date: new Date(currentYear, currentMonth, 15).toISOString(), isRecurring: false },
  { id: uuidv4(), description: 'Restaurante', amount: 120, type: 'expense', categoryId: 'cat-1', cardId: 'card-2', date: new Date(currentYear, currentMonth, 16).toISOString(), isRecurring: false },
  { id: uuidv4(), description: 'Uber', amount: 45.50, type: 'expense', categoryId: 'cat-2', cardId: 'card-1', date: new Date(currentYear, currentMonth, 18).toISOString(), isRecurring: false },
  { id: uuidv4(), description: 'Farmácia', amount: 89.90, type: 'expense', categoryId: 'cat-4', accountId: 'acc-3', date: new Date(currentYear, currentMonth, 20).toISOString(), isRecurring: false },
  { id: uuidv4(), description: 'Curso Udemy', amount: 27.90, type: 'expense', categoryId: 'cat-5', cardId: 'card-1', date: new Date(currentYear, currentMonth, 22).toISOString(), isRecurring: false },
  // Previous month
  { id: uuidv4(), description: 'Salário', amount: 8500, type: 'income', categoryId: 'cat-10', accountId: 'acc-1', date: new Date(currentYear, currentMonth - 1, 5).toISOString(), isRecurring: true },
  { id: uuidv4(), description: 'Supermercado', amount: 380.50, type: 'expense', categoryId: 'cat-1', cardId: 'card-1', date: new Date(currentYear, currentMonth - 1, 10).toISOString(), isRecurring: false },
  { id: uuidv4(), description: 'Aluguel', amount: 1800, type: 'expense', categoryId: 'cat-3', accountId: 'acc-1', date: new Date(currentYear, currentMonth - 1, 10).toISOString(), isRecurring: true },
  { id: uuidv4(), description: 'Internet', amount: 120, type: 'expense', categoryId: 'cat-8', accountId: 'acc-1', date: new Date(currentYear, currentMonth - 1, 15).toISOString(), isRecurring: true },
  { id: uuidv4(), description: 'Cinema', amount: 60, type: 'expense', categoryId: 'cat-6', cardId: 'card-2', date: new Date(currentYear, currentMonth - 1, 20).toISOString(), isRecurring: false },
];

export const sampleRecurringTransactions: RecurringTransaction[] = [
  { id: uuidv4(), description: 'Salário', amount: 8500, type: 'income', categoryId: 'cat-10', accountId: 'acc-1', recurrence: 'monthly', startDate: new Date(currentYear, 0, 5).toISOString(), isActive: true },
  { id: uuidv4(), description: 'Aluguel', amount: 1800, type: 'expense', categoryId: 'cat-3', accountId: 'acc-1', recurrence: 'monthly', startDate: new Date(currentYear, 0, 10).toISOString(), isActive: true },
  { id: uuidv4(), description: 'Netflix', amount: 55.90, type: 'expense', categoryId: 'cat-6', cardId: 'card-1', recurrence: 'monthly', startDate: new Date(currentYear, 0, 12).toISOString(), isActive: true },
  { id: uuidv4(), description: 'Internet', amount: 120, type: 'expense', categoryId: 'cat-8', accountId: 'acc-1', recurrence: 'monthly', startDate: new Date(currentYear, 0, 15).toISOString(), isActive: true },
  { id: uuidv4(), description: 'Spotify', amount: 21.90, type: 'expense', categoryId: 'cat-6', cardId: 'card-1', recurrence: 'monthly', startDate: new Date(currentYear, 0, 1).toISOString(), isActive: true },
];
