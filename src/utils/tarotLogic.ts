import { Card, tarotDeck } from "@/data/tarotDeck";

/**
 * Implementa o algoritmo Fisher-Yates para embaralhar um array.
 * @param array O array a ser embaralhado.
 * @returns Um novo array embaralhado.
 */
export function shuffle<T>(array: T[]): T[] {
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

  return shuffledArray;
}

/**
 * Sorteia 3 cartas de um baralho embaralhado.
 * @param deck O baralho embaralhado (opcional). Se não fornecido, cria e embaralha um novo.
 * @returns Um array de 3 cartas sorteadas.
 */
export function drawThreeCards(deck?: Card[]): Card[] {
  const shuffledDeck = deck ? deck : shuffle(tarotDeck);
  // Sorteia as 3 primeiras cartas
  return shuffledDeck.slice(0, 3);
}