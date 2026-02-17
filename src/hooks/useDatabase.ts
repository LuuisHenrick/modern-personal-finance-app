import { useState, useEffect, useCallback } from 'react';
import { financeDB } from '../database/db';
import { Transaction, RecurringTransaction, Account, Card, Category, Budget } from '../types';
import { defaultCategories, defaultAccounts, defaultCards } from '../data/defaults';

export interface DatabaseState {
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
  accounts: Account[];
  cards: Card[];
  categories: Category[];
  budgets: Budget[];
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
}

export interface DatabaseInfo {
  name: string;
  version: number;
  tables: { name: string; count: number }[];
  totalRecords: number;
  lastUpdate: string | undefined;
}

export function useDatabase() {
  const [state, setState] = useState<DatabaseState>({
    transactions: [],
    recurringTransactions: [],
    accounts: [],
    cards: [],
    categories: [],
    budgets: [],
    isLoading: true,
    isInitialized: false,
    error: null
  });

  const [dbInfo, setDbInfo] = useState<DatabaseInfo | null>(null);

  // Inicializar banco de dados e carregar dados
  const initializeAndLoad = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      await financeDB.init();

      const [transactions, recurringTransactions, accounts, cards, categories, budgets] = await Promise.all([
        financeDB.getAllTransactions(),
        financeDB.getAllRecurringTransactions(),
        financeDB.getAllAccounts(),
        financeDB.getAllCards(),
        financeDB.getAllCategories(),
        financeDB.getAllBudgets()
      ]);

      // Se não houver categorias, inserir as padrões
      if (categories.length === 0) {
        for (const category of defaultCategories) {
          await financeDB.addCategory(category);
        }
        const newCategories = await financeDB.getAllCategories();
        setState(prev => ({
          ...prev,
          transactions,
          recurringTransactions,
          accounts: accounts.length > 0 ? accounts : [],
          cards: cards.length > 0 ? cards : [],
          categories: newCategories,
          budgets,
          isLoading: false,
          isInitialized: true
        }));
      } else {
        setState({
          transactions,
          recurringTransactions,
          accounts,
          cards,
          categories,
          budgets,
          isLoading: false,
          isInitialized: true,
          error: null
        });
      }

      // Carregar info do banco
      const info = await financeDB.getDatabaseInfo();
      setDbInfo(info);

    } catch (error) {
      console.error('Database initialization error:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Erro ao inicializar o banco de dados'
      }));
    }
  }, []);

  useEffect(() => {
    initializeAndLoad();
  }, [initializeAndLoad]);

  // Atualizar info do banco
  const refreshDbInfo = useCallback(async () => {
    const info = await financeDB.getDatabaseInfo();
    setDbInfo(info);
  }, []);

  // ==================== TRANSACTIONS ====================
  const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    await financeDB.addTransaction(newTransaction);
    setState(prev => ({
      ...prev,
      transactions: [...prev.transactions, newTransaction]
    }));
    await refreshDbInfo();
    return newTransaction.id;
  }, [refreshDbInfo]);

  const updateTransaction = useCallback(async (transaction: Transaction) => {
    await financeDB.updateTransaction(transaction);
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === transaction.id ? transaction : t)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const deleteTransaction = useCallback(async (id: string) => {
    await financeDB.deleteTransaction(id);
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const importTransactions = useCallback(async (transactions: Transaction[]) => {
    await financeDB.bulkAddTransactions(transactions);
    setState(prev => ({
      ...prev,
      transactions: [...prev.transactions, ...transactions]
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  // ==================== RECURRING TRANSACTIONS ====================
  const addRecurringTransaction = useCallback(async (transaction: Omit<RecurringTransaction, 'id'>) => {
    const newTransaction: RecurringTransaction = {
      ...transaction,
      id: `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    await financeDB.addRecurringTransaction(newTransaction);
    setState(prev => ({
      ...prev,
      recurringTransactions: [...prev.recurringTransactions, newTransaction]
    }));
    await refreshDbInfo();
    return newTransaction.id;
  }, [refreshDbInfo]);

  const updateRecurringTransaction = useCallback(async (transaction: RecurringTransaction) => {
    await financeDB.updateRecurringTransaction(transaction);
    setState(prev => ({
      ...prev,
      recurringTransactions: prev.recurringTransactions.map(t => 
        t.id === transaction.id ? transaction : t
      )
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const deleteRecurringTransaction = useCallback(async (id: string) => {
    await financeDB.deleteRecurringTransaction(id);
    setState(prev => ({
      ...prev,
      recurringTransactions: prev.recurringTransactions.filter(t => t.id !== id)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const toggleRecurringTransaction = useCallback(async (id: string) => {
    const transaction = state.recurringTransactions.find(t => t.id === id);
    if (transaction) {
      const updated = { ...transaction, isActive: !transaction.isActive };
      await updateRecurringTransaction(updated);
    }
  }, [state.recurringTransactions, updateRecurringTransaction]);

  // Confirmar uma transação recorrente para um mês específico
  // Isso cria a transação real e atualiza o saldo da conta/limite do cartão
  const confirmRecurringTransaction = useCallback(async (
    recurringId: string, 
    month: string, // formato 'YYYY-MM'
    customDate?: string // data personalizada para a transação
  ) => {
    const recurring = state.recurringTransactions.find(t => t.id === recurringId);
    if (!recurring) return;

    // Verificar se já foi confirmado para este mês
    if (recurring.confirmedMonths?.includes(month)) {
      throw new Error('Esta transação já foi confirmada para este mês');
    }

    // Data da transação (usa o dia do mês configurado ou dia 1)
    const [year, monthNum] = month.split('-').map(Number);
    const day = recurring.dayOfMonth || new Date(recurring.startDate).getDate() || 1;
    const transactionDate = customDate || new Date(year, monthNum - 1, day).toISOString();

    // 1. Criar a transação real
    const newTransaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      description: recurring.description,
      amount: recurring.amount,
      type: recurring.type,
      categoryId: recurring.categoryId,
      accountId: recurring.accountId,
      cardId: recurring.cardId,
      date: transactionDate,
      isRecurring: true,
      recurringId: recurring.id,
      notes: `Lançamento automático - ${recurring.description}`
    };

    await financeDB.addTransaction(newTransaction);

    // 2. Atualizar saldo da conta ou limite usado do cartão
    if (recurring.accountId) {
      const account = state.accounts.find(a => a.id === recurring.accountId);
      if (account) {
        const newBalance = recurring.type === 'income' 
          ? account.balance + recurring.amount 
          : account.balance - recurring.amount;
        const updatedAccount = { ...account, balance: newBalance };
        await financeDB.updateAccount(updatedAccount);
        setState(prev => ({
          ...prev,
          accounts: prev.accounts.map(a => a.id === account.id ? updatedAccount : a)
        }));
      }
    }

    if (recurring.cardId) {
      const card = state.cards.find(c => c.id === recurring.cardId);
      if (card) {
        // Para cartão, só despesas aumentam o limite usado
        if (recurring.type === 'expense') {
          const newUsedLimit = card.usedLimit + recurring.amount;
          const updatedCard = { ...card, usedLimit: newUsedLimit };
          await financeDB.updateCard(updatedCard);
          setState(prev => ({
            ...prev,
            cards: prev.cards.map(c => c.id === card.id ? updatedCard : c)
          }));
        }
      }
    }

    // 3. Marcar mês como confirmado na transação recorrente
    const updatedRecurring = {
      ...recurring,
      confirmedMonths: [...(recurring.confirmedMonths || []), month],
      lastProcessed: new Date().toISOString()
    };
    await financeDB.updateRecurringTransaction(updatedRecurring);

    // 4. Atualizar o state com todas as mudanças
    setState(prev => ({
      ...prev,
      transactions: [...prev.transactions, newTransaction],
      recurringTransactions: prev.recurringTransactions.map(r => 
        r.id === recurringId ? updatedRecurring : r
      )
    }));

    await refreshDbInfo();
    return newTransaction.id;
  }, [state.recurringTransactions, state.accounts, state.cards, refreshDbInfo]);

  // Desfazer confirmação de um mês (remove transação e reverte saldo)
  const unconfirmRecurringTransaction = useCallback(async (
    recurringId: string,
    month: string
  ) => {
    const recurring = state.recurringTransactions.find(t => t.id === recurringId);
    if (!recurring) return;

    // Encontrar a transação gerada para este mês
    const [year, monthNum] = month.split('-').map(Number);
    const transactionToRemove = state.transactions.find(t => 
      t.recurringId === recurringId &&
      new Date(t.date).getFullYear() === year &&
      new Date(t.date).getMonth() === monthNum - 1
    );

    if (transactionToRemove) {
      // 1. Reverter saldo da conta
      if (transactionToRemove.accountId) {
        const account = state.accounts.find(a => a.id === transactionToRemove.accountId);
        if (account) {
          const newBalance = transactionToRemove.type === 'income'
            ? account.balance - transactionToRemove.amount
            : account.balance + transactionToRemove.amount;
          const updatedAccount = { ...account, balance: newBalance };
          await financeDB.updateAccount(updatedAccount);
          setState(prev => ({
            ...prev,
            accounts: prev.accounts.map(a => a.id === account.id ? updatedAccount : a)
          }));
        }
      }

      // 2. Reverter limite do cartão
      if (transactionToRemove.cardId && transactionToRemove.type === 'expense') {
        const card = state.cards.find(c => c.id === transactionToRemove.cardId);
        if (card) {
          const newUsedLimit = Math.max(0, card.usedLimit - transactionToRemove.amount);
          const updatedCard = { ...card, usedLimit: newUsedLimit };
          await financeDB.updateCard(updatedCard);
          setState(prev => ({
            ...prev,
            cards: prev.cards.map(c => c.id === card.id ? updatedCard : c)
          }));
        }
      }

      // 3. Remover a transação
      await financeDB.deleteTransaction(transactionToRemove.id);
    }

    // 4. Remover mês da lista de confirmados
    const updatedRecurring = {
      ...recurring,
      confirmedMonths: (recurring.confirmedMonths || []).filter(m => m !== month)
    };
    await financeDB.updateRecurringTransaction(updatedRecurring);

    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== transactionToRemove?.id),
      recurringTransactions: prev.recurringTransactions.map(r =>
        r.id === recurringId ? updatedRecurring : r
      )
    }));

    await refreshDbInfo();
  }, [state.recurringTransactions, state.transactions, state.accounts, state.cards, refreshDbInfo]);

  // ==================== ACCOUNTS ====================
  const addAccount = useCallback(async (account: Omit<Account, 'id'>) => {
    const newAccount: Account = {
      ...account,
      id: `acc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    await financeDB.addAccount(newAccount);
    setState(prev => ({
      ...prev,
      accounts: [...prev.accounts, newAccount]
    }));
    await refreshDbInfo();
    return newAccount.id;
  }, [refreshDbInfo]);

  const updateAccount = useCallback(async (account: Account) => {
    await financeDB.updateAccount(account);
    setState(prev => ({
      ...prev,
      accounts: prev.accounts.map(a => a.id === account.id ? account : a)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const deleteAccount = useCallback(async (id: string) => {
    await financeDB.deleteAccount(id);
    setState(prev => ({
      ...prev,
      accounts: prev.accounts.filter(a => a.id !== id)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  // ==================== CARDS ====================
  const addCard = useCallback(async (card: Omit<Card, 'id'>) => {
    const newCard: Card = {
      ...card,
      id: `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    await financeDB.addCard(newCard);
    setState(prev => ({
      ...prev,
      cards: [...prev.cards, newCard]
    }));
    await refreshDbInfo();
    return newCard.id;
  }, [refreshDbInfo]);

  const updateCard = useCallback(async (card: Card) => {
    await financeDB.updateCard(card);
    setState(prev => ({
      ...prev,
      cards: prev.cards.map(c => c.id === card.id ? card : c)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const deleteCard = useCallback(async (id: string) => {
    await financeDB.deleteCard(id);
    setState(prev => ({
      ...prev,
      cards: prev.cards.filter(c => c.id !== id)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  // ==================== CATEGORIES ====================
  const addCategory = useCallback(async (category: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...category,
      id: `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    await financeDB.addCategory(newCategory);
    setState(prev => ({
      ...prev,
      categories: [...prev.categories, newCategory]
    }));
    await refreshDbInfo();
    return newCategory.id;
  }, [refreshDbInfo]);

  const updateCategory = useCallback(async (category: Category) => {
    await financeDB.updateCategory(category);
    setState(prev => ({
      ...prev,
      categories: prev.categories.map(c => c.id === category.id ? category : c)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const deleteCategory = useCallback(async (id: string) => {
    await financeDB.deleteCategory(id);
    setState(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  // ==================== BUDGETS ====================
  const addBudget = useCallback(async (budget: Omit<Budget, 'id'>) => {
    const newBudget: Budget = {
      ...budget,
      id: `bud_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    await financeDB.addBudget(newBudget);
    setState(prev => ({
      ...prev,
      budgets: [...prev.budgets, newBudget]
    }));
    await refreshDbInfo();
    return newBudget.id;
  }, [refreshDbInfo]);

  const updateBudget = useCallback(async (budget: Budget) => {
    await financeDB.updateBudget(budget);
    setState(prev => ({
      ...prev,
      budgets: prev.budgets.map(b => b.id === budget.id ? budget : b)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  const deleteBudget = useCallback(async (id: string) => {
    await financeDB.deleteBudget(id);
    setState(prev => ({
      ...prev,
      budgets: prev.budgets.filter(b => b.id !== id)
    }));
    await refreshDbInfo();
  }, [refreshDbInfo]);

  // ==================== BACKUP & RESTORE ====================
  const exportData = useCallback(async () => {
    return financeDB.exportAllData();
  }, []);

  const importData = useCallback(async (data: {
    transactions: Transaction[];
    recurringTransactions: RecurringTransaction[];
    accounts: Account[];
    cards: Card[];
    categories: Category[];
    budgets: Budget[];
  }) => {
    await financeDB.importAllData(data);
    await initializeAndLoad();
  }, [initializeAndLoad]);

  const resetToDefaults = useCallback(async () => {
    await financeDB.clearAllData();
    
    // Inserir dados padrão
    for (const category of defaultCategories) {
      await financeDB.addCategory(category);
    }
    for (const account of defaultAccounts) {
      await financeDB.addAccount(account);
    }
    for (const card of defaultCards) {
      await financeDB.addCard(card);
    }
    
    await initializeAndLoad();
  }, [initializeAndLoad]);

  const clearAllData = useCallback(async () => {
    await financeDB.clearAllData();
    await initializeAndLoad();
  }, [initializeAndLoad]);

  // ==================== STATISTICS ====================
  const getStats = useCallback(async () => {
    return financeDB.getTransactionStats();
  }, []);

  return {
    // State
    ...state,
    dbInfo,

    // Transactions
    addTransaction,
    updateTransaction,
    deleteTransaction,
    importTransactions,

    // Recurring Transactions
    addRecurringTransaction,
    updateRecurringTransaction,
    deleteRecurringTransaction,
    toggleRecurringTransaction,
    confirmRecurringTransaction,
    unconfirmRecurringTransaction,

    // Accounts
    addAccount,
    updateAccount,
    deleteAccount,

    // Cards
    addCard,
    updateCard,
    deleteCard,

    // Categories
    addCategory,
    updateCategory,
    deleteCategory,

    // Budgets
    addBudget,
    updateBudget,
    deleteBudget,

    // Backup & Restore
    exportData,
    importData,
    resetToDefaults,
    clearAllData,

    // Stats
    getStats,
    refreshDbInfo
  };
}

export default useDatabase;
