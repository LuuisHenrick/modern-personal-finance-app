import { cn } from '@/utils/cn';
import {
  BarChart3,
  Receipt,
  Wallet,
  CreditCard,
  Settings,
} from './Icons';

type View = 'dashboard' | 'transactions' | 'accounts' | 'cards' | 'settings';

interface BottomNavProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

const navItems: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Início', icon: <BarChart3 size={22} /> },
  { id: 'transactions', label: 'Transações', icon: <Receipt size={22} /> },
  { id: 'accounts', label: 'Contas', icon: <Wallet size={22} /> },
  { id: 'cards', label: 'Cartões', icon: <CreditCard size={22} /> },
  { id: 'settings', label: 'Mais', icon: <Settings size={22} /> },
];

export function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 safe-area-inset-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all min-w-[64px]',
              currentView === item.id
                ? 'text-emerald-600'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            )}
            aria-label={item.label}
            aria-current={currentView === item.id ? 'page' : undefined}
          >
            <div className={cn(
              'transition-transform',
              currentView === item.id && 'scale-110'
            )}>
              {item.icon}
            </div>
            <span className={cn(
              'text-xs font-medium',
              currentView === item.id && 'font-semibold'
            )}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
