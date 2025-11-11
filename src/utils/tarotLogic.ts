import { Card, tarotDeck } from "@/data/tarotDeck";

/**
 * Implementa o algoritmo Fisher-Yates para embaralhar um array.
 * @param array O array a ser embaralhado. Se vazio/nulo, usa tarotDeck.
 * @returns Um novo array embaralhado.
 */
export function shuffle<T>(array: T[]): T[] {
  // Se array estiver vazio, usar tarotDeck como base
  if (!array || array.length === 0) {
    console.log('DEBUG: shuffle received empty array, using tarotDeck as base');
    const baseArray = tarotDeck as unknown as T[];
    const shuffledArray = [...baseArray];
    let currentIndex = shuffledArray.length;
    let randomIndex;

    while (currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;

      [shuffledArray[currentIndex], shuffledArray[randomIndex]] = [
        shuffledArray[randomIndex],
        shuffledArray[currentIndex],
      ];
    }

    console.log('DEBUG: Shuffled tarotDeck array length:', shuffledArray.length);
    return shuffledArray;
  }

  const shuffledArray: T[] = [...array];
  let currentIndex = shuffledArray.length;
  let randomIndex;

  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    [shuffledArray[currentIndex], shuffledArray[randomIndex]] = [
      shuffledArray[randomIndex],
      shuffledArray[currentIndex],
    ];
  }

  console.log('DEBUG: Shuffled array length:', shuffledArray.length);
  return shuffledArray;
}

/**
 * Sorteia 3 cartas de um baralho embaralhado.
 * @param deck O baralho embaralhado (opcional). Se não fornecido, cria e embaralha um novo.
 * @returns Um array de 3 cartas sorteadas.
 */
export function drawThreeCards(deck?: Card[]): Card[] {
  console.log('DEBUG: drawThreeCards called with deck:', deck?.length || 'undefined');
  
  let shuffledDeck: Card[];
  
  if (!deck || deck.length === 0) {
    console.log('DEBUG: No deck provided, using fresh tarotDeck');
    shuffledDeck = shuffle(deck);
  } else {
    console.log('DEBUG: Using provided deck');
    shuffledDeck = shuffle(deck);
  }
  
  console.log('DEBUG: Shuffled deck length:', shuffledDeck.length);
  
  // Sorteia as 3 primeiras cartas
  const drawnCards = shuffledDeck.slice(0, 3);
  console.log('DEBUG: Drawn cards:', drawnCards.length);
  
  return drawnCards;
}