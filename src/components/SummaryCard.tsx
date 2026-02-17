import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface SummaryCardProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyBalance: number;
}

export function SummaryCard({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  monthlyBalance,
}: SummaryCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const currentMonth = format(new Date(), "MMMM 'de' yyyy", { locale: ptBR });

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-900 p-6 shadow-sm">
      <div className="text-center mb-5">
        <p className="text-sm text-slate-500 capitalize mb-2">{currentMonth}</p>
        <p className="text-4xl font-bold text-slate-900 mb-1">
          {formatCurrency(totalBalance)}
        </p>
        <p className="text-xs text-slate-500">Saldo Total Disponível</p>
      </div>
      
      <div className="flex justify-around pt-4 border-t-2 border-slate-200">
        <div className="text-center">
          <p className="text-lg font-bold text-emerald-600">
            {formatCurrency(monthlyIncome)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Receitas</p>
        </div>
        
        <div className="w-px bg-slate-200"></div>
        
        <div className="text-center">
          <p className="text-lg font-bold text-red-500">
            {formatCurrency(monthlyExpense)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Despesas</p>
        </div>
        
        <div className="w-px bg-slate-200"></div>
        
        <div className="text-center">
          <p className={`text-lg font-bold ${monthlyBalance >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {monthlyBalance >= 0 ? '+' : ''}{formatCurrency(monthlyBalance)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Saldo Mês</p>
        </div>
      </div>
    </div>
  );
}
