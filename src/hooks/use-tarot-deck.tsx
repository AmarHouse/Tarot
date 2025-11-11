import React, { useState, useCallback } from 'react';
import { Card, tarotDeck } from '@/data/tarotDeck';

interface TarotDeckContextType {
  deck: Card[];
  updateCardImage: (cardId: string, newImageUrl: string) => void;
}

const TarotDeckContext = React.createContext<TarotDeckContextType | undefined>(undefined);

export const TarotDeckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Inicializa o estado com o baralho padrão
  const [deck, setDeck] = useState<Card[]>(tarotDeck);

  // Função para atualizar a URL de uma carta específica
  const updateCardImage = useCallback((cardId: string, newImageUrl: string) => {
    setDeck(prevDeck => 
      prevDeck.map(card => 
        card.id === cardId ? { ...card, image: newImageUrl } : card
      )
    );
  }, []);

  return (
    <TarotDeckContext.Provider value={{ deck, updateCardImage }}>
      {children}
    </TarotDeckContext.Provider>
  );
};

export const useTarotDeck = () => {
  const context = React.useContext(TarotDeckContext);
  if (context === undefined) {
    throw new Error('useTarotDeck must be used within a TarotDeckProvider');
  }
  return context;
};