import { useState } from 'react';
import { Card, Account } from '@/types';
import { cn } from '@/utils/cn';
import { v4 as uuidv4 } from 'uuid';
import {
  Plus,
  Trash2,
  Edit3,
  X,
  CreditCard,
} from './Icons';

interface CardsProps {
  cards: Card[];
  accounts: Account[];
  onAdd: (card: Card) => void;
  onUpdate: (card: Card) => void;
  onDelete: (id: string) => void;
}

const colors = [
  '#8b5cf6', '#f97316', '#3b82f6', '#10b981', '#ec4899', '#14b8a6', '#f59e0b', '#6366f1', '#000000',
];

export function Cards({ cards, accounts, onAdd, onUpdate, onDelete }: CardsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'credit' as Card['type'],
    lastDigits: '',
    limit: '',
    usedLimit: '',
    closingDay: '15',
    dueDay: '22',
    color: colors[0],
    accountId: '',
  });

  const totalLimit = cards.reduce((sum, c) => sum + c.limit, 0);
  const totalUsed = cards.reduce((sum, c) => sum + c.usedLimit, 0);
  const availableCredit = totalLimit - totalUsed;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const card: Card = {
      id: editingCard?.id || uuidv4(),
      name: formData.name,
      type: formData.type,
      lastDigits: formData.lastDigits,
      limit: parseFloat(formData.limit),
      usedLimit: parseFloat(formData.usedLimit) || 0,
      closingDay: parseInt(formData.closingDay),
      dueDay: parseInt(formData.dueDay),
      color: formData.color,
      accountId: formData.accountId || undefined,
    };

    if (editingCard) {
      onUpdate(card);
    } else {
      onAdd(card);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'credit',
      lastDigits: '',
      limit: '',
      usedLimit: '',
      closingDay: '15',
      dueDay: '22',
      color: colors[0],
      accountId: '',
    });
    setEditingCard(null);
    setIsModalOpen(false);
  };

  const handleEdit = (card: Card) => {
    setFormData({
      name: card.name,
      type: card.type,
      lastDigits: card.lastDigits,
      limit: card.limit.toString(),
      usedLimit: card.usedLimit.toString(),
      closingDay: card.closingDay.toString(),
      dueDay: card.dueDay.toString(),
      color: card.color,
      accountId: card.accountId || '',
    });
    setEditingCard(card);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800">Cartões</h1>
          <p className="text-slate-500 mt-1">Gerencie seus cartões de crédito e débito</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium shadow-lg shadow-emerald-200 hover:shadow-xl transition-all duration-200"
        >
          <Plus size={20} />
          Novo Cartão
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 mb-1">Limite Total</p>
          <p className="text-2xl font-bold text-slate-800">{formatCurrency(totalLimit)}</p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 mb-1">Utilizado</p>
          <p className="text-2xl font-bold text-red-500">{formatCurrency(totalUsed)}</p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 mb-1">Disponível</p>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(availableCredit)}</p>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card) => {
          const usagePercentage = (card.usedLimit / card.limit) * 100;
          const account = accounts.find((a) => a.id === card.accountId);

          return (
            <div
              key={card.id}
              className="relative rounded-2xl overflow-hidden shadow-lg"
              style={{ backgroundColor: card.color }}
            >
              {/* Card Design */}
              <div className="p-6 text-white">
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <p className="text-white/70 text-sm">{card.type === 'credit' ? 'Crédito' : 'Débito'}</p>
                    <h3 className="text-xl font-bold">{card.name}</h3>
                  </div>
                  <CreditCard size={32} className="text-white/80" />
                </div>

                <p className="text-2xl font-mono tracking-widest mb-6">
                  •••• •••• •••• {card.lastDigits}
                </p>

                <div className="flex justify-between text-sm">
                  <div>
                    <p className="text-white/60">Fechamento</p>
                    <p className="font-semibold">Dia {card.closingDay}</p>
                  </div>
                  <div>
                    <p className="text-white/60">Vencimento</p>
                    <p className="font-semibold">Dia {card.dueDay}</p>
                  </div>
                  {account && (
                    <div>
                      <p className="text-white/60">Conta</p>
                      <p className="font-semibold">{account.name}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Usage Info */}
              <div className="bg-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-500">Limite utilizado</span>
                  <span className="text-sm font-semibold text-slate-700">
                    {usagePercentage.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(usagePercentage, 100)}%`,
                      backgroundColor: usagePercentage > 80 ? '#ef4444' : card.color,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Usado</p>
                    <p className="font-semibold text-red-500">{formatCurrency(card.usedLimit)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Disponível</p>
                    <p className="font-semibold text-emerald-600">
                      {formatCurrency(card.limit - card.usedLimit)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => handleEdit(card)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Edit3 size={18} className="text-slate-400" />
                  </button>
                  <button
                    onClick={() => onDelete(card.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} className="text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Card Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:border-emerald-500 hover:bg-emerald-50 transition-colors min-h-[320px]"
        >
          <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center">
            <Plus size={28} className="text-slate-400" />
          </div>
          <span className="font-medium text-slate-500">Adicionar Cartão</span>
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={resetForm} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingCard ? 'Editar Cartão' : 'Novo Cartão'}
              </h2>
              <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-lg">
                <X size={24} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Cartão</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Nubank"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tipo</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'credit' })}
                    className={cn(
                      'flex-1 py-2.5 rounded-xl font-medium transition-all border-2',
                      formData.type === 'credit'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 text-slate-600'
                    )}
                  >
                    Crédito
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'debit' })}
                    className={cn(
                      'flex-1 py-2.5 rounded-xl font-medium transition-all border-2',
                      formData.type === 'debit'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 text-slate-600'
                    )}
                  >
                    Débito
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Últimos 4 dígitos
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  pattern="[0-9]{4}"
                  value={formData.lastDigits}
                  onChange={(e) => setFormData({ ...formData, lastDigits: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="0000"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Limite</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    value={formData.limit}
                    onChange={(e) => setFormData({ ...formData, limit: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="0,00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Usado</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.usedLimit}
                    onChange={(e) => setFormData({ ...formData, usedLimit: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="0,00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Dia do Fechamento
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="31"
                    value={formData.closingDay}
                    onChange={(e) => setFormData({ ...formData, closingDay: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Dia do Vencimento
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="31"
                    value={formData.dueDay}
                    onChange={(e) => setFormData({ ...formData, dueDay: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Conta Vinculada (opcional)
                </label>
                <select
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Nenhuma</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Cor do Cartão</label>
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
                  {editingCard ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
