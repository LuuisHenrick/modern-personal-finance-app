import { Card } from '@/types';
import { CreditCard } from './Icons';

interface CardsWidgetProps {
  cards: Card[];
  onViewAllClick?: () => void;
}

export function CardsWidget({ cards, onViewAllClick }: CardsWidgetProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-slate-100">
        <h3 className="text-sm font-bold text-slate-800">Cartões de Crédito</h3>
        {onViewAllClick && (
          <button
            onClick={onViewAllClick}
            className="text-xs text-emerald-600 hover:text-emerald-700 font-medium underline"
          >
            Ver todos
          </button>
        )}
      </div>
      
      <div className="space-y-4 flex-1 overflow-y-auto">
        {cards.length > 0 ? (
          cards.slice(0, 2).map((card) => {
            const usagePercentage = (card.usedLimit / card.limit) * 100;
            return (
              <div key={card.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard size={16} style={{ color: card.color }} />
                    <span className="text-sm font-semibold text-slate-800">
                      {card.name}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    •••• {card.lastDigits}
                  </span>
                </div>
                
                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(usagePercentage, 100)}%`,
                      backgroundColor: usagePercentage > 80 ? '#ef4444' : card.color,
                    }}
                  />
                </div>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {formatCurrency(card.usedLimit)} usado
                  </span>
                  <span className="text-slate-600 font-medium">
                    {formatCurrency(card.limit)} limite
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-slate-400 text-sm py-8">
            Nenhum cartão cadastrado
          </p>
        )}
      </div>
    </div>
  );
}
