import { Menu, Bell } from './Icons';

interface AppBarProps {
  onMenuClick: () => void;
}

export function AppBar({ onMenuClick }: AppBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-xl hover:bg-slate-100 transition-colors"
          aria-label="Abrir menu"
        >
          <Menu size={24} className="text-slate-700" />
        </button>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm">
            <span className="text-white text-lg font-bold">F</span>
          </div>
          <h1 className="text-lg font-bold text-slate-800">FinanceApp</h1>
        </div>
        
        <button
          className="p-2 -mr-2 rounded-xl hover:bg-slate-100 transition-colors relative"
          aria-label="Notificações"
        >
          <Bell size={24} className="text-slate-700" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full"></span>
        </button>
      </div>
    </header>
  );
}
