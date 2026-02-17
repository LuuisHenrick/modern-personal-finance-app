import { Category, Account, Card } from '../types';

export const defaultCategories: Category[] = [
  // Despesas
  { id: 'cat_1', name: 'Alimentação', icon: '🍔', color: '#FF6B6B', type: 'expense' },
  { id: 'cat_2', name: 'Transporte', icon: '🚗', color: '#4ECDC4', type: 'expense' },
  { id: 'cat_3', name: 'Moradia', icon: '🏠', color: '#45B7D1', type: 'expense' },
  { id: 'cat_4', name: 'Saúde', icon: '💊', color: '#96CEB4', type: 'expense' },
  { id: 'cat_5', name: 'Educação', icon: '📚', color: '#FFEAA7', type: 'expense' },
  { id: 'cat_6', name: 'Lazer', icon: '🎮', color: '#DDA0DD', type: 'expense' },
  { id: 'cat_7', name: 'Compras', icon: '🛒', color: '#98D8C8', type: 'expense' },
  { id: 'cat_8', name: 'Contas', icon: '📄', color: '#F7DC6F', type: 'expense' },
  { id: 'cat_9', name: 'Assinaturas', icon: '📺', color: '#BB8FCE', type: 'expense' },
  { id: 'cat_10', name: 'Pets', icon: '🐾', color: '#F8B500', type: 'expense' },
  { id: 'cat_11', name: 'Vestuário', icon: '👕', color: '#E74C3C', type: 'expense' },
  { id: 'cat_12', name: 'Beleza', icon: '💄', color: '#FF69B4', type: 'expense' },
  { id: 'cat_13', name: 'Outros', icon: '📦', color: '#95A5A6', type: 'expense' },
  
  // Receitas
  { id: 'cat_14', name: 'Salário', icon: '💰', color: '#27AE60', type: 'income' },
  { id: 'cat_15', name: 'Freelance', icon: '💻', color: '#3498DB', type: 'income' },
  { id: 'cat_16', name: 'Investimentos', icon: '📈', color: '#9B59B6', type: 'income' },
  { id: 'cat_17', name: 'Presente', icon: '🎁', color: '#E91E63', type: 'income' },
  { id: 'cat_18', name: 'Vendas', icon: '🏷️', color: '#00BCD4', type: 'income' },
  { id: 'cat_19', name: 'Reembolso', icon: '💵', color: '#8BC34A', type: 'income' },
  { id: 'cat_20', name: 'Outros', icon: '✨', color: '#607D8B', type: 'income' },
];

export const defaultAccounts: Account[] = [
  {
    id: 'acc_1',
    name: 'Conta Corrente',
    type: 'checking',
    balance: 0,
    color: '#3498DB',
    icon: '🏦'
  },
  {
    id: 'acc_2',
    name: 'Poupança',
    type: 'savings',
    balance: 0,
    color: '#27AE60',
    icon: '🐷'
  },
  {
    id: 'acc_3',
    name: 'Carteira',
    type: 'wallet',
    balance: 0,
    color: '#9B59B6',
    icon: '👛'
  }
];

export const defaultCards: Card[] = [
  {
    id: 'card_1',
    name: 'Cartão Principal',
    type: 'credit',
    lastDigits: '0000',
    limit: 5000,
    usedLimit: 0,
    dueDay: 10,
    closingDay: 3,
    color: '#1a1a2e',
    accountId: 'acc_1'
  }
];

// Dados de exemplo para novos usuários
export const sampleTransactions = [
  {
    id: 'txn_sample_1',
    description: 'Supermercado',
    amount: 450.00,
    date: new Date().toISOString().split('T')[0],
    categoryId: 'cat_1',
    type: 'expense' as const,
    accountId: 'acc_1',
    isRecurring: false
  },
  {
    id: 'txn_sample_2',
    description: 'Salário',
    amount: 5000.00,
    date: new Date().toISOString().split('T')[0],
    categoryId: 'cat_14',
    type: 'income' as const,
    accountId: 'acc_1',
    isRecurring: false
  }
];
