import { Account } from '@/types';
import { cn } from '@/utils/cn';
import { DynamicIcon } from './Icons';

interface AccountsWidgetProps {
  accounts: Account[];
  onManageClick?: () => void;
}

export function AccountsWidget({ accounts, onManageClick }: AccountsWidgetProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-slate-100">
        <h3 className="text-sm font-bold text-slate-800">Minhas Contas</h3>
        {onManageClick && (
          <button
            onClick={onManageClick}
            className="text-xs text-emerald-600 hover:text-emerald-700 font-medium underline"
          >
            Gerenciar
          </button>
        )}
      </div>
      
      <div className="space-y-3 flex-1 overflow-y-auto">
        {accounts.length > 0 ? (
          accounts.slice(0, 3).map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${account.color}15` }}
                >
                  <DynamicIcon
                    name={account.icon}
                    size={20}
                    style={{ color: account.color }}
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {account.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {account.type === 'checking' && 'Conta Corrente'}
                    {account.type === 'savings' && 'Poupança'}
                    {account.type === 'wallet' && 'Carteira'}
                    {account.type === 'investment' && 'Investimento'}
                  </p>
                </div>
              </div>
              <p
                className={cn(
                  'text-sm font-bold',
                  account.balance >= 0 ? 'text-slate-800' : 'text-red-500'
                )}
              >
                {formatCurrency(account.balance)}
              </p>
            </div>
          ))
        ) : (
          <p className="text-center text-slate-400 text-sm py-8">
            Nenhuma conta cadastrada
          </p>
        )}
      </div>
    </div>
  );
}
