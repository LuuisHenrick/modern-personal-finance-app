import { useState, useMemo } from 'react';
import { format, parseISO, addMonths, subMonths, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { RecurringTransaction, Account, Card, Category, RecurrenceType } from '@/types';
import { cn } from '@/utils/cn';
import { v4 as uuidv4 } from 'uuid';
import {
  DynamicIcon,
  Plus,
  Trash2,
  Edit3,
  X,
  Repeat,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Building2,
  Undo2,
} from './Icons';

interface RecurringTransactionsProps {
  recurringTransactions: RecurringTransaction[];
  accounts: Account[];
  cards: Card[];
  categories: Category[];
  onAdd: (recurring: RecurringTransaction) => void;
  onUpdate: (recurring: RecurringTransaction) => void;
  onDelete: (id: string) => void;
  onConfirm: (recurringId: string, month: string, customDate?: string) => Promise<string | undefined>;
  onUnconfirm: (recurringId: string, month: string) => Promise<void>;
}

const recurrenceLabels: Record<RecurrenceType, string> = {
  daily: 'Diária',
  weekly: 'Semanal',
  monthly: 'Mensal',
  yearly: 'Anual',
};

export function RecurringTransactions({
  recurringTransactions,
  accounts,
  cards,
  categories,
  onAdd,
  onUpdate,
  onDelete,
  onConfirm,
  onUnconfirm,
}: RecurringTransactionsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransaction | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(startOfMonth(new Date()));
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedRecurring, setSelectedRecurring] = useState<RecurringTransaction | null>(null);
  const [confirmDate, setConfirmDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    categoryId: '',
    accountId: '',
    cardId: '',
    recurrence: 'monthly' as RecurrenceType,
    startDate: format(new Date(), 'yyyy-MM-dd'),
    dayOfMonth: new Date().getDate().toString(),
    isActive: true,
  });

  const currentMonthKey = format(selectedMonth, 'yyyy-MM');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Verificar status de cada recorrente para o mês selecionado
  const getRecurringStatus = (recurring: RecurringTransaction) => {
    const isConfirmed = recurring.confirmedMonths?.includes(currentMonthKey);
    const startDate = parseISO(recurring.startDate);
    const isActive = recurring.isActive;
    const hasStarted = startDate <= selectedMonth;

    return {
      isConfirmed,
      isActive,
      hasStarted,
      canConfirm: isActive && hasStarted && !isConfirmed,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const recurring: RecurringTransaction = {
      id: editingRecurring?.id || uuidv4(),
      description: formData.description,
      amount: parseFloat(formData.amount),
      type: formData.type,
      categoryId: formData.categoryId,
      accountId: formData.accountId || undefined,
      cardId: formData.cardId || undefined,
      recurrence: formData.recurrence,
      startDate: new Date(formData.startDate).toISOString(),
      dayOfMonth: parseInt(formData.dayOfMonth) || 1,
      isActive: formData.isActive,
      confirmedMonths: editingRecurring?.confirmedMonths || [],
    };

    if (editingRecurring) {
      onUpdate(recurring);
    } else {
      onAdd(recurring);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      description: '',
      amount: '',
      type: 'expense',
      categoryId: '',
      accountId: '',
      cardId: '',
      recurrence: 'monthly',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      dayOfMonth: new Date().getDate().toString(),
      isActive: true,
    });
    setEditingRecurring(null);
    setIsModalOpen(false);
  };

  const handleEdit = (recurring: RecurringTransaction) => {
    setFormData({
      description: recurring.description,
      amount: recurring.amount.toString(),
      type: recurring.type,
      categoryId: recurring.categoryId,
      accountId: recurring.accountId || '',
      cardId: recurring.cardId || '',
      recurrence: recurring.recurrence,
      startDate: format(parseISO(recurring.startDate), 'yyyy-MM-dd'),
      dayOfMonth: (recurring.dayOfMonth || 1).toString(),
      isActive: recurring.isActive,
    });
    setEditingRecurring(recurring);
    setIsModalOpen(true);
  };

  const toggleActive = (recurring: RecurringTransaction) => {
    onUpdate({ ...recurring, isActive: !recurring.isActive });
  };

  // Usando toggleActive para manter a funcionalidade
  void toggleActive;

  // Confirmação direta com um clique
  const handleQuickConfirm = async (recurring: RecurringTransaction) => {
    setConfirmingId(recurring.id);
    try {
      const day = recurring.dayOfMonth || 1;
      const [year, month] = currentMonthKey.split('-').map(Number);
      const confirmDate = new Date(year, month - 1, day).toISOString();
      await onConfirm(recurring.id, currentMonthKey, confirmDate);
    } catch (error) {
      console.error('Erro ao confirmar:', error);
    } finally {
      setConfirmingId(null);
    }
  };

  // Abre modal para escolher data (opcional)
  const handleConfirmClick = (recurring: RecurringTransaction) => {
    setSelectedRecurring(recurring);
    const day = recurring.dayOfMonth || 1;
    const [year, month] = currentMonthKey.split('-').map(Number);
    setConfirmDate(format(new Date(year, month - 1, day), 'yyyy-MM-dd'));
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    if (!selectedRecurring) return;
    setConfirmingId(selectedRecurring.id);
    try {
      await onConfirm(selectedRecurring.id, currentMonthKey, new Date(confirmDate).toISOString());
      setShowConfirmModal(false);
      setSelectedRecurring(null);
    } catch (error) {
      console.error('Erro ao confirmar:', error);
    } finally {
      setConfirmingId(null);
    }
  };

  const handleUnconfirm = async (recurring: RecurringTransaction) => {
    if (confirm(`Deseja desfazer o lançamento de "${recurring.description}" para ${format(selectedMonth, 'MMMM/yyyy', { locale: ptBR })}? A transação será removida e o saldo será revertido.`)) {
      setConfirmingId(recurring.id);
      try {
        await onUnconfirm(recurring.id, currentMonthKey);
      } catch (error) {
        console.error('Erro ao desfazer:', error);
      } finally {
        setConfirmingId(null);
      }
    }
  };

  const filteredCategories = categories.filter((c) => c.type === formData.type);

  // Separar por tipo e ordenar
  const incomeRecurrings = recurringTransactions
    .filter((r) => r.type === 'income')
    .sort((a, b) => a.description.localeCompare(b.description));
  const expenseRecurrings = recurringTransactions
    .filter((r) => r.type === 'expense')
    .sort((a, b) => a.description.localeCompare(b.description));

  // Calcular totais do mês
  const monthlyStats = useMemo(() => {
    const confirmedIncome = incomeRecurrings
      .filter((r) => r.confirmedMonths?.includes(currentMonthKey))
      .reduce((sum, r) => sum + r.amount, 0);
    
    const confirmedExpense = expenseRecurrings
      .filter((r) => r.confirmedMonths?.includes(currentMonthKey))
      .reduce((sum, r) => sum + r.amount, 0);
    
    const pendingIncome = incomeRecurrings
      .filter((r) => r.isActive && !r.confirmedMonths?.includes(currentMonthKey))
      .reduce((sum, r) => sum + r.amount, 0);
    
    const pendingExpense = expenseRecurrings
      .filter((r) => r.isActive && !r.confirmedMonths?.includes(currentMonthKey))
      .reduce((sum, r) => sum + r.amount, 0);

    return {
      confirmedIncome,
      confirmedExpense,
      pendingIncome,
      pendingExpense,
      confirmedBalance: confirmedIncome - confirmedExpense,
      pendingBalance: pendingIncome - pendingExpense,
    };
  }, [incomeRecurrings, expenseRecurrings, currentMonthKey]);

  const renderRecurringCard = (recurring: RecurringTransaction, isExpense: boolean) => {
    const category = categories.find((c) => c.id === recurring.categoryId);
    const account = accounts.find((a) => a.id === recurring.accountId);
    const card = cards.find((c) => c.id === recurring.cardId);
    const status = getRecurringStatus(recurring);
    const isProcessing = confirmingId === recurring.id;

    return (
      <div
        key={recurring.id}
        className={cn(
          'bg-white rounded-xl border p-4 transition-all duration-200',
          status.isConfirmed 
            ? 'border-emerald-200 bg-emerald-50/50' 
            : !status.isActive 
              ? 'border-slate-200 opacity-50' 
              : 'border-slate-200 hover:border-slate-300'
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                status.isConfirmed ? 'bg-emerald-100' : 'bg-slate-100'
              )}
              style={{ backgroundColor: status.isConfirmed ? undefined : `${category?.color}15` }}
            >
              {status.isConfirmed ? (
                <CheckCircle2 size={24} className="text-emerald-600" />
              ) : (
                <DynamicIcon
                  name={category?.icon || 'MoreHorizontal'}
                  size={24}
                  style={{ color: category?.color }}
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-slate-800 truncate">{recurring.description}</p>
                {status.isConfirmed && (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                    Confirmado
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <Repeat size={14} />
                  {recurrenceLabels[recurring.recurrence]}
                </span>
                {recurring.dayOfMonth && (
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    Dia {recurring.dayOfMonth}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                {account && (
                  <span className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    <Building2 size={12} />
                    {account.name}
                  </span>
                )}
                {card && (
                  <span className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    <CreditCard size={12} />
                    {card.name}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={cn(
              'text-lg font-bold',
              isExpense ? 'text-red-500' : 'text-emerald-600'
            )}>
              {isExpense ? '-' : '+'}{formatCurrency(recurring.amount)}
            </span>
            <div className="flex items-center gap-1">
              {status.isConfirmed ? (
                <button
                  onClick={() => handleUnconfirm(recurring)}
                  disabled={isProcessing}
                  className="flex items-center gap-1 px-3 py-1.5 bg-orange-100 text-orange-600 rounded-lg text-sm font-medium hover:bg-orange-200 transition-colors disabled:opacity-50"
                >
                  <Undo2 size={14} />
                  Desfazer
                </button>
              ) : status.canConfirm ? (
                <div className="flex items-center gap-1">
                  {/* Botão de confirmação rápida */}
                  <button
                    onClick={() => handleQuickConfirm(recurring)}
                    disabled={isProcessing}
                    title={`Confirmar com data ${recurring.dayOfMonth || 1}/${format(selectedMonth, 'MM/yyyy')}`}
                    className={cn(
                      'flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50',
                      isExpense 
                        ? 'bg-red-500 text-white hover:bg-red-600 shadow-md shadow-red-200' 
                        : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-200'
                    )}
                  >
                    {isProcessing ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Check size={14} />
                        {isExpense ? 'Pagar' : 'Receber'}
                      </>
                    )}
                  </button>
                  {/* Botão para escolher data */}
                  <button
                    onClick={() => handleConfirmClick(recurring)}
                    disabled={isProcessing}
                    title="Escolher outra data"
                    className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Calendar size={16} className="text-slate-400" />
                  </button>
                </div>
              ) : (
                <span className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-400 rounded-lg text-sm">
                  <Clock size={14} />
                  Pendente
                </span>
              )}
              <button
                onClick={() => handleEdit(recurring)}
                className="p-1.5 hover:bg-slate-100 rounded-lg"
              >
                <Edit3 size={16} className="text-slate-400" />
              </button>
              <button
                onClick={() => {
                  if (confirm(`Excluir "${recurring.description}"?`)) {
                    onDelete(recurring.id);
                  }
                }}
                className="p-1.5 hover:bg-red-50 rounded-lg"
              >
                <Trash2 size={16} className="text-red-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800">Transações Recorrentes</h1>
          <p className="text-slate-500 mt-1">Gerencie e confirme suas despesas e receitas fixas</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium shadow-lg shadow-emerald-200 hover:shadow-xl transition-all duration-200"
        >
          <Plus size={20} />
          Nova Recorrente
        </button>
      </div>

      {/* Month Navigator */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedMonth(subMonths(selectedMonth, 1))}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="text-center">
            <h2 className="text-xl font-bold text-slate-800 capitalize">
              {format(selectedMonth, 'MMMM yyyy', { locale: ptBR })}
            </h2>
            <p className="text-sm text-slate-500">
              Confirme os lançamentos do mês
            </p>
          </div>
          <button
            onClick={() => setSelectedMonth(addMonths(selectedMonth, 1))}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 size={24} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Receitas Confirmadas</p>
              <p className="text-xl font-bold text-emerald-600">{formatCurrency(monthlyStats.confirmedIncome)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <CheckCircle2 size={24} className="text-red-500" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Despesas Confirmadas</p>
              <p className="text-xl font-bold text-red-500">{formatCurrency(monthlyStats.confirmedExpense)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock size={24} className="text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Pendentes</p>
              <p className="text-xl font-bold text-amber-600">
                {formatCurrency(monthlyStats.pendingIncome - monthlyStats.pendingExpense)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              monthlyStats.confirmedBalance >= 0 ? 'bg-blue-100' : 'bg-red-100'
            )}>
              <Calendar size={24} className={monthlyStats.confirmedBalance >= 0 ? 'text-blue-600' : 'text-red-500'} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Saldo do Mês</p>
              <p className={cn(
                'text-xl font-bold',
                monthlyStats.confirmedBalance >= 0 ? 'text-blue-600' : 'text-red-500'
              )}>
                {formatCurrency(monthlyStats.confirmedBalance)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Recurrings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              Receitas Recorrentes
            </h3>
            <span className="text-sm text-slate-500">
              {incomeRecurrings.filter(r => r.confirmedMonths?.includes(currentMonthKey)).length}/{incomeRecurrings.length} confirmadas
            </span>
          </div>
          {incomeRecurrings.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
              <p className="text-slate-400">Nenhuma receita recorrente cadastrada</p>
            </div>
          ) : (
            <div className="space-y-3">
              {incomeRecurrings.map((recurring) => renderRecurringCard(recurring, false))}
            </div>
          )}
        </div>

        {/* Expense Recurrings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              Despesas Recorrentes
            </h3>
            <span className="text-sm text-slate-500">
              {expenseRecurrings.filter(r => r.confirmedMonths?.includes(currentMonthKey)).length}/{expenseRecurrings.length} confirmadas
            </span>
          </div>
          {expenseRecurrings.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
              <p className="text-slate-400">Nenhuma despesa recorrente cadastrada</p>
            </div>
          ) : (
            <div className="space-y-3">
              {expenseRecurrings.map((recurring) => renderRecurringCard(recurring, true))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Confirmação */}
      {showConfirmModal && selectedRecurring && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowConfirmModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Confirmar {selectedRecurring.type === 'expense' ? 'Pagamento' : 'Recebimento'}
            </h2>
            
            <div className="bg-slate-50 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-600">{selectedRecurring.description}</span>
                <span className={cn(
                  'font-bold',
                  selectedRecurring.type === 'expense' ? 'text-red-500' : 'text-emerald-600'
                )}>
                  {formatCurrency(selectedRecurring.amount)}
                </span>
              </div>
              <div className="text-sm text-slate-500">
                {accounts.find(a => a.id === selectedRecurring.accountId)?.name ||
                 cards.find(c => c.id === selectedRecurring.cardId)?.name ||
                 'Sem conta/cartão vinculado'}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Data do Lançamento
              </label>
              <input
                type="date"
                value={confirmDate}
                onChange={(e) => setConfirmDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
              <div className="flex items-start gap-2">
                <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  {selectedRecurring.type === 'expense' ? (
                    <>
                      Ao confirmar, será criada uma transação e o valor será{' '}
                      <strong>debitado</strong> da sua{' '}
                      {selectedRecurring.accountId ? 'conta' : 'fatura do cartão'}.
                    </>
                  ) : (
                    <>
                      Ao confirmar, será criada uma transação e o valor será{' '}
                      <strong>creditado</strong> na sua conta.
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmSubmit}
                disabled={confirmingId !== null}
                className={cn(
                  'flex-1 py-3 rounded-xl font-medium text-white transition-all disabled:opacity-50',
                  selectedRecurring.type === 'expense'
                    ? 'bg-gradient-to-r from-red-500 to-rose-600 shadow-lg shadow-red-200'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-600 shadow-lg shadow-emerald-200'
                )}
              >
                {confirmingId !== null ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processando...
                  </span>
                ) : (
                  selectedRecurring.type === 'expense' ? 'Confirmar Pagamento' : 'Confirmar Recebimento'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cadastro/Edição */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={resetForm} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingRecurring ? 'Editar Recorrente' : 'Nova Recorrente'}
              </h2>
              <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-lg">
                <X size={24} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Type Toggle */}
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'expense', categoryId: '' })}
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
                  onClick={() => setFormData({ ...formData, type: 'income', categoryId: '' })}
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

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Aluguel"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="0,00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Dia do Mês</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.dayOfMonth}
                    onChange={(e) => setFormData({ ...formData, dayOfMonth: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Selecione uma categoria</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Recorrência</label>
                <select
                  value={formData.recurrence}
                  onChange={(e) => setFormData({ ...formData, recurrence: e.target.value as RecurrenceType })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="daily">Diária</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensal</option>
                  <option value="yearly">Anual</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Data de Início</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Vincular a Conta ou Cartão
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={formData.accountId}
                    onChange={(e) => setFormData({ ...formData, accountId: e.target.value, cardId: '' })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Conta</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={formData.cardId}
                    onChange={(e) => setFormData({ ...formData, cardId: e.target.value, accountId: '' })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Cartão</option>
                    {cards.map((card) => (
                      <option key={card.id} value={card.id}>
                        {card.name}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  O saldo será atualizado automaticamente ao confirmar o lançamento
                </p>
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
                  {editingRecurring ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
