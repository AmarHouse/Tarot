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

// Função auxiliar para gerar URLs de placeholder (mantida, mas não usada para as 78 cartas)
const getPlaceholderUrl = (text: string, color: string) => 
  `https://placehold.co/200x300/${color}/ffffff?text=${encodeURIComponent(text)}`;

// Variável para armazenar a URL do verso da carta (inicialmente placeholder)
export const cardBackImage = 'https://via.placeholder.com/300x450/1e3a8a/ffffff?text=Verso+da+Carta';

// Rider-Waite-Smith deck completo (78 cartas)
export const tarotDeck: Card[] = [
  // Arcanos Maiores (Major Arcana)
  { id: '00_fool', name: 'O Louco', englishName: 'The Fool', arcana: 'Maior', image: 'https://i.ibb.co/zTbpDvMr/O-Louco.jpg' },
  { id: '01_magician', name: 'O Mago', englishName: 'The Magician', arcana: 'Maior', image: 'https://i.ibb.co/ns9zXMHm/O-Mago.jpg' },
  { id: '02_high_priestess', name: 'A Sacerdotisa', englishName: 'The High Priestess', arcana: 'Maior', image: 'https://i.ibb.co/mFPf2j08/A-Sacerdotisa.jpg' },
  { id: '03_empress', name: 'A Imperatriz', englishName: 'The Empress', arcana: 'Maior', image: 'https://i.ibb.co/dwR8yW0r/A-Imperatriz.jpg' },
  { id: '04_emperor', name: 'O Imperador', englishName: 'The Emperor', arcana: 'Maior', image: 'https://i.ibb.co/1YXJGN3g/O-Imperador.jpg' },
  { id: '05_hierophant', name: 'O Hierofante', englishName: 'The Hierophant', arcana: 'Maior', image: 'https://i.ibb.co/jPXYsbqn/O-Hierofante.jpg' },
  { id: '06_lovers', name: 'Os Enamorados', englishName: 'The Lovers', arcana: 'Maior', image: 'https://i.ibb.co/675zhpn6/Os-Enamorados.jpg' },
  { id: '07_chariot', name: 'O Carro', englishName: 'The Chariot', arcana: 'Maior', image: 'https://i.ibb.co/Xfp7XxgC/O-Carro.jpg' },
  { id: '08_strength', name: 'A Força', englishName: 'Strength', arcana: 'Maior', image: 'https://i.ibb.co/gFZgxf50/A-For-a.jpg' },
  { id: '09_hermit', name: 'O Eremita', englishName: 'The Hermit', arcana: 'Maior', image: 'https://i.ibb.co/DgYKv6Hm/O-Eremita.jpg' },
  { id: '10_wheel_of_fortune', name: 'A Roda da Fortuna', englishName: 'Wheel of Fortune', arcana: 'Maior', image: 'https://i.ibb.co/2D0CkbF/A-Roda-da-Fortuna.jpg' },
  { id: '11_justice', name: 'A Justiça', englishName: 'Justice', arcana: 'Maior', image: 'https://i.ibb.co/bMBk69Qm/A-Justi-a.jpg' },
  { id: '12_hanged_man', name: 'O Pendurado', englishName: 'The Hanged Man', arcana: 'Maior', image: 'https://i.ibb.co/MksFKQYm/O-Pendurado.jpg' },
  { id: '13_death', name: 'A Morte', englishName: 'Death', arcana: 'Maior', image: 'https://i.ibb.co/QjkByFGD/A-Morte.jpg' },
  { id: '14_temperance', name: 'A Temperança', englishName: 'Temperance', arcana: 'Maior', image: 'https://i.ibb.co/Q7NWCv4Q/A-Temperan-a.jpg' },
  { id: '15_devil', name: 'O Diabo', englishName: 'The Devil', arcana: 'Maior', image: 'https://i.ibb.co/GQqtR6x2/O-Diabo.jpg' },
  { id: '16_tower', name: 'A Torre', englishName: 'The Tower', arcana: 'Maior', image: 'https://i.ibb.co/7xBCKgnY/A-Torre.jpg' },
  { id: '17_star', name: 'A Estrela', englishName: 'The Star', arcana: 'Maior', image: 'https://i.ibb.co/N6cRdmBh/A-Estrela.jpg' },
  { id: '18_moon', name: 'A Lua', englishName: 'The Moon', arcana: 'Maior', image: 'https://i.ibb.co/C5kb9pbD/A-Lua.jpg' },
  { id: '19_sun', name: 'O Sol', englishName: 'The Sun', arcana: 'Maior', image: 'https://i.ibb.co/Y7qKhBNc/O-Sol.jpg' },
  { id: '20_judgement', name: 'O Julgamento', englishName: 'Judgement', arcana: 'Maior', image: 'https://i.ibb.co/HDtFS2HD/O-Julgamento.jpg' },
  { id: '21_world', name: 'O Mundo', englishName: 'The World', arcana: 'Maior', image: 'https://i.ibb.co/ds0kWV7W/O-Mundo.jpg' },

  // Arcanos Menores (Minor Arcana)
  // Copas
  { id: 'cups_01', name: 'Ás de Copas', englishName: 'Ace of Cups', arcana: 'Menor', suit: 'Copas', number: 1, image: 'https://i.ibb.co/jPxzyK5m/s-de-Copas.jpg' },
  { id: 'cups_02', name: 'Dois de Copas', englishName: 'Two of Cups', arcana: 'Menor', suit: 'Copas', number: 2, image: 'https://i.ibb.co/B2qGtL6R/Dois-de-Copas.jpg' },
  { id: 'cups_03', name: 'Três de Copas', englishName: 'Three of Cups', arcana: 'Menor', suit: 'Copas', number: 3, image: 'https://i.ibb.co/W445LZsC/Tr-s-de-Copas.jpg' },
  { id: 'cups_04', name: 'Quatro de Copas', englishName: 'Four of Cups', arcana: 'Menor', suit: 'Copas', number: 4, image: 'https://i.ibb.co/2xRnR4C/Quatro-de-Copas.jpg' },
  { id: 'cups_05', name: 'Cinco de Copas', englishName: 'Five of Cups', arcana: 'Menor', suit: 'Copas', number: 5, image: 'https://i.ibb.co/HD36115w/Cinco-de-Copas.jpg' },
  { id: 'cups_06', name: 'Seis de Copas', englishName: 'Six of Cups', arcana: 'Menor', suit: 'Copas', number: 6, image: 'https://i.ibb.co/svk8QHxT/Seis-de-Copas.jpg' },
  { id: 'cups_07', name: 'Sete de Copas', englishName: 'Seven of Cups', arcana: 'Menor', suit: 'Copas', number: 7, image: 'https://i.ibb.co/x8mjC64J/Sete-de-Copas.jpg' },
  { id: 'cups_08', name: 'Oito de Copas', englishName: 'Eight of Cups', arcana: 'Menor', suit: 'Copas', number: 8, image: 'https://i.ibb.co/6R7bcH0n/Oito-de-Copas.jpg' },
  { id: 'cups_09', name: 'Nove de Copas', englishName: 'Nine of Cups', arcana: 'Menor', suit: 'Copas', number: 9, image: 'https://i.ibb.co/N29m7Nwx/Nove-de-Copas.jpg' },
  { id: 'cups_10', name: 'Dez de Copas', englishName: 'Ten of Cups', arcana: 'Menor', suit: 'Copas', number: 10, image: 'https://i.ibb.co/zT4dzYPy/Dez-de-Copas.jpg' },
  { id: 'cups_11', name: 'Valete de Copas', englishName: 'Page of Cups', arcana: 'Menor', suit: 'Copas', number: 11, image: 'https://i.ibb.co/jPSsQYP2/Valete-de-Copas.jpg' },
  { id: 'cups_12', name: 'Cavaleiro de Copas', englishName: 'Knight of Cups', arcana: 'Menor', suit: 'Copas', number: 12, image: 'https://i.ibb.co/3yszyrPN/Cavaleiro-de-Copas.jpg' },
  { id: 'cups_13', name: 'Dama de Copas', englishName: 'Queen of Cups', arcana: 'Menor', suit: 'Copas', number: 13, image: 'https://i.ibb.co/sd7CFXzb/Dama-de-Copas.jpg' },
  { id: 'cups_14', name: 'Rei de Copas', englishName: 'King of Cups', arcana: 'Menor', suit: 'Copas', number: 14, image: 'https://i.ibb.co/BH54JqyW/Rei-de-Copas.jpg' },

  // Espadas
  { id: 'swords_01', name: 'Ás de Espadas', englishName: 'Ace of Swords', arcana: 'Menor', suit: 'Espadas', number: 1, image: 'https://i.ibb.co/JRXMLkCG/s-de-Espadas.jpg' },
  { id: 'swords_02', name: 'Dois de Espadas', englishName: 'Two of Swords', arcana: 'Menor', suit: 'Espadas', number: 2, image: 'https://i.ibb.co/0NxMzdk/Dois-de-Espadas.jpg' },
  { id: 'swords_03', name: 'Três de Espadas', englishName: 'Three of Swords', arcana: 'Menor', suit: 'Espadas', number: 3, image: 'https://i.ibb.co/bjG44t7N/Tr-s-de-Espadas.jpg' },
  { id: 'swords_04', name: 'Quatro de Espadas', englishName: 'Four of Swords', arcana: 'Menor', suit: 'Espadas', number: 4, image: 'https://i.ibb.co/846dpTxT/Quatro-de-Espadas.jpg' },
  { id: 'swords_05', name: 'Cinco de Espadas', englishName: 'Five of Swords', arcana: 'Menor', suit: 'Espadas', number: 5, image: 'https://i.ibb.co/GvqsN803/Cinco-de-Espadas.jpg' },
  { id: 'swords_06', name: 'Seis de Espadas', englishName: 'Six of Swords', arcana: 'Menor', suit: 'Espadas', number: 6, image: 'https://i.ibb.co/jPvVDd16/Seis-de-Espadas.jpg' },
  { id: 'swords_07', name: 'Sete de Espadas', englishName: 'Seven of Swords', arcana: 'Menor', suit: 'Espadas', number: 7, image: 'https://i.ibb.co/fVZ14rHX/Sete-de-Espadas.jpg' },
  { id: 'swords_08', name: 'Oito de Espadas', englishName: 'Eight of Swords', arcana: 'Menor', suit: 'Espadas', number: 8, image: 'https://i.ibb.co/bMb7SQxj/Oito-de-Espadas.jpg' },
  { id: 'swords_09', name: 'Nove de Espadas', englishName: 'Nine of Swords', arcana: 'Menor', suit: 'Espadas', number: 9, image: 'https://i.ibb.co/yn63j9zQ/Nove-de-Espadas.jpg' },
  { id: 'swords_10', name: 'Dez de Espadas', englishName: 'Ten of Swords', arcana: 'Menor', suit: 'Espadas', number: 10, image: 'https://i.ibb.co/DPHBNZGp/Dez-de-Espadas.jpg' },
  { id: 'swords_11', name: 'Valete de Espadas', englishName: 'Page of Swords', arcana: 'Menor', suit: 'Espadas', number: 11, image: 'https://i.ibb.co/BK7CCwVY/Valete-de-Espadas.jpg' },
  { id: 'swords_12', name: 'Cavaleiro de Espadas', englishName: 'Knight of Swords', arcana: 'Menor', suit: 'Espadas', number: 12, image: 'https://i.ibb.co/mC2wSF70/Cavaleiro-de-Espadas.jpg' },
  { id: 'swords_13', name: 'Dama de Espadas', englishName: 'Queen of Swords', arcana: 'Menor', suit: 'Espadas', number: 13, image: 'https://i.ibb.co/SDhYBK13/Dama-de-Espadas.jpg' },
  { id: 'swords_14', name: 'Rei de Espadas', englishName: 'King of Swords', arcana: 'Menor', suit: 'Espadas', number: 14, image: 'https://i.ibb.co/kVwXQjYK/Rei-de-Espadas.jpg' },

  // Paus
  { id: 'wands_01', name: 'Ás de Paus', englishName: 'Ace of Wands', arcana: 'Menor', suit: 'Paus', number: 1, image: 'https://i.ibb.co/cX8M3X1q/s-de-Paus.jpg' },
  { id: 'wands_02', name: 'Dois de Paus', englishName: 'Two of Wands', arcana: 'Menor', suit: 'Paus', number: 2, image: 'https://i.ibb.co/ymhqLv3d/Dois-de-Paus.jpg' },
  { id: 'wands_03', name: 'Três de Paus', englishName: 'Three of Wands', arcana: 'Menor', suit: 'Paus', number: 3, image: 'https://i.ibb.co/qMh2gYtX/Tr-s-de-Paus.jpg' },
  { id: 'wands_04', name: 'Quatro de Paus', englishName: 'Four of Wands', arcana: 'Menor', suit: 'Paus', number: 4, image: 'https://i.ibb.co/24LtDL9/Quatro-de-Paus.jpg' },
  { id: 'wands_05', name: 'Cinco de Paus', englishName: 'Five of Wands', arcana: 'Menor', suit: 'Paus', number: 5, image: 'https://i.ibb.co/Q3WF99nc/Cinco-de-Paus.jpg' },
  { id: 'wands_06', name: 'Seis de Paus', englishName: 'Six of Wands', arcana: 'Menor', suit: 'Paus', number: 6, image: 'https://i.ibb.co/ksCMG0VH/Seis-de-Paus.jpg' },
  { id: 'wands_07', name: 'Sete de Paus', englishName: 'Seven of Wands', arcana: 'Menor', suit: 'Paus', number: 7, image: 'https://i.ibb.co/xqyywTkS/Sete-de-Paus.jpg' },
  { id: 'wands_08', name: 'Oito de Paus', englishName: 'Eight of Wands', arcana: 'Menor', suit: 'Paus', number: 8, image: 'https://i.ibb.co/W4shd2g4/Oito-de-Paus.jpg' },
  { id: 'wands_09', name: 'Nove de Paus', englishName: 'Nine of Wands', arcana: 'Menor', suit: 'Paus', number: 9, image: 'https://i.ibb.co/bV4BNYx/Nove-de-Paus.jpg' },
  { id: 'wands_10', name: 'Dez de Paus', englishName: 'Ten of Wands', arcana: 'Menor', suit: 'Paus', number: 10, image: 'https://i.ibb.co/5hysB8GQ/Dez-de-Paus.jpg' },
  { id: 'wands_11', name: 'Valete de Paus', englishName: 'Page of Wands', arcana: 'Menor', suit: 'Paus', number: 11, image: 'https://i.ibb.co/FkzhyQXD/Valete-de-Paus.jpg' },
  { id: 'wands_12', name: 'Cavaleiro de Paus', englishName: 'Knight of Wands', arcana: 'Menor', suit: 'Paus', number: 12, image: 'https://i.ibb.co/1fbMnKFC/Cavaleiro-de-Paus.jpg' },
  { id: 'wands_13', name: 'Dama de Paus', englishName: 'Queen of Wands', arcana: 'Menor', suit: 'Paus', number: 13, image: 'https://i.ibb.co/mFVZjpVH/Dama-de-Paus.jpg' },
  { id: 'wands_14', name: 'Rei de Paus', englishName: 'King of Wands', arcana: 'Menor', suit: 'Paus', number: 14, image: 'https://i.ibb.co/vtgCQKf/Rei-de-Paus.jpg' },

  // Ouros
  { id: 'pentacles_01', name: 'Ás de Ouros', englishName: 'Ace of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 1, image: 'https://i.ibb.co/My8qnmLR/s-de-Ouros.jpg' },
  { id: 'pentacles_02', name: 'Dois de Ouros', englishName: 'Two of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 2, image: 'https://i.ibb.co/svbBHr6H/Dois-de-Ouros.jpg' },
  { id: 'pentacles_03', name: 'Três de Ouros', englishName: 'Three of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 3, image: 'https://i.ibb.co/nMkt0QdD/Tr-s-de-Ouros.jpg' },
  { id: 'pentacles_04', name: 'Quatro de Ouros', englishName: 'Four of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 4, image: 'https://i.ibb.co/n8gBz4d8/Quatro-de-Ouros.jpg' },
  { id: 'pentacles_05', name: 'Cinco de Ouros', englishName: 'Five of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 5, image: 'https://i.ibb.co/spFmWVzP/Cinco-de-Ouros.jpg' },
  { id: 'pentacles_06', name: 'Seis de Ouros', englishName: 'Six of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 6, image: 'https://i.ibb.co/rKrhkz0Y/Seis-de-Ouros.jpg' },
  { id: 'pentacles_07', name: 'Sete de Ouros', englishName: 'Seven of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 7, image: 'https://i.ibb.co/NnZ34PrG/Sete-de-Ouros.jpg' },
  { id: 'pentacles_08', name: 'Oito de Ouros', englishName: 'Eight of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 8, image: 'https://i.ibb.co/SDV2v2ms/Oito-de-Ouros.jpg' },
  { id: 'pentacles_09', name: 'Nove de Ouros', englishName: 'Nine of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 9, image: 'https://i.ibb.co/JRKYvxgV/Nove-de-Ouros.jpg' },
  { id: 'pentacles_10', name: 'Dez de Ouros', englishName: 'Ten of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 10, image: 'https://i.ibb.co/WWzFGTPZ/Dez-de-Ouros.jpg' },
  { id: 'pentacles_11', name: 'Valete de Ouros', englishName: 'Page of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 11, image: 'https://i.ibb.co/S4NxThGx/Valete-de-Ouros.jpg' },
  { id: 'pentacles_12', name: 'Cavaleiro de Ouros', englishName: 'Knight of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 12, image: 'https://i.ibb.co/8Q3KxT7/Cavaleiro-de-Ouros.jpg' },
  { id: 'pentacles_13', name: 'Dama de Ouros', englishName: 'Queen of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 13, image: 'https://i.ibb.co/cc6hcm0w/Dama-de-Ouros.jpg' },
  { id: 'pentacles_14', name: 'Rei de Ouros', englishName: 'King of Pentacles', arcana: 'Menor', suit: 'Ouros', number: 14, image: 'https://i.ibb.co/BKS09tJg/Rei-de-Ouros.jpg' },
];