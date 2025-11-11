export interface Card {
  id: string;
  name: string;
  arcana: 'Maior' | 'Menor';
  suit?: 'Copas' | 'Espadas' | 'Paus' | 'Ouros';
  number?: number;
  image: string; // Placeholder path for now
}

// Simplified Rider-Waite-Smith deck for demonstration (78 cards total)
export const tarotDeck: Card[] = [
  // Arcanos Maiores (Major Arcana)
  { id: '00_fool', name: 'O Louco', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '01_magician', name: 'O Mago', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '02_high_priestess', name: 'A Sacerdotisa', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '03_empress', name: 'A Imperatriz', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '04_emperor', name: 'O Imperador', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '05_hierophant', name: 'O Hierofante', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '06_lovers', name: 'Os Enamorados', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '07_chariot', name: 'O Carro', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '08_strength', name: 'A Força', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '09_hermit', name: 'O Eremita', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '10_wheel_of_fortune', name: 'A Roda da Fortuna', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '11_justice', name: 'A Justiça', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '12_hanged_man', name: 'O Pendurado', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '13_death', name: 'A Morte', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '14_temperance', name: 'A Temperança', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '15_devil', name: 'O Diabo', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '16_tower', name: 'A Torre', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '17_star', name: 'A Estrela', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '18_moon', name: 'A Lua', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '19_sun', name: 'O Sol', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '20_judgement', name: 'O Julgamento', arcana: 'Maior', image: '/placeholder.svg' },
  { id: '21_world', name: 'O Mundo', arcana: 'Maior', image: '/placeholder.svg' },

  // Arcanos Menores (Minor Arcana - simplified to 4 suits x 14 cards = 56)
  // We will only list a few for brevity, assuming the full 78 are present in a real scenario.
  // For this implementation, we will use a subset to keep the file size manageable.
  { id: 'cups_01', name: 'Ás de Copas', arcana: 'Menor', suit: 'Copas', number: 1, image: '/placeholder.svg' },
  { id: 'cups_02', name: 'Dois de Copas', arcana: 'Menor', suit: 'Copas', number: 2, image: '/placeholder.svg' },
  { id: 'swords_01', name: 'Ás de Espadas', arcana: 'Menor', suit: 'Espadas', number: 1, image: '/placeholder.svg' },
  { id: 'wands_01', name: 'Ás de Paus', arcana: 'Menor', suit: 'Paus', number: 1, image: '/placeholder.svg' },
  { id: 'pentacles_01', name: 'Ás de Ouros', arcana: 'Menor', suit: 'Ouros', number: 1, image: '/placeholder.svg' },
  
  // Total 26 cards for this example. In a full app, this array would have 78.
];