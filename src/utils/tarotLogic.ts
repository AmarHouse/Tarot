import { Card, tarotDeck } from "@/data/tarotDeck";

/**
 * Implementa o algoritmo Fisher-Yates para embaralhar um array.
 * @param array O array a ser embaralhado.
 * @returns Um novo array embaralhado.
 */
function shuffle<T>(array: T[]): T[] {
  const shuffledArray = [...array];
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
 * Sorteia 3 cartas do baralho.
 * @returns Um array de 3 cartas sorteadas.
 */
export function drawThreeCards(): Card[] {
  const shuffledDeck = shuffle(tarotDeck);
  // Sorteia as 3 primeiras cartas
  return shuffledDeck.slice(0, 3);
}