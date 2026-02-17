import { Plus } from './Icons';

interface QuickAddButtonProps {
  onClick: () => void;
}

export function QuickAddButton({ onClick }: QuickAddButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-20 right-4 z-30 w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full shadow-lg shadow-emerald-300/50 flex items-center justify-center hover:shadow-xl hover:scale-105 transition-all duration-200 active:scale-95"
      aria-label="Adicionar nova transação"
    >
      <Plus size={28} className="text-white" strokeWidth={2.5} />
    </button>
  );
}
