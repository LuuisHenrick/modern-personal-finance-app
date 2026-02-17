import { useState, useEffect } from 'react';
import { useDatabase } from '@/hooks/useDatabase';
import { Layout } from '@/components/Layout';
import { Dashboard } from '@/components/Dashboard';
import { Transactions } from '@/components/Transactions';
import { RecurringTransactions } from '@/components/RecurringTransactions';
import { Accounts } from '@/components/Accounts';
import { Cards } from '@/components/Cards';
import { Reports } from '@/components/Reports';
import { Import } from '@/components/Import';
import { Settings } from '@/components/Settings';
import Manual from '@/components/Manual';
import { PWAInstallPrompt } from '@/components/PWAInstallPrompt';
import { QuickAddButton } from '@/components/QuickAddButton';
import { Database } from './components/Icons';
import { Login } from '@/components/Login';

type View = 'dashboard' | 'transactions' | 'recurring' | 'accounts' | 'cards' | 'reports' | 'import' | 'settings' | 'manual';

export function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = () => {
      const sessionAuth = sessionStorage.getItem('financeapp_auth');
      const localAuth = localStorage.getItem('financeapp_auth');
      
      if (sessionAuth === 'true' || localAuth === 'true') {
        setIsAuthenticated(true);
      }
      setIsCheckingAuth(false);
    };

    checkAuth();
  }, []);

  const {
    // State
    transactions,
    recurringTransactions,
    accounts,
    cards,
    categories,
    isLoading,
    isInitialized,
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
    
    // Backup & Restore
    exportData,
    importData,
    resetToDefaults,
    clearAllData,
  } = useDatabase();

  // Handle logout
  const handleLogout = () => {
    sessionStorage.removeItem('financeapp_auth');
    sessionStorage.removeItem('financeapp_user');
    localStorage.removeItem('financeapp_auth');
    localStorage.removeItem('financeapp_user');
    setIsAuthenticated(false);
    setCurrentView('dashboard');
  };

  // Handle quick add button - opens transactions with modal
  const handleQuickAdd = () => {
    setCurrentView('transactions');
    setShowQuickAdd(true);
  };

  // Handle login success
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  // Auth checking screen
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-purple-500/30 rounded-full animate-pulse"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Database className="w-8 h-8 text-purple-400 animate-bounce" />
            </div>
          </div>
          <p className="mt-4 text-white text-lg font-medium">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Loading screen
  if (isLoading || !isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-purple-500/30 rounded-full animate-pulse"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Database className="w-8 h-8 text-purple-400 animate-bounce" />
            </div>
          </div>
          <p className="mt-4 text-white text-lg font-medium">Carregando banco de dados...</p>
          <p className="mt-2 text-purple-300 text-sm">FinanceApp IndexedDB</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            transactions={transactions}
            accounts={accounts}
            cards={cards}
            categories={categories}
            onAccountsClick={() => setCurrentView('accounts')}
            onCardsClick={() => setCurrentView('cards')}
          />
        );
      case 'transactions':
        return (
          <Transactions
            transactions={transactions}
            accounts={accounts}
            cards={cards}
            categories={categories}
            onAdd={addTransaction}
            onUpdate={updateTransaction}
            onDelete={deleteTransaction}
            autoOpenModal={showQuickAdd}
            onModalClose={() => setShowQuickAdd(false)}
          />
        );
      case 'recurring':
        return (
          <RecurringTransactions
            recurringTransactions={recurringTransactions}
            accounts={accounts}
            cards={cards}
            categories={categories}
            onAdd={addRecurringTransaction}
            onUpdate={updateRecurringTransaction}
            onDelete={deleteRecurringTransaction}
            onConfirm={confirmRecurringTransaction}
            onUnconfirm={unconfirmRecurringTransaction}
          />
        );
      case 'accounts':
        return (
          <Accounts
            accounts={accounts}
            onAdd={addAccount}
            onUpdate={updateAccount}
            onDelete={deleteAccount}
          />
        );
      case 'cards':
        return (
          <Cards
            cards={cards}
            accounts={accounts}
            onAdd={addCard}
            onUpdate={updateCard}
            onDelete={deleteCard}
          />
        );
      case 'reports':
        return (
          <Reports
            transactions={transactions}
            categories={categories}
          />
        );
      case 'import':
        return (
          <Import
            categories={categories}
            accounts={accounts}
            onImport={importTransactions}
          />
        );
      case 'settings':
        return (
          <Settings
            categories={categories}
            accounts={accounts}
            cards={cards}
            dbInfo={dbInfo}
            onAddCategory={addCategory}
            onUpdateCategory={updateCategory}
            onDeleteCategory={deleteCategory}
            onExportData={exportData}
            onImportData={importData}
            onResetToDefaults={resetToDefaults}
            onClearAllData={clearAllData}
            onLogout={handleLogout}
          />
        );
      case 'manual':
        return <Manual />;
      default:
        return null;
    }
  };

  return (
    <>
      <Layout currentView={currentView} onViewChange={setCurrentView}>
        {renderContent()}
      </Layout>
      <QuickAddButton onClick={handleQuickAdd} />
      <PWAInstallPrompt />
    </>
  );
}
