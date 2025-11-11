import React from 'react';
import { Card } from '@/data/tarotDeck';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

interface TarotCardProps {
  card: Card | null;
  position: 'Passado' | 'Presente' | 'Futuro';
  isRevealed: boolean;
  onReveal: () => void;
}

const TarotCard: React.FC<TarotCardProps> = ({ card, position, isRevealed, onReveal }) => {
  return (
    <div className="flex flex-col items-center space-y-3 w-full max-w-[200px] mx-auto">
      <h3 className="text-lg font-semibold text-primary-foreground bg-primary px-3 py-1 rounded-full shadow-md">
        {position}
      </h3>
      
      <div 
        className={cn(
          "card-slot w-full aspect-[2/3] h-auto transition-all duration-500",
          isRevealed && "revealed"
        )}
      >
        <div className="card-inner">
          {/* Verso da Carta */}
          <div className="card-back p-4 border-4 border-primary-foreground">
            <Sparkles className="w-12 h-12 text-primary-foreground opacity-70" />
          </div>

          {/* Frente da Carta */}
          <div className="card-face overflow-hidden border-4 border-primary-foreground">
            {card ? (
              isRevealed ? (
                <img
                  src={card.image}
                  alt={card.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback em caso de erro de carregamento de imagem
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x300?text=Tarot';
                  }}
                />
              ) : (
                <div 
                  className="w-full h-full bg-gray-200 flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
                  onClick={onReveal}
                >
                  <div className="text-center">
                    <Sparkles className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-xs text-gray-500">Toque para Revelar</p>
                  </div>
                </div>
              )
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <p className="text-sm text-gray-500">Carta Sorteada</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Nome da Carta (Visível apenas quando revelada) */}
      <p className={cn("text-center font-medium transition-opacity duration-500", isRevealed ? "opacity-100" : "opacity-0 h-0 overflow-hidden")}>
        {card?.name || '...'}
      </p>
      
      {/* Indicação de toque */}
      {!isRevealed && card && (
        <p className="text-xs text-muted-foreground animate-pulse">Toque para Revelar</p>
      )}
    </div>
  );
};

export default TarotCard;