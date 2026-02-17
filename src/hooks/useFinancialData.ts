import { useState, useEffect, useCallback } from 'react';
import { FinancialData, Transaction, RecurringTransaction, Account, Card, Budget, Category } from '@/types';
import { defaultCategories, defaultAccounts, defaultCards, sampleTransactions, sampleRecurringTransactions } from '@/data/initialData';

const STORAGE_KEY = 'financeApp_data';

const getInitialData = (): FinancialData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      console.error('Error parsing stored data');
    }
  }
  return {
    transactions: sampleTransactions,
    recurringTransactions: sampleRecurringTransactions,
    accounts: defaultAccounts,
    cards: defaultCards,
    categories: defaultCategories,
    budgets: [],
  };
};

export function useFinancialData() {
  const [data, setData] = useState<FinancialData>(getInitialData);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const addTransaction = useCallback((transaction: Transaction) => {
    setData(prev => {
      const newTransactions = [...prev.transactions, transaction];
      
      // Update account balance
      let newAccounts = [...prev.accounts];
      if (transaction.accountId) {
        newAccounts = newAccounts.map(acc => {
          if (acc.id === transaction.accountId) {
            const balanceChange = transaction.type === 'income' ? transaction.amount : -transaction.amount;
            return { ...acc, balance: acc.balance + balanceChange };
          }
          return acc;
        });
      }

      // Update card used limit
      let newCards = [...prev.cards];
      if (transaction.cardId && transaction.type === 'expense') {
        newCards = newCards.map(card => {
          if (card.id === transaction.cardId) {
            return { ...card, usedLimit: card.usedLimit + transaction.amount };
          }
          return card;
        });
      }

      return { ...prev, transactions: newTransactions, accounts: newAccounts, cards: newCards };
    });
  }, []);

  const updateTransaction = useCallback((transaction: Transaction) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === transaction.id ? transaction : t),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData(prev => {
      const transaction = prev.transactions.find(t => t.id === id);
      if (!transaction) return prev;

      let newAccounts = [...prev.accounts];
      if (transaction.accountId) {
        newAccounts = newAccounts.map(acc => {
          if (acc.id === transaction.accountId) {
            const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;
            return { ...acc, balance: acc.balance + balanceChange };
          }
          return acc;
        });
      }

      let newCards = [...prev.cards];
      if (transaction.cardId && transaction.type === 'expense') {
        newCards = newCards.map(card => {
          if (card.id === transaction.cardId) {
            return { ...card, usedLimit: Math.max(0, card.usedLimit - transaction.amount) };
          }
          return card;
        });
      }

      return {
        ...prev,
        transactions: prev.transactions.filter(t => t.id !== id),
        accounts: newAccounts,
        cards: newCards,
      };
    });
  }, []);

  const addRecurringTransaction = useCallback((recurring: RecurringTransaction) => {
    setData(prev => ({
      ...prev,
      recurringTransactions: [...prev.recurringTransactions, recurring],
    }));
  }, []);

  const updateRecurringTransaction = useCallback((recurring: RecurringTransaction) => {
    setData(prev => ({
      ...prev,
      recurringTransactions: prev.recurringTransactions.map(r => r.id === recurring.id ? recurring : r),
    }));
  }, []);

  const deleteRecurringTransaction = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      recurringTransactions: prev.recurringTransactions.filter(r => r.id !== id),
    }));
  }, []);

  const addAccount = useCallback((account: Account) => {
    setData(prev => ({
      ...prev,
      accounts: [...prev.accounts, account],
    }));
  }, []);

  const updateAccount = useCallback((account: Account) => {
    setData(prev => ({
      ...prev,
      accounts: prev.accounts.map(a => a.id === account.id ? account : a),
    }));
  }, []);

  const deleteAccount = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      accounts: prev.accounts.filter(a => a.id !== id),
    }));
  }, []);

  const addCard = useCallback((card: Card) => {
    setData(prev => ({
      ...prev,
      cards: [...prev.cards, card],
    }));
  }, []);

  const updateCard = useCallback((card: Card) => {
    setData(prev => ({
      ...prev,
      cards: prev.cards.map(c => c.id === card.id ? card : c),
    }));
  }, []);

  const deleteCard = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      cards: prev.cards.filter(c => c.id !== id),
    }));
  }, []);

  const addBudget = useCallback((budget: Budget) => {
    setData(prev => ({
      ...prev,
      budgets: [...prev.budgets, budget],
    }));
  }, []);

  const updateBudget = useCallback((budget: Budget) => {
    setData(prev => ({
      ...prev,
      budgets: prev.budgets.map(b => b.id === budget.id ? budget : b),
    }));
  }, []);

  const deleteBudget = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      budgets: prev.budgets.filter(b => b.id !== id),
    }));
  }, []);

  const addCategory = useCallback((category: Category) => {
    setData(prev => ({
      ...prev,
      categories: [...prev.categories, category],
    }));
  }, []);

  const updateCategory = useCallback((category: Category) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => c.id === category.id ? category : c),
    }));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id),
    }));
  }, []);

  const importTransactions = useCallback((transactions: Transaction[]) => {
    setData(prev => ({
      ...prev,
      transactions: [...prev.transactions, ...transactions],
    }));
  }, []);

  const resetData = useCallback(() => {
    const initialData: FinancialData = {
      transactions: sampleTransactions,
      recurringTransactions: sampleRecurringTransactions,
      accounts: defaultAccounts,
      cards: defaultCards,
      categories: defaultCategories,
      budgets: [],
    };
    setData(initialData);
  }, []);

  return {
    ...data,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addRecurringTransaction,
    updateRecurringTransaction,
    deleteRecurringTransaction,
    addAccount,
    updateAccount,
    deleteAccount,
    addCard,
    updateCard,
    deleteCard,
    addBudget,
    updateBudget,
    deleteBudget,
    addCategory,
    updateCategory,
    deleteCategory,
    importTransactions,
    resetData,
  };
}
