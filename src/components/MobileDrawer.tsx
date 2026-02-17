import { useEffect } from 'react';
import { cn } from '@/utils/cn';
import {
  BarChart3,
  Receipt,
  Repeat,
  Wallet,
  CreditCard,
  Upload,
  Settings,
  X,
  CircleDollarSign,
  Book,
} from './Icons';

type View = 'dashboard' | 'transactions' | 'recurring' | 'accounts' | 'cards' | 'reports' | 'import' | 'settings' | 'manual';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: View;
  onViewChange: (view: View) => void;
}

const navItems: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={20} /> },
  { id: 'transactions', label: 'Transações', icon: <Receipt size={20} /> },
  { id: 'recurring', label: 'Recorrentes', icon: <Repeat size={20} /> },
  { id: 'accounts', label: 'Contas', icon: <Wallet size={20} /> },
  { id: 'cards', label: 'Cartões', icon: <CreditCard size={20} /> },
  { id: 'reports', label: 'Relatórios', icon: <BarChart3 size={20} /> },
  { id: 'import', label: 'Importar', icon: <Upload size={20} /> },
  { id: 'settings', label: 'Configurações', icon: <Settings size={20} /> },
  { id: 'manual', label: 'Manual', icon: <Book size={20} /> },
];

export function MobileDrawer({ isOpen, onClose, currentView, onViewChange }: MobileDrawerProps) {
  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-80 max-w-[85vw] bg-white transform transition-transform duration-300 ease-out shadow-2xl',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Menu de navegação"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-200">
                <CircleDollarSign size={22} className="text-white" />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">FinanceApp</h2>
                <p className="text-xs text-slate-500">Gestão Financeira</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Fechar menu"
            >
              <X size={20} className="text-slate-500" />
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="px-3 py-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 120px)' }}>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    onViewChange(item.id);
                    onClose();
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                    currentView === item.id
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 bg-white">
          <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500 mb-1">Versão Beta</p>
            <p className="text-sm font-medium text-slate-700">v1.0.0</p>
          </div>
        </div>
      </aside>
    </>
  );
}
