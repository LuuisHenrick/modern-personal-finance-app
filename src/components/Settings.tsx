import { useState } from 'react';
import { Category, Account, Card, Transaction, RecurringTransaction, Budget } from '@/types';
import { cn } from '@/utils/cn';
import {
  DynamicIcon,
  Trash2,
  Download,
  Upload,
  AlertCircle,
  Check,
  Plus,
  Edit3,
  X,
  Database,
  HardDrive,
  RefreshCw,
  Shield,
  Layers,
  LogOut,
} from './Icons';

interface DatabaseInfo {
  name: string;
  version: number;
  tables: { name: string; count: number }[];
  totalRecords: number;
  lastUpdate: string | undefined;
}

interface SettingsProps {
  categories: Category[];
  accounts: Account[];
  cards: Card[];
  dbInfo: DatabaseInfo | null;
  onAddCategory: (category: Omit<Category, 'id'>) => Promise<string>;
  onUpdateCategory: (category: Category) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onExportData: () => Promise<{
    transactions: Transaction[];
    recurringTransactions: RecurringTransaction[];
    accounts: Account[];
    cards: Card[];
    categories: Category[];
    budgets: Budget[];
    exportedAt: string;
    version: number;
  }>;
  onImportData: (data: {
    transactions: Transaction[];
    recurringTransactions: RecurringTransaction[];
    accounts: Account[];
    cards: Card[];
    categories: Category[];
    budgets: Budget[];
  }) => Promise<void>;
  onResetToDefaults: () => Promise<void>;
  onClearAllData: () => Promise<void>;
  onLogout?: () => void;
}

const availableIcons = [
  'Utensils', 'Car', 'Home', 'Heart', 'GraduationCap', 'Gamepad2', 'ShoppingBag',
  'FileText', 'MoreHorizontal', 'Briefcase', 'Laptop', 'TrendingUp', 'Plus',
  'Building2', 'PiggyBank', 'Wallet', 'CreditCard', 'DollarSign', 'Target',
  'Gift', 'Coffee', 'Plane', 'Phone', 'Tv', 'Music', 'Book', 'Shirt',
];

const availableColors = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899',
  '#f43f5e', '#6b7280', '#000000',
];

export function Settings({ 
  categories, 
  accounts,
  cards,
  dbInfo,
  onAddCategory, 
  onUpdateCategory, 
  onDeleteCategory,
  onExportData,
  onLogout,
  onImportData,
  onResetToDefaults,
  onClearAllData,
}: SettingsProps) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    icon: 'MoreHorizontal',
    color: '#6b7280',
    type: 'expense' as 'income' | 'expense',
  });

  const handleExportData = async () => {
    try {
      setIsExporting(true);
      const data = await onExportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `financeapp_backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('Export error:', error);
      alert('Erro ao exportar dados.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        setIsImporting(true);
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            await onImportData(data);
            setImportSuccess(true);
            setTimeout(() => setImportSuccess(false), 3000);
          } catch {
            alert('Erro ao importar dados. Verifique se o arquivo é válido.');
          } finally {
            setIsImporting(false);
          }
        };
        reader.readAsText(file);
      } catch {
        setIsImporting(false);
        alert('Erro ao ler o arquivo.');
      }
    }
    event.target.value = '';
  };

  const handleResetData = async () => {
    await onResetToDefaults();
    setShowResetConfirm(false);
  };

  const handleClearData = async () => {
    await onClearAllData();
    setShowClearConfirm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingCategory) {
      await onUpdateCategory({
        id: editingCategory.id,
        name: formData.name,
        icon: formData.icon,
        color: formData.color,
        type: formData.type,
      });
    } else {
      await onAddCategory({
        name: formData.name,
        icon: formData.icon,
        color: formData.color,
        type: formData.type,
      });
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      icon: 'MoreHorizontal',
      color: '#6b7280',
      type: 'expense',
    });
    setEditingCategory(null);
    setIsModalOpen(false);
  };

  const handleEdit = (category: Category) => {
    setFormData({
      name: category.name,
      icon: category.icon,
      color: category.color,
      type: category.type,
    });
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await onDeleteCategory(id);
    setShowDeleteConfirm(null);
  };

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  const tableNameMap: { [key: string]: string } = {
    transactions: 'Transações',
    recurringTransactions: 'Recorrentes',
    accounts: 'Contas',
    cards: 'Cartões',
    categories: 'Categorias',
    budgets: 'Orçamentos',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800">Configurações</h1>
          <p className="text-slate-500 mt-1">Gerencie suas preferências e dados</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium shadow-lg shadow-emerald-200 hover:shadow-xl transition-all duration-200"
        >
          <Plus size={20} />
          Nova Categoria
        </button>
      </div>

      {/* Database Info Card */}
      <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/30 flex items-center justify-center">
            <Database size={20} className="text-purple-300" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Banco de Dados IndexedDB</h3>
            <p className="text-sm text-purple-300">Armazenamento local persistente e seguro</p>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-purple-300 mb-2">
                <HardDrive size={16} />
                <span className="text-sm">Database</span>
              </div>
              <p className="text-xl font-bold text-white">{dbInfo?.name || 'FinanceAppDB'}</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-purple-300 mb-2">
                <Shield size={16} />
                <span className="text-sm">Versão</span>
              </div>
              <p className="text-xl font-bold text-white">v{dbInfo?.version || 1}</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-purple-300 mb-2">
                <Layers size={16} />
                <span className="text-sm">Tabelas</span>
              </div>
              <p className="text-xl font-bold text-white">{dbInfo?.tables.length || 6}</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 text-purple-300 mb-2">
                <RefreshCw size={16} />
                <span className="text-sm">Registros</span>
              </div>
              <p className="text-xl font-bold text-white">{dbInfo?.totalRecords || 0}</p>
            </div>
          </div>

          {/* Tables Info */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {dbInfo?.tables.map((table) => (
              <div key={table.name} className="bg-white/5 rounded-lg p-3 text-center">
                <p className="text-white font-medium">{table.count}</p>
                <p className="text-xs text-purple-300">{tableNameMap[table.name] || table.name}</p>
              </div>
            ))}
          </div>

          {dbInfo?.lastUpdate && (
            <p className="text-xs text-purple-400 mt-4 text-center">
              Última atualização: {new Date(dbInfo.lastUpdate).toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
          <p className="text-sm text-slate-500">Contas</p>
          <p className="text-2xl font-bold text-slate-800">{accounts.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
          <p className="text-sm text-slate-500">Cartões</p>
          <p className="text-2xl font-bold text-slate-800">{cards.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
          <p className="text-sm text-slate-500">Cat. Despesas</p>
          <p className="text-2xl font-bold text-red-500">{expenseCategories.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
          <p className="text-sm text-slate-500">Cat. Receitas</p>
          <p className="text-2xl font-bold text-emerald-500">{incomeCategories.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Categories */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">Categorias de Despesas</h3>
            <span className="text-sm text-slate-500">{expenseCategories.length} categorias</span>
          </div>
          <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
            {expenseCategories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <DynamicIcon name={category.icon} size={20} style={{ color: category.color }} />
                  </div>
                  <span className="font-medium text-slate-700">{category.name}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(category)}
                    className="p-2 hover:bg-white rounded-lg transition-colors"
                  >
                    <Edit3 size={16} className="text-slate-400" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(category.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
            {expenseCategories.length === 0 && (
              <p className="text-center text-slate-400 py-8">Nenhuma categoria de despesa</p>
            )}
          </div>
        </div>

        {/* Income Categories */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">Categorias de Receitas</h3>
            <span className="text-sm text-slate-500">{incomeCategories.length} categorias</span>
          </div>
          <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
            {incomeCategories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <DynamicIcon name={category.icon} size={20} style={{ color: category.color }} />
                  </div>
                  <span className="font-medium text-slate-700">{category.name}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(category)}
                    className="p-2 hover:bg-white rounded-lg transition-colors"
                  >
                    <Edit3 size={16} className="text-slate-400" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(category.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
            {incomeCategories.length === 0 && (
              <p className="text-center text-slate-400 py-8">Nenhuma categoria de receita</p>
            )}
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden lg:col-span-2">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800">Gerenciamento de Dados</h3>
          </div>
          <div className="p-6 space-y-4">
            {/* Export */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl">
              <div>
                <p className="font-medium text-slate-800">Exportar Dados</p>
                <p className="text-sm text-slate-500">
                  Faça backup de todos os seus dados do IndexedDB em formato JSON
                </p>
              </div>
              <button
                onClick={handleExportData}
                disabled={isExporting}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                {exportSuccess ? (
                  <>
                    <Check size={18} />
                    Exportado!
                  </>
                ) : isExporting ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Exportando...
                  </>
                ) : (
                  <>
                    <Download size={18} />
                    Exportar Backup
                  </>
                )}
              </button>
            </div>

            {/* Import */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl">
              <div>
                <p className="font-medium text-slate-800">Importar Dados</p>
                <p className="text-sm text-slate-500">
                  Restaure seus dados a partir de um backup JSON
                </p>
              </div>
              <label className={cn(
                "flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors cursor-pointer",
                isImporting && "opacity-50 cursor-wait"
              )}>
                {importSuccess ? (
                  <>
                    <Check size={18} />
                    Importado!
                  </>
                ) : isImporting ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Importando...
                  </>
                ) : (
                  <>
                    <Upload size={18} />
                    Importar Backup
                  </>
                )}
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  disabled={isImporting}
                  className="hidden"
                />
              </label>
            </div>

            {/* Reset to Defaults */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-amber-50 rounded-xl">
              <div>
                <p className="font-medium text-slate-800">Resetar para Padrão</p>
                <p className="text-sm text-slate-500">
                  Limpa todos os dados e restaura configurações padrão (contas, cartões e categorias)
                </p>
              </div>
              <button
                onClick={() => setShowResetConfirm(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 text-white rounded-xl font-medium hover:bg-amber-700 transition-colors"
              >
                <RefreshCw size={18} />
                Resetar Padrão
              </button>
            </div>

            {/* Clear All */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-red-50 rounded-xl">
              <div>
                <p className="font-medium text-slate-800">Limpar Tudo</p>
                <p className="text-sm text-slate-500">
                  Remove TODOS os dados permanentemente (banco vazio)
                </p>
              </div>
              <button
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
              >
                <Trash2 size={18} />
                Limpar Tudo
              </button>
            </div>

            {/* Logout */}
            {onLogout && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-purple-50 rounded-xl">
                <div>
                  <p className="font-medium text-slate-800">Sair da Conta</p>
                  <p className="text-sm text-slate-500">
                    Encerra sua sessão e retorna para a tela de login
                  </p>
                </div>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors"
                >
                  <LogOut size={18} />
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>

        {/* About */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden lg:col-span-2">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800">Sobre o Aplicativo</h3>
          </div>
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-200">
                <span className="text-2xl font-bold text-white">F</span>
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-800">FinanceApp</h4>
                <p className="text-slate-500 mb-2">Versão 2.0.0</p>
                <div className="flex items-center gap-2 text-sm">
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg font-medium">IndexedDB</span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg font-medium">React</span>
                  <span className="px-2 py-1 bg-cyan-100 text-cyan-700 rounded-lg font-medium">TypeScript</span>
                </div>
                <p className="text-sm text-slate-600 max-w-xl mt-4">
                  Um aplicativo moderno de gestão financeira pessoal para controlar seus gastos do dia a dia.
                  Agora com banco de dados IndexedDB para armazenamento robusto e persistente de todos os seus dados.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <h5 className="font-medium text-slate-800 mb-3">Funcionalidades:</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  'Dashboard interativo',
                  'Gestão de transações',
                  'Transações recorrentes',
                  'Gestão de contas',
                  'Gestão de cartões',
                  'Relatórios detalhados',
                  'Importação de dados CSV',
                  'Backup e restauração',
                  'Categorias personalizáveis',
                  'Banco de dados IndexedDB',
                  'Armazenamento local seguro',
                  'Sincronização automática',
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Check size={12} className="text-emerald-600" />
                    </div>
                    <span className="text-sm text-slate-600">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={resetForm} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
              </h2>
              <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-lg">
                <X size={24} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Type Toggle */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tipo</label>
                <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'expense' })}
                    className={cn(
                      'flex-1 py-2.5 rounded-lg font-medium transition-all',
                      formData.type === 'expense'
                        ? 'bg-red-500 text-white shadow-lg'
                        : 'text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    Despesa
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'income' })}
                    className={cn(
                      'flex-1 py-2.5 rounded-lg font-medium transition-all',
                      formData.type === 'income'
                        ? 'bg-emerald-500 text-white shadow-lg'
                        : 'text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    Receita
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Alimentação"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Ícone</label>
                <div className="grid grid-cols-7 gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 rounded-xl">
                  {availableIcons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon })}
                      className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center transition-all',
                        formData.icon === icon
                          ? 'bg-emerald-500 text-white shadow-lg'
                          : 'bg-white text-slate-600 hover:bg-slate-100'
                      )}
                    >
                      <DynamicIcon name={icon} size={18} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Cor</label>
                <div className="flex gap-2 flex-wrap">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={cn(
                        'w-10 h-10 rounded-xl transition-all',
                        formData.color === color && 'ring-2 ring-offset-2 ring-slate-400'
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-sm text-slate-500 mb-2">Prévia:</p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${formData.color}20` }}
                  >
                    <DynamicIcon name={formData.icon} size={24} style={{ color: formData.color }} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{formData.name || 'Nome da Categoria'}</p>
                    <p className="text-sm text-slate-500">
                      {formData.type === 'expense' ? 'Despesa' : 'Receita'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium shadow-lg shadow-emerald-200 hover:shadow-xl transition-all"
                >
                  {editingCategory ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowResetConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <RefreshCw size={24} className="text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Resetar para Padrão</h3>
                <p className="text-sm text-slate-500">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            <p className="text-slate-600 mb-6">
              Tem certeza que deseja resetar o banco de dados? Todos os seus dados serão removidos
              e substituídos pelas configurações padrão (contas, cartões e categorias iniciais).
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleResetData}
                className="flex-1 py-3 bg-amber-600 text-white rounded-xl font-medium hover:bg-amber-700 transition-colors"
              >
                Confirmar Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowClearConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertCircle size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Limpar Tudo</h3>
                <p className="text-sm text-slate-500">ATENÇÃO: Ação irreversível!</p>
              </div>
            </div>
            <p className="text-slate-600 mb-6">
              Tem certeza que deseja LIMPAR TODOS os dados? O banco de dados ficará completamente 
              vazio. Você precisará criar manualmente todas as categorias, contas e cartões novamente.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleClearData}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
              >
                Limpar Tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowDeleteConfirm(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Excluir Categoria</h3>
                <p className="text-sm text-slate-500">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            <p className="text-slate-600 mb-6">
              Tem certeza que deseja excluir esta categoria? Transações associadas a ela 
              não serão excluídas, mas podem ficar sem categoria.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
