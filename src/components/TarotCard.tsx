import React from 'react';
import { Card } from '@/data/tarotDeck';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

interface TarotCardProps {
  card: Card | null;
  position: 'Passado' | 'Presente' | 'Futuro';
  isRevealed: boolean;
  isCurrentlyRevealing?: boolean;
}

const TarotCard: React.FC<TarotCardProps> = ({ card, position, isRevealed, isCurrentlyRevealing }) => {
  return (
    <div className="flex flex-col items-center space-y-3 w-full max-w-[200px] mx-auto">
      <h3 className={cn(
        "text-lg font-semibold px-3 py-1 rounded-full shadow-md transition-all duration-300",
        isCurrentlyRevealing ? "bg-yellow-500 text-white animate-pulse scale-110" : "text-primary-foreground bg-primary"
      )}>
        {position}
      </h3>
      
      <div 
        className={cn(
          "card-slot w-full aspect-[2/3] h-auto transition-all duration-500",
          isRevealed && "revealed",
          isCurrentlyRevealing && "scale-105"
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
              <img
                src={card.image}
                alt={card.name}
                className="w-full h-full object-cover"
              />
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
    </div>
  );
};

export default TarotCard;