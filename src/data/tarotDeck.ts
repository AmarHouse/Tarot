export interface Card {
  id: string;
  name: string; // Nome em Português
  englishName: string; // Nome em Inglês (para prompts de IA)
  arcana: 'Maior' | 'Menor';
  suit?: 'Copas' | 'Espadas' | 'Paus' | 'Ouros';
  number?: number;
  image: string; // Caminho para imagem da carta
}

// Mapeamento simples para nomes de cartas em português e inglês
const cardNames = [
  { pt: 'Ás', en: 'Ace' },
  { pt: 'Dois', en: 'Two' },
  { pt: 'Três', en: 'Three' },
  { pt: 'Quatro', en: 'Four' },
  { pt: 'Cinco', en: 'Five' },
  { pt: 'Seis', en: 'Six' },
  { pt: 'Sete', en: 'Seven' },
  { pt: 'Oito', en: 'Eight' },
  { pt: 'Nove', en: 'Nine' },
  { pt: 'Dez', en: 'Ten' },
  { pt: 'Valete', en: 'Page' },
  { pt: 'Cavaleiro', en: 'Knight' },
  { pt: 'Dama', en: 'Queen' },
  { pt: 'Rei', en: 'King' }
];

// URL base para imagens dos Arcanos Maiores (Rider-Waite-Smith)
const MAJOR_ARCANA_BASE_URL = 'https://raw.githubusercontent.com/emanuelgsouza/tarot/master/public/cards/';

// Função auxiliar para gerar URLs de placeholder
const getPlaceholderUrl = (text: string, color: string) => 
  `https://placehold.co/200x300/${color}/ffffff?text=${encodeURIComponent(text)}`;

// Rider-Waite-Smith deck completo (78 cartas)
export const tarotDeck: Card[] = [
  // Arcanos Maiores (Major Arcana)
  { id: '00_fool', name: 'O Louco', englishName: 'The Fool', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}00.jpg` },
  { id: '01_magician', name: 'O Mago', englishName: 'The Magician', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}01.jpg` },
  { id: '02_high_priestess', name: 'A Sacerdotisa', englishName: 'The High Priestess', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}02.jpg` },
  { id: '03_empress', name: 'A Imperatriz', englishName: 'The Empress', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}03.jpg` },
  { id: '04_emperor', name: 'O Imperador', englishName: 'The Emperor', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}04.jpg` },
  { id: '05_hierophant', name: 'O Hierofante', englishName: 'The Hierophant', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}05.jpg` },
  { id: '06_lovers', name: 'Os Enamorados', englishName: 'The Lovers', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}06.jpg` },
  { id: '07_chariot', name: 'O Carro', englishName: 'The Chariot', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}07.jpg` },
  { id: '08_strength', name: 'A Força', englishName: 'Strength', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}08.jpg` },
  { id: '09_hermit', name: 'O Eremita', englishName: 'The Hermit', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}09.jpg` },
  { id: '10_wheel_of_fortune', name: 'A Roda da Fortuna', englishName: 'Wheel of Fortune', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}10.jpg` },
  { id: '11_justice', name: 'A Justiça', englishName: 'Justice', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}11.jpg` },
  { id: '12_hanged_man', name: 'O Pendurado', englishName: 'The Hanged Man', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}12.jpg` },
  { id: '13_death', name: 'A Morte', englishName: 'Death', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}13.jpg` },
  { id: '14_temperance', name: 'A Temperança', englishName: 'Temperance', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}14.jpg` },
  { id: '15_devil', name: 'O Diabo', englishName: 'The Devil', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}15.jpg` },
  { id: '16_tower', name: 'A Torre', englishName: 'The Tower', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}16.jpg` },
  { id: '17_star', name: 'A Estrela', englishName: 'The Star', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}17.jpg` },
  { id: '18_moon', name: 'A Lua', englishName: 'The Moon', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}18.jpg` },
  { id: '19_sun', name: 'O Sol', englishName: 'The Sun', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}19.jpg` },
  { id: '20_judgement', name: 'O Julgamento', englishName: 'Judgement', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}20.jpg` },
  { id: '21_world', name: 'O Mundo', englishName: 'The World', arcana: 'Maior', image: `${MAJOR_ARCANA_BASE_URL}21.jpg` },

  // Arcanos Menores (Minor Arcana)
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `cups_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i].pt} de Copas`,
    englishName: `${cardNames[i].en} of Cups`,
    arcana: 'Menor' as const,
    suit: 'Copas' as const,
    number: i + 1,
    image: getPlaceholderUrl(`${cardNames[i].pt} de Copas`, '4a0e7a')
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `swords_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i].pt} de Espadas`,
    englishName: `${cardNames[i].en} of Swords`,
    arcana: 'Menor' as const,
    suit: 'Espadas' as const,
    number: i + 1,
    image: getPlaceholderUrl(`${cardNames[i].pt} de Espadas`, '000000')
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `wands_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i].pt} de Paus`,
    englishName: `${cardNames[i].en} of Wands`,
    arcana: 'Menor' as const,
    suit: 'Paus' as const,
    number: i + 1,
    image: getPlaceholderUrl(`${cardNames[i].pt} de Paus`, '8b4513')
  })),
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `pentacles_${(i + 1).toString().padStart(2, '0')}`,
    name: `${cardNames[i].pt} de Ouros`,
    englishName: `${cardNames[i].en} of Pentacles`,
    arcana: 'Menor' as const,
    suit: 'Ouros' as const,
    number: i + 1,
    image: getPlaceholderUrl(`${cardNames[i].pt} de Ouros`, 'daa520')
  })),
];