import { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Transaction, Account, Card, Category } from '@/types';
import { cn } from '@/utils/cn';
import { DynamicIcon } from './Icons';
import { SummaryCard } from './SummaryCard';
import { AccountsWidget } from './AccountsWidget';
import { CardsWidget } from './CardsWidget';

interface DashboardProps {
  transactions: Transaction[];
  accounts: Account[];
  cards: Card[];
  categories: Category[];
  onAccountsClick?: () => void;
  onCardsClick?: () => void;
}

export function Dashboard({ transactions, accounts, cards, categories, onAccountsClick, onCardsClick }: DashboardProps) {
  const currentMonth = new Date();
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  // Monthly stats
  const stats = useMemo(() => {
    const currentMonthTransactions = transactions.filter(t => {
      try {
        const date = parseISO(t.date);
        return isWithinInterval(date, { start: monthStart, end: monthEnd });
      } catch {
        return false;
      }
    });

    const totalIncome = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;
    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
    const transactionCount = currentMonthTransactions.length;

    return { totalIncome, totalExpense, balance, totalBalance, transactionCount };
  }, [transactions, accounts, monthStart, monthEnd]);

  // Category expenses
  const expensesByCategory = useMemo(() => {
    const currentMonthExpenses = transactions.filter(t => {
      try {
        const date = parseISO(t.date);
        return t.type === 'expense' && isWithinInterval(date, { start: monthStart, end: monthEnd });
      } catch {
        return false;
      }
    });

    const grouped = currentMonthExpenses.reduce((acc, t) => {
      acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([categoryId, amount]) => {
        const category = categories.find(c => c.id === categoryId);
        return {
          name: category?.name || 'Sem categoria',
          value: amount,
          color: category?.color || '#6b7280',
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Top 5
  }, [transactions, categories, monthStart, monthEnd]);

  // Monthly trend (last 30 days)
  const dailyTrend = useMemo(() => {
    const days = [];
    const now = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = format(date, 'yyyy-MM-dd');

      const dayTransactions = transactions.filter(t => {
        try {
          return format(parseISO(t.date), 'yyyy-MM-dd') === dateStr;
        } catch {
          return false;
        }
      });

      const expense = dayTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      days.push({
        name: format(date, 'dd/MM'),
        despesas: expense,
      });
    }
    return days;
  }, [transactions]);

  // Recent transactions
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined) return '';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const totalExpenseValue = expensesByCategory.reduce((sum, e) => sum + e.value, 0);

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <SummaryCard
        totalBalance={stats.totalBalance}
        monthlyIncome={stats.totalIncome}
        monthlyExpense={stats.totalExpense}
        monthlyBalance={stats.balance}
      />

      {/* Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Spending Trend */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Tendência de Gastos</h3>
            <span className="text-xs text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer">
              Ver mais
            </span>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend}>
                <defs>
                  <linearGradient id="colorDespesasTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  interval="preserveStartEnd"
                  tickCount={4}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value) => formatCurrency(value as number)}
                />
                <Area
                  type="monotone"
                  dataKey="despesas"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorDespesasTrend)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Por Categoria</h3>
            <span className="text-xs text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer">
              Detalhes
            </span>
          </div>
          {expensesByCategory.length > 0 ? (
            <div className="h-44 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(value as number)}
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-44 flex items-center justify-center text-slate-400 text-xs">
              Nenhuma despesa
            </div>
          )}
        </div>

        {/* Accounts Widget */}
        <AccountsWidget accounts={accounts} onManageClick={onAccountsClick} />

        {/* Cards Widget - Span 2 columns on larger screens */}
        <div className="sm:col-span-2 lg:col-span-1">
          <CardsWidget cards={cards} onViewAllClick={onCardsClick} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden">
        <div className="px-5 py-4 bg-slate-50 border-b-2 border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Transações Recentes</h3>
          <span className="text-xs text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer underline">
            Ver todas
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {recentTransactions.length > 0 ? (
            recentTransactions.map((transaction) => {
              const category = categories.find(c => c.id === transaction.categoryId);
              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center border-2 border-slate-100"
                      style={{ backgroundColor: `${category?.color}15` }}
                    >
                      <DynamicIcon
                        name={category?.icon || 'MoreHorizontal'}
                        size={20}
                        style={{ color: category?.color }}
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">
                        {transaction.description}
                      </p>
                      <p className="text-xs text-slate-500">
                        {format(parseISO(transaction.date), "dd/MM/yyyy • ", { locale: ptBR })}
                        {category?.name || 'Sem categoria'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'text-sm font-bold',
                      transaction.type === 'income' ? 'text-emerald-600' : 'text-red-500'
                    )}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-400 text-sm">
              Nenhuma transação registrada
            </div>
          )}
        </div>
      </div>

      {/* Category List */}
      {expensesByCategory.length > 0 && (
        <div className="bg-white rounded-2xl border-2 border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Top 5 Categorias do Mês</h3>
          <div className="space-y-3">
            {expensesByCategory.map((item, index) => {
              const percentage = totalExpenseValue > 0
                ? ((item.value / totalExpenseValue) * 100).toFixed(1)
                : '0';
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-slate-700">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-slate-800">
                        {formatCurrency(item.value)}
                      </span>
                      <span className="text-xs text-slate-500 ml-2">({percentage}%)</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
