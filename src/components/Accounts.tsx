import { useState } from 'react';
import { Account } from '@/types';
import { cn } from '@/utils/cn';
import { v4 as uuidv4 } from 'uuid';
import {
  DynamicIcon,
  Plus,
  Trash2,
  Edit3,
  X,
} from './Icons';

interface AccountsProps {
  accounts: Account[];
  onAdd: (account: Account) => void;
  onUpdate: (account: Account) => void;
  onDelete: (id: string) => void;
}

const accountTypes = [
  { id: 'checking', label: 'Conta Corrente', icon: 'Building2' },
  { id: 'savings', label: 'Poupança', icon: 'PiggyBank' },
  { id: 'wallet', label: 'Carteira', icon: 'Wallet' },
  { id: 'investment', label: 'Investimento', icon: 'TrendingUp' },
] as const;

const colors = [
  '#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#6366f1',
];

export function Accounts({ accounts, onAdd, onUpdate, onDelete }: AccountsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'checking' as Account['type'],
    balance: '',
    color: colors[0],
    icon: 'Building2',
  });

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const account: Account = {
      id: editingAccount?.id || uuidv4(),
      name: formData.name,
      type: formData.type,
      balance: parseFloat(formData.balance),
      color: formData.color,
      icon: formData.icon,
    };

    if (editingAccount) {
      onUpdate(account);
    } else {
      onAdd(account);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'checking',
      balance: '',
      color: colors[0],
      icon: 'Building2',
    });
    setEditingAccount(null);
    setIsModalOpen(false);
  };

  const handleEdit = (account: Account) => {
    setFormData({
      name: account.name,
      type: account.type,
      balance: account.balance.toString(),
      color: account.color,
      icon: account.icon,
    });
    setEditingAccount(account);
    setIsModalOpen(true);
  };

  const handleTypeChange = (type: Account['type']) => {
    const accountType = accountTypes.find((t) => t.id === type);
    setFormData({
      ...formData,
      type,
      icon: accountType?.icon || 'Building2',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800">Contas</h1>
          <p className="text-slate-500 mt-1">Gerencie suas contas bancárias e carteiras</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium shadow-lg shadow-emerald-200 hover:shadow-xl transition-all duration-200"
        >
          <Plus size={20} />
          Nova Conta
        </button>
      </div>

      {/* Total Balance Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
        <p className="text-slate-400 text-sm mb-1">Saldo Total</p>
        <p className="text-3xl font-bold">{formatCurrency(totalBalance)}</p>
        <p className="text-slate-400 text-sm mt-4">
          {accounts.length} {accounts.length === 1 ? 'conta' : 'contas'}
        </p>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${account.color}20` }}
              >
                <DynamicIcon name={account.icon} size={28} style={{ color: account.color }} />
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleEdit(account)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Edit3 size={18} className="text-slate-400" />
                </button>
                <button
                  onClick={() => onDelete(account.id)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} className="text-red-400" />
                </button>
              </div>
            </div>
            <h3 className="font-semibold text-slate-800 mb-1">{account.name}</h3>
            <p className="text-sm text-slate-500 mb-3">
              {accountTypes.find((t) => t.id === account.type)?.label}
            </p>
            <p
              className={cn(
                'text-2xl font-bold',
                account.balance >= 0 ? 'text-slate-800' : 'text-red-500'
              )}
            >
              {formatCurrency(account.balance)}
            </p>
          </div>
        ))}

        {/* Add Account Card */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:border-emerald-500 hover:bg-emerald-50 transition-colors min-h-[180px]"
        >
          <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center">
            <Plus size={28} className="text-slate-400" />
          </div>
          <span className="font-medium text-slate-500">Adicionar Conta</span>
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={resetForm} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingAccount ? 'Editar Conta' : 'Nova Conta'}
              </h2>
              <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-lg">
                <X size={24} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Conta Corrente Itaú"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Conta</label>
                <div className="grid grid-cols-2 gap-2">
                  {accountTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleTypeChange(type.id)}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl border-2 transition-all',
                        formData.type === type.id
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-slate-200 hover:border-slate-300'
                      )}
                    >
                      <DynamicIcon name={type.icon} size={20} className="text-slate-600" />
                      <span className="text-sm font-medium text-slate-700">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Saldo Atual</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="0,00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Cor</label>
                <div className="flex gap-2 flex-wrap">
                  {colors.map((color) => (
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
                  {editingAccount ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
