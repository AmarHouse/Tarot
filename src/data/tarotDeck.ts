export interface Card {
  id: string;
  name: string;
  arcana: 'Maior' | 'Menor';
  suit?: 'Copas' | 'Espadas' | 'Paus' | 'Ouros';
  number?: number;
  image: string; // Caminho para imagem da carta
}

// Mapeamento simples para nomes de cartas em português
const cardNames = ['Ás', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez', 'Valete', 'Cavaleiro', 'Dama', 'Rei'];

// Rider-Waite-Smith deck completo (78 cartas)
export const tarotDeck: Card[] = [
  // Arcanos Maiores (Major Arcana) - Usando fonte alternativa
  { id: '00_fool', name: 'O Louco', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/00.jpg' },
  { id: '01_magician', name: 'O Mago', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/01.jpg' },
  { id: '02_high_priestess', name: 'A Sacerdotisa', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/02.jpg' },
  { id: '03_empress', name: 'A Imperatriz', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/03.jpg' },
  { id: '04_emperor', name: 'O Imperador', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/04.jpg' },
  { id: '05_hierophant', name: 'O Hierofante', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/05.jpg' },
  { id: '06_lovers', name: 'Os Enamorados', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/06.jpg' },
  { id: '07_chariot', name: 'O Carro', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/07.jpg' },
  { id: '08_strength', name: 'A Força', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/08.jpg' },
  { id: '09_hermit', name: 'O Eremita', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/09.jpg' },
  { id: '10_wheel_of_fortune', name: 'A Roda da Fortuna', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/10.jpg' },
  { id: '11_justice', name: 'A Justiça', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/11.jpg' },
  { id: '12_hanged_man', name: 'O Pendurado', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/12.jpg' },
  { id: '13_death', name: 'A Morte', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/13.jpg' },
  { id: '14_temperance', name: 'A Temperança', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/14.jpg' },
  { id: '15_devil', name: 'O Diabo', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/15.jpg' },
  { id: '16_tower', name: 'A Torre', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/16.jpg' },
  { id: '17_star', name: 'A Estrela', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/17.jpg' },
  { id: '18_moon', name: 'A Lua', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/18.jpg' },
  { id: '19_sun', name: 'O Sol', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/19.jpg' },
  { id: '20_judgement', name: 'O Julgamento', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/20.jpg' },
  { id: '21_world', name: 'O Mundo', arcana: 'Maior', image: 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/21.jpg' },

  // Arcanos Menores (Minor Arcana - usando placeholders por enquanto)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `cups_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i]} de Copas`,
    arcana: 'Menor' as const,
    suit: 'Copas' as const,
    number: i + 1,
    image: `https://via.placeholder.com/200x300/4a0e7a/ffffff?text=Copas+${i+1}` // Novo placeholder
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `swords_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i]} de Espadas`,
    arcana: 'Menor' as const,
    suit: 'Espadas' as const,
    number: i + 1,
    image: `https://via.placeholder.com/200x300/000000/ffffff?text=Espadas+${i+1}` // Novo placeholder
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `wands_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i]} de Paus`,
    arcana: 'Menor' as const,
    suit: 'Paus' as const,
    number: i + 1,
    image: `https://via.placeholder.com/200x300/8b4513/ffffff?text=Paus+${i+1}` // Novo placeholder
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `pentacles_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i]} de Ouros`,
    arcana: 'Menor' as const,
    suit: 'Ouros' as const,
    number: i + 1,
    image: `https://via.placeholder.com/200x300/daa520/000000?text=Ouros+${i+1}` // Novo placeholder
  })),
];