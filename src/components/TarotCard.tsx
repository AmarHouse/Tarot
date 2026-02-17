import React from 'react';
import { Card } from '@/data/tarotDeck';
import { cn } from '@/lib/utils';
import { Sparkles, Eye } from 'lucide-react';
import { useTarotDeck } from '@/hooks/use-tarot-deck';
import { motion } from 'framer-motion';

interface TarotCardProps {
  card: Card | null;
  position: 'Passado' | 'Presente' | 'Futuro';
  isRevealed: boolean;
  onReveal: () => void;
}

const TarotCard: React.FC<TarotCardProps> = ({ card, position, isRevealed, onReveal }) => {
  const { cardBackImage } = useTarotDeck();

  return (
    <motion.div 
      className="flex flex-col items-center space-y-2 sm:space-y-3 w-full max-w-[180px] sm:max-w-[200px] mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Badge de posição */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <h3 className="text-base sm:text-lg font-serif font-semibold text-primary-foreground bg-primary px-3 py-0.5 sm:px-4 sm:py-1 rounded-full shadow-md border border-primary/50">
          {position}
        </h3>
      </motion.div>

      {/* Container da carta com perspectiva 3D */}
      <motion.div 
        className={cn(
          "card-slot w-full aspect-[2/3] h-auto transition-all duration-500 cursor-pointer",
          isRevealed && "revealed"
        )}
        onClick={onReveal}
        whileHover={!isRevealed ? { scale: 1.02 } : {}}
        whileTap={!isRevealed ? { scale: 0.98 } : {}}
        role="button"
        aria-label={isRevealed ? `Carta revelada: ${card?.name}` : `Toque para revelar a carta do ${position}`}
        aria-pressed={isRevealed}
      >
        <div className="card-inner relative w-full h-56 sm:h-72">
          {/* Verso da Carta */}
          <div className="card-back absolute inset-0 border-4 border-primary/50 rounded-lg bg-secondary flex items-center justify-center overflow-hidden">
            {cardBackImage ? (
              <motion.img 
                src={cardBackImage} 
                alt="Verso da Carta" 
                className="w-full h-full object-cover"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x300/1e1b4b/facc15?text=Verso+Tarot';
                }}
              />
            ) : (
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <Sparkles className="w-10 h-10 sm:w-12 sm:h-12 text-primary opacity-70" />
              </motion.div>
            )}
            
            {/* Overlay de "toque para revelar" */}
            {!isRevealed && card && (
              <motion.div 
                className="absolute inset-0 bg-black/40 flex items-center justify-center"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-center"
                >
                  <Eye className="w-8 h-8 text-white mx-auto mb-1" />
                  <span className="text-white text-xs font-medium">Revelar</span>
                </motion.div>
              </motion.div>
            )}
          </div>

          {/* Frente da Carta */}
          <div className="card-face absolute inset-0 overflow-hidden border-4 border-primary rounded-lg bg-white">
            {card ? (
              isRevealed ? (
                <motion.div
                  className="w-full h-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <img 
                    src={card.image} 
                    alt={card.name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x300/1e1b4b/facc15?text=Tarot';
                    }}
                  />
                  {/* Brilho de revelação */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent"
                    initial={{ x: '-100%', y: '-100%' }}
                    animate={{ x: '100%', y: '100%' }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </motion.div>
              ) : (
                <div className="w-full h-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                  <div className="text-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    >
                      <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-primary mx-auto mb-1 sm:mb-2" />
                    </motion.div>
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
      </motion.div>

      {/* Nome da Carta */}
      <motion.p 
        className={cn(
          "text-sm sm:text-base text-center font-serif font-medium transition-opacity duration-500 min-h-5 text-primary",
          isRevealed ? "opacity-100" : "opacity-0"
        )}
        initial={false}
        animate={{ opacity: isRevealed ? 1 : 0 }}
      >
        {card?.name || '...'}
      </motion.p>

      {/* Indicação de toque */}
      {!isRevealed && card && (
        <motion.p 
          className="text-xs text-muted-foreground"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Toque para Revelar
        </motion.p>
      )}
    </motion.div>
  );
};

export default TarotCard;