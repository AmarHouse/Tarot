import React, { useState, useCallback } from 'react';
import { Card, tarotDeck, cardBackImage as initialCardBackImage } from '@/data/tarotDeck';

interface TarotDeckContextType {
  deck: Card[];
  cardBackImage: string;
  updateCardImage: (cardId: string, newImageUrl: string) => void;
  updateCardBackImage: (newImageUrl: string) => void;
}

const TarotDeckContext = React.createContext<TarotDeckContextType | undefined>(undefined);

export const TarotDeckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Inicializa o estado com o baralho padrão
  const [deck, setDeck] = useState<Card[]>(tarotDeck);
  const [cardBackImage, setCardBackImage] = useState<string>(initialCardBackImage);

  // Função para atualizar a URL de uma carta específica
  const updateCardImage = useCallback((cardId: string, newImageUrl: string) => {
    setDeck(prevDeck => 
      prevDeck.map(card => 
        card.id === cardId ? { ...card, image: newImageUrl } : card
      )
    );
  }, []);

  // Função para atualizar a URL do verso da carta
  const updateCardBackImage = useCallback((newImageUrl: string) => {
    setCardBackImage(newImageUrl);
  }, []);

  return (
    <TarotDeckContext.Provider value={{ deck, updateCardImage, cardBackImage, updateCardBackImage }}>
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