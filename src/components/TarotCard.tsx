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
    <div className="flex flex-col items-center space-y-2 sm:space-y-3 w-full max-w-[180px] sm:max-w-[200px] mx-auto"> {/* Reduzindo max-width em mobile */}
      {/* Usando bg-primary (dourado) e text-primary-foreground (escuro) para alto contraste */}
      <h3 className="text-base sm:text-lg font-serif font-semibold text-primary-foreground bg-primary px-3 py-0.5 sm:px-4 sm:py-1 rounded-full shadow-md border border-primary/50">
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
        <div className="card-inner relative w-full h-56 sm:h-72"> {/* Altura ajustada para mobile */}
          {/* Verso da Carta */}
          <div className="card-back absolute inset-0 border-4 border-primary/50 rounded-lg bg-secondary flex items-center justify-center overflow-hidden">
            {cardBackImage ? (
              <img
                src={cardBackImage}
                alt="Verso da Carta"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback em caso de erro de carregamento de imagem
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x300/1e1b4b/facc15?text=Verso+Tarot';
                }}
              />
            ) : (
              <Sparkles className="w-10 h-10 sm:w-12 sm:h-12 text-primary opacity-70 animate-pulse" />
            )}
          </div>

          {/* Frente da Carta */}
          <div className="card-face absolute inset-0 overflow-hidden border-4 border-primary rounded-lg bg-white">
            {card ? (
              isRevealed ? (
                <img
                  src={card.image}
                  alt={card.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback em caso de erro de carregamento de imagem
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x300/1e1b4b/facc15?text=Tarot';
                  }}
                />
              ) : (
                <div className="w-full h-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                  <div className="text-center">
                    <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-primary mx-auto mb-1 sm:mb-2" />
                    <p className="text-xs text-primary">Toque para Revelar</p>
                  </div>
                </div>
              )
            ) : (
              <div className="w-full h-full bg-secondary flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Carta Sorteada</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Nome da Carta (Visível apenas quando revelada) */}
      <p className={cn("text-sm sm:text-base text-center font-serif font-medium transition-opacity duration-500 min-h-5 text-primary", isRevealed ? "opacity-100" : "opacity-0")}>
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