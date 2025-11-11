import React from 'react';
import { Card } from '@/data/tarotDeck';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';
import { useTarotDeck } from '@/hooks/use-tarot-deck';

interface TarotCardProps {
  card: Card | null;
  position: 'Passado' | 'Presente' | 'Futuro';
  isRevealed: boolean;
  onReveal: () => void;
}

const TarotCard: React.FC<TarotCardProps> = ({ card, position, isRevealed, onReveal }) => {
  const { cardBackImage } = useTarotDeck();
  
  console.log('DEBUG TarotCard:', { 
    position, 
    cardName: card?.name, 
    isRevealed, 
    hasCard: !!card 
  });

  return (
    <div className="flex flex-col items-center space-y-3 w-full max-w-[200px] mx-auto">
      <h3 className="text-lg font-semibold text-primary bg-primary text-primary-foreground px-3 py-1 rounded-full shadow-md">
        {position}
      </h3>
      
      <div 
        className={cn(
          "card-slot w-full aspect-[2/3] h-auto transition-all duration-500 cursor-pointer",
          isRevealed && "revealed"
        )}
        onClick={() => {
          console.log('DEBUG: Card clicked', position, card?.name);
          onReveal();
        }}
      >
        <div className="card-inner relative w-full h-64 sm:h-72">
          {/* Verso da Carta */}
          <div className="card-back absolute inset-0 border-4 border-primary-foreground rounded-lg bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center overflow-hidden">
            {cardBackImage ? (
              <img
                src={cardBackImage}
                alt="Verso da Carta"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback em caso de erro de carregamento de imagem
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x300?text=Verso+Tarot';
                }}
              />
            ) : (
              <Sparkles className="w-12 h-12 text-primary-foreground opacity-70 animate-pulse" />
            )}
          </div>

          {/* Frente da Carta */}
          <div className="card-face absolute inset-0 overflow-hidden border-4 border-primary-foreground rounded-lg bg-white">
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
                <div className="w-full h-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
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
      <p className={cn("text-center font-medium transition-opacity duration-500 min-h-6", isRevealed ? "opacity-100" : "opacity-0")}>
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