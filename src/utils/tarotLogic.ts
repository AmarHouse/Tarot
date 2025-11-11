import { Card, tarotDeck } from "@/data/tarotDeck";

/**
 * Implementa o algoritmo Fisher-Yates para embaralhar um array.
 * @param array O array a ser embaralhado.
 * @returns Um novo array embaralhado.
 */
export function shuffle<T>(array: T[]): T[] {
  // Se array estiver vazio, devolver array vazio
  if (!array || array.length === 0) {
    console.log('DEBUG: shuffle received empty array');
    return [];
  }

  const shuffledArray: T[] = [...array]; // Cast explícito
  let currentIndex = shuffledArray.length;
  let randomIndex;

  // Enquanto houver elementos para embaralhar.
  while (currentIndex !== 0) {
    // Escolhe um elemento restante.
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // E troca com o elemento atual.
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
    shuffledDeck = shuffle(tarotDeck);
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