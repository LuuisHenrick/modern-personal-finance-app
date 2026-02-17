import { useMemo, useState } from 'react';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO, startOfYear, endOfYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Transaction, Category } from '@/types';
import { cn } from '@/utils/cn';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Target, Receipt } from './Icons';

interface ReportsProps {
  transactions: Transaction[];
  categories: Category[];
}

export function Reports({ transactions, categories }: ReportsProps) {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedView, setSelectedView] = useState<'monthly' | 'yearly' | 'category'>('monthly');

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined) return '';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const yearStart = startOfYear(new Date(currentYear, 0, 1));
  const yearEnd = endOfYear(new Date(currentYear, 0, 1));

  // Transações do ano selecionado
  const yearTransactions = useMemo(() => {
    return transactions.filter((t) => {
      try {
        const date = parseISO(t.date);
        return isWithinInterval(date, { start: yearStart, end: yearEnd });
      } catch {
        return false;
      }
    });
  }, [transactions, yearStart, yearEnd]);

  // Dados mensais do ano
  const monthlyData = useMemo(() => {
    const months = [];
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentYear, i, 1);
      const start = startOfMonth(date);
      const end = endOfMonth(date);

      const monthTransactions = transactions.filter((t) => {
        try {
          const tDate = parseISO(t.date);
          return isWithinInterval(tDate, { start, end });
        } catch {
          return false;
        }
      });

      const income = monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expense = monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      const transactionCount = monthTransactions.length;

      months.push({
        name: format(date, 'MMM', { locale: ptBR }),
        fullName: format(date, 'MMMM', { locale: ptBR }),
        receitas: income,
        despesas: expense,
        saldo: income - expense,
        transactionCount,
      });
    }
    return months;
  }, [transactions, currentYear]);

  // Estatísticas do ano
  const yearStats = useMemo(() => {
    const totalIncome = yearTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = yearTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Calcula média considerando apenas meses com transações
    const monthsWithData = monthlyData.filter(m => m.transactionCount > 0).length || 1;
    const avgIncome = totalIncome / monthsWithData;
    const avgExpense = totalExpense / monthsWithData;

    return { 
      totalIncome, 
      totalExpense, 
      avgIncome, 
      avgExpense, 
      balance: totalIncome - totalExpense,
      transactionCount: yearTransactions.length,
      monthsWithData
    };
  }, [yearTransactions, monthlyData]);

  // Despesas por categoria
  const expensesByCategory = useMemo(() => {
    const grouped = yearTransactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([categoryId, amount]) => {
        const category = categories.find((c) => c.id === categoryId);
        return {
          name: category?.name || 'Sem categoria',
          value: amount,
          color: category?.color || '#6b7280',
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [yearTransactions, categories]);

  // Receitas por categoria
  const incomeByCategory = useMemo(() => {
    const grouped = yearTransactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => {
        acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([categoryId, amount]) => {
        const category = categories.find((c) => c.id === categoryId);
        return {
          name: category?.name || 'Sem categoria',
          value: amount,
          color: category?.color || '#6b7280',
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [yearTransactions, categories]);

  const totalExpenseValue = expensesByCategory.reduce((sum, e) => sum + e.value, 0);
  const totalIncomeValue = incomeByCategory.reduce((sum, i) => sum + i.value, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800">Relatórios</h1>
          <p className="text-slate-500 mt-1">Análise detalhada das suas finanças</p>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-xl p-1 shadow-sm border border-slate-100">
          <button
            onClick={() => setSelectedView('monthly')}
            className={cn(
              'px-4 py-2 rounded-lg font-medium transition-all text-sm',
              selectedView === 'monthly'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            Mensal
          </button>
          <button
            onClick={() => setSelectedView('yearly')}
            className={cn(
              'px-4 py-2 rounded-lg font-medium transition-all text-sm',
              selectedView === 'yearly'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            Anual
          </button>
          <button
            onClick={() => setSelectedView('category')}
            className={cn(
              'px-4 py-2 rounded-lg font-medium transition-all text-sm',
              selectedView === 'category'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            Por Categoria
          </button>
        </div>
      </div>

      {/* Year Navigation */}
      <div className="flex items-center justify-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <button
          onClick={() => setCurrentYear((y) => y - 1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ChevronLeft size={24} className="text-slate-600" />
        </button>
        <h2 className="text-xl font-bold text-slate-800 min-w-[100px] text-center">{currentYear}</h2>
        <button
          onClick={() => setCurrentYear((y) => y + 1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ChevronRight size={24} className="text-slate-600" />
        </button>
      </div>

      {/* Year Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <TrendingUp size={20} className="text-emerald-600" />
            </div>
            <span className="text-sm text-slate-500">Receitas Totais</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(yearStats.totalIncome)}</p>
          <p className="text-sm text-slate-400 mt-1">
            Média: {formatCurrency(yearStats.avgIncome)}/mês
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <TrendingDown size={20} className="text-red-500" />
            </div>
            <span className="text-sm text-slate-500">Despesas Totais</span>
          </div>
          <p className="text-2xl font-bold text-red-500">{formatCurrency(yearStats.totalExpense)}</p>
          <p className="text-sm text-slate-400 mt-1">
            Média: {formatCurrency(yearStats.avgExpense)}/mês
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center',
              yearStats.balance >= 0 ? 'bg-blue-100' : 'bg-red-100'
            )}>
              <Target size={20} className={yearStats.balance >= 0 ? 'text-blue-600' : 'text-red-500'} />
            </div>
            <span className="text-sm text-slate-500">Saldo do Ano</span>
          </div>
          <p className={cn(
            'text-2xl font-bold',
            yearStats.balance >= 0 ? 'text-blue-600' : 'text-red-500'
          )}>
            {formatCurrency(yearStats.balance)}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {yearStats.balance >= 0 ? 'Economia' : 'Déficit'}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Receipt size={20} className="text-purple-600" />
            </div>
            <span className="text-sm text-slate-500">Total de Transações</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">{yearStats.transactionCount}</p>
          <p className="text-sm text-slate-400 mt-1">
            em {yearStats.monthsWithData} meses
          </p>
        </div>
      </div>

      {/* Charts based on selected view */}
      {selectedView === 'monthly' && (
        <div className="space-y-6">
          {/* Monthly Evolution */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Evolução Mensal - {currentYear}</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorReceitas2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorDespesas2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                    }}
                    formatter={(value) => formatCurrency(value as number)}
                    labelFormatter={(label) => {
                      const month = monthlyData.find(m => m.name === label);
                      return month?.fullName || label;
                    }}
                  />
                  <Area type="monotone" dataKey="receitas" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorReceitas2)" name="Receitas" />
                  <Area type="monotone" dataKey="despesas" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorDespesas2)" name="Despesas" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-sm text-slate-600">Receitas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-sm text-slate-600">Despesas</span>
              </div>
            </div>
          </div>

          {/* Monthly Balance */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Saldo Mensal - {currentYear}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                    }}
                    formatter={(value) => formatCurrency(value as number)}
                    labelFormatter={(label) => {
                      const month = monthlyData.find(m => m.name === label);
                      return month?.fullName || label;
                    }}
                  />
                  <Bar
                    dataKey="saldo"
                    radius={[4, 4, 0, 0]}
                    name="Saldo"
                  >
                    {monthlyData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.saldo >= 0 ? '#10b981' : '#ef4444'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {selectedView === 'yearly' && (
        <div className="space-y-6">
          {/* Comparison Bar Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Receitas vs Despesas por Mês - {currentYear}</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                    }}
                    formatter={(value) => formatCurrency(value as number)}
                    labelFormatter={(label) => {
                      const month = monthlyData.find(m => m.name === label);
                      return month?.fullName || label;
                    }}
                  />
                  <Bar dataKey="receitas" fill="#10b981" radius={[4, 4, 0, 0]} name="Receitas" />
                  <Bar dataKey="despesas" fill="#ef4444" radius={[4, 4, 0, 0]} name="Despesas" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-sm text-slate-600">Receitas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-sm text-slate-600">Despesas</span>
              </div>
            </div>
          </div>

          {/* Monthly Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-800">Resumo por Mês - {currentYear}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Mês</th>
                    <th className="text-center px-6 py-3 text-sm font-medium text-slate-500">Transações</th>
                    <th className="text-right px-6 py-3 text-sm font-medium text-slate-500">Receitas</th>
                    <th className="text-right px-6 py-3 text-sm font-medium text-slate-500">Despesas</th>
                    <th className="text-right px-6 py-3 text-sm font-medium text-slate-500">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monthlyData.map((month, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-800 capitalize">{month.fullName}</td>
                      <td className="px-6 py-4 text-center text-slate-600">{month.transactionCount}</td>
                      <td className="px-6 py-4 text-right text-emerald-600">{formatCurrency(month.receitas)}</td>
                      <td className="px-6 py-4 text-right text-red-500">{formatCurrency(month.despesas)}</td>
                      <td className={cn(
                        'px-6 py-4 text-right font-semibold',
                        month.saldo >= 0 ? 'text-blue-600' : 'text-red-500'
                      )}>
                        {formatCurrency(month.saldo)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50 font-semibold">
                  <tr>
                    <td className="px-6 py-4 text-slate-800">Total</td>
                    <td className="px-6 py-4 text-center text-slate-600">{yearStats.transactionCount}</td>
                    <td className="px-6 py-4 text-right text-emerald-600">{formatCurrency(yearStats.totalIncome)}</td>
                    <td className="px-6 py-4 text-right text-red-500">{formatCurrency(yearStats.totalExpense)}</td>
                    <td className={cn(
                      'px-6 py-4 text-right',
                      yearStats.balance >= 0 ? 'text-blue-600' : 'text-red-500'
                    )}>
                      {formatCurrency(yearStats.balance)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedView === 'category' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Expenses by Category */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Despesas por Categoria - {currentYear}</h3>
            {expensesByCategory.length > 0 ? (
              <>
                <div className="h-64 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expensesByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {expensesByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {expensesByCategory.map((item, index) => {
                    const percentage = totalExpenseValue > 0 
                      ? ((item.value / totalExpenseValue) * 100).toFixed(1) 
                      : '0';
                    return (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-sm text-slate-600">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-slate-800">{formatCurrency(item.value)}</span>
                          <span className="text-xs text-slate-400 ml-2">({percentage}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-700">Total de Despesas:</span>
                    <span className="font-bold text-red-500">{formatCurrency(totalExpenseValue)}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400">
                Nenhuma despesa neste ano
              </div>
            )}
          </div>

          {/* Income by Category */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Receitas por Categoria - {currentYear}</h3>
            {incomeByCategory.length > 0 ? (
              <>
                <div className="h-64 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={incomeByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {incomeByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {incomeByCategory.map((item, index) => {
                    const percentage = totalIncomeValue > 0 
                      ? ((item.value / totalIncomeValue) * 100).toFixed(1)
                      : '0';
                    return (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-sm text-slate-600">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-slate-800">{formatCurrency(item.value)}</span>
                          <span className="text-xs text-slate-400 ml-2">({percentage}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-700">Total de Receitas:</span>
                    <span className="font-bold text-emerald-600">{formatCurrency(totalIncomeValue)}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400">
                Nenhuma receita neste ano
              </div>
            )}
          </div>

          {/* Top Categories Bar Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Top 10 Maiores Gastos por Categoria - {currentYear}</h3>
            {expensesByCategory.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={expensesByCategory.slice(0, 10)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={12} width={120} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                      }}
                      formatter={(value) => formatCurrency(value as number)}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} name="Valor">
                      {expensesByCategory.slice(0, 10).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-slate-400">
                Nenhuma despesa para exibir
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
