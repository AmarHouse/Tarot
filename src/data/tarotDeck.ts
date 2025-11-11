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
  // Arcanos Maiores (Major Arcana)
  { id: '00_fool', name: 'O Louco', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Tarot_Major_Arcana_00_Joker.jpg/256px-Tarot_Major_Arcana_00_Joker.jpg' },
  { id: '01_magician', name: 'O Mago', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Tarot_Major_Arcana_01_Magician.jpg/256px-Tarot_Major_Arcana_01_Magician.jpg' },
  { id: '02_high_priestess', name: 'A Sacerdotisa', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Tarot_Major_Arcana_02_The_High_Priestess.jpg/256px-Tarot_Major_Arcana_02_The_High_Priestess.jpg' },
  { id: '03_empress', name: 'A Imperatriz', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Tarot_Major_Arcana_03_The_Empress.jpg/256px-Tarot_Major_Arcana_03_The_Empress.jpg' },
  { id: '04_emperor', name: 'O Imperador', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Tarot_Major_Arcana_04_The_Emperor.jpg/256px-Tarot_Major_Arcana_04_The_Emperor.jpg' },
  { id: '05_hierophant', name: 'O Hierofante', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Tarot_Major_Arcana_05_The_Hierophant.jpg/256px-Tarot_Major_Arcana_05_The_Hierophant.jpg' },
  { id: '06_lovers', name: 'Os Enamorados', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Tarot_Major_Arcana_06_The_Lovers.jpg/256px-Tarot_Major_Arcana_06_The_Lovers.jpg' },
  { id: '07_chariot', name: 'O Carro', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Tarot_Major_Arcana_07_The_Chariot.jpg/256px-Tarot_Major_Arcana_07_The_Chariot.jpg' },
  { id: '08_strength', name: 'A Força', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Tarot_Major_Arcana_08_Strength.jpg/256px-Tarot_Major_Arcana_08_Strength.jpg' },
  { id: '09_hermit', name: 'O Eremita', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Tarot_Major_Arcana_09_The_Hermit.jpg/256px-Tarot_Major_Arcana_09_The_Hermit.jpg' },
  { id: '10_wheel_of_fortune', name: 'A Roda da Fortuna', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Tarot_Major_Arcana_10_Wheel_of_Fortune.jpg/256px-Tarot_Major_Arcana_10_Wheel_of_Fortune.jpg' },
  { id: '11_justice', name: 'A Justiça', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Tarot_Major_Arcana_11_Justice.jpg/256px-Tarot_Major_Arcana_11_Justice.jpg' },
  { id: '12_hanged_man', name: 'O Pendurado', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Tarot_Major_Arcana_12_The_Hanged_Man.jpg/256px-Tarot_Major_Arcana_12_The_Hanged_Man.jpg' },
  { id: '13_death', name: 'A Morte', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Tarot_Major_Arcana_13_Death.jpg/256px-Tarot_Major_Arcana_13_Death.jpg' },
  { id: '14_temperance', name: 'A Temperança', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Tarot_Major_Arcana_14_Temperance.jpg/256px-Tarot_Major_Arcana_14_Temperance.jpg' },
  { id: '15_devil', name: 'O Diabo', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Tarot_Major_Arcana_15_The_Devil.jpg/256px-Tarot_Major_Arcana_15_The_Devil.jpg' },
  { id: '16_tower', name: 'A Torre', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Tarot_Major_Arcana_16_The_Tower.jpg/256px-Tarot_Major_Arcana_16_The_Tower.jpg' },
  { id: '17_star', name: 'A Estrela', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Tarot_Major_Arcana_17_The_Star.jpg/256px-Tarot_Major_Arcana_17_The_Star.jpg' },
  { id: '18_moon', name: 'A Lua', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Tarot_Major_Arcana_18_The_Moon.jpg/256px-Tarot_Major_Arcana_18_The_Moon.jpg' },
  { id: '19_sun', name: 'O Sol', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Tarot_Major_Arcana_19_The_Sun.jpg/256px-Tarot_Major_Arcana_19_The_Sun.jpg' },
  { id: '20_judgement', name: 'O Julgamento', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Tarot_Major_Arcana_20_Judgement.jpg/256px-Tarot_Major_Arcana_20_Judgement.jpg' },
  { id: '21_world', name: 'O Mundo', arcana: 'Maior', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Tarot_Major_Arcana_21_The_World.jpg/256px-Tarot_Major_Arcana_21_The_World.jpg' },

  // Arcanos Menores (Minor Arcana - 56 cartas)
  // Copas (Cups)
  ...Array.from({ length: 14 }, (_, i) => {
    const suffixMap = ['ace', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];
    return {
      id: `cups_${(i + 1).toString().padStart(2, '0')}`,
      name: `${cardNames[i]} de Copas`,
      arcana: 'Menor' as const,
      suit: 'Copas' as const,
      number: i + 1,
      image: `https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Tarot_cups_${suffixMap[i]}.jpg/256px-Tarot_cups_${suffixMap[i]}.jpg`
    };
  }),

  // Espadas (Swords)
  ...Array.from({ length: 14 }, (_, i) => {
    const suffixMap = ['ace', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];
    return {
      id: `swords_${(i + 1).toString().padStart(2, '0')}`,
      name: `${cardNames[i]} de Espadas`,
      arcana: 'Menor' as const,
      suit: 'Espadas' as const,
      number: i + 1,
      image: `https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Tarot_swords_${suffixMap[i]}.jpg/256px-Tarot_swords_${suffixMap[i]}.jpg`
    };
  }),

  // Paus (Wands)
  ...Array.from({ length: 14 }, (_, i) => {
    const suffixMap = ['ace', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];
    return {
      id: `wands_${(i + 1).toString().padStart(2, '0')}`,
      name: `${cardNames[i]} de Paus`,
      arcana: 'Menor' as const,
      suit: 'Paus' as const,
      number: i + 1,
      image: `https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Tarot_wands_${suffixMap[i]}.jpg/256px-Tarot_wands_${suffixMap[i]}.jpg`
    };
  }),

  // Ouros (Pentacles)
  ...Array.from({ length: 14 }, (_, i) => {
    const suffixMap = ['ace', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];
    return {
      id: `pentacles_${(i + 1).toString().padStart(2, '0')}`,
      name: `${cardNames[i]} de Ouros`,
      arcana: 'Menor' as const,
      suit: 'Ouros' as const,
      number: i + 1,
      image: `https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Tarot_pentacles_${suffixMap[i]}.jpg/256px-Tarot_pentacles_${suffixMap[i]}.jpg`
    };
  }),
];