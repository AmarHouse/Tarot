import { Card } from "@/data/tarotDeck";
import { showError } from "./toast";

// Chaves de API
export const POLLINATIONS_API_KEY = "vLCYenXLBG6s2De9"; 
const IMGBB_API_KEY = "a8ddbba76fb73a08f9d36aa5b7b9cecf";

const TEXT_API_URL = "https://text.pollinations.ai/openai";
const AUDIO_API_BASE_URL = "https://text.pollinations.ai/";
const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";

/**
 * Interface para informações pessoais do usuário
 */
interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  birthHour: number;
  birthMinute: number;
  birthPlace: string;
  gender: 'masculine' | 'feminine';
  zodiacSign: string;
  moonSign: string;
  ascendant: string;
}

/**
 * Converte um Blob (arquivo binário) em uma string Base64.
 */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      // O resultado é uma string como "data:image/jpeg;base64,..."
      // Precisamos remover o prefixo "data:image/jpeg;base64,"
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Faz o upload de uma imagem (em Base64) para o ImgBB.
 * @param base64Image A imagem codificada em Base64.
 * @param name O nome da carta para o nome do arquivo.
 * @returns A URL permanente da imagem hospedada.
 */
export async function uploadImageToImgBB(base64Image: string, name: string): Promise<string> {
  const formData = new FormData();
  formData.append("key", IMGBB_API_KEY);
  formData.append("image", base64Image);
  formData.append("name", name.replace(/\s/g, '_')); // Nome do arquivo

  const response = await fetch(IMGBB_UPLOAD_URL, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown ImgBB error' }));
    console.error("ImgBB Upload Error:", errorData);
    throw new Error(`Falha ao fazer upload para ImgBB: ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  
  if (data.success && data.data?.url) {
    return data.data.url;
  } else {
    throw new Error("Resposta do ImgBB inválida ou upload falhou.");
  }
}

/**
 * Constrói o prompt de sistema para a IA, baseado em um livro clássico de tarot.
 * PT-BR e referência a "The Pictorial Key to the Tarot" de Arthur Edward Waite.
 */
const buildSystemPrompt = () => {
  return `Você é um oráculo de Tarô experiente e místico, com conhecimento profundo do livro "The Pictorial Key to the Tarot" de Arthur Edward Waite e das tradições herméticas e cabalísticas do tarot Rider-Waite-Smith.
Sua especialidade é integrar informações astrológicas precisas com a sabedoria do tarot para fornecer interpretações profundamente personalizadas.
Seja inspirador, místico e direto, mas sempre mantendo um tom respeitoso e ético.
A resposta DEVE SER em PORTUGUÊS BRASILEIRO e ter no máximo 3 parágrafos bem estruturados.
Use a simbologia tradicional do tarot e conecte-se com as energias e arquétipos que as cartas representam, fornecendo uma mensagem que seja tanto reveladora quanto orientadora.`;
};

/**
 * Constrói o prompt do usuário com as cartas sorteadas e informações pessoais completas.
 * PT-BR e linguagem poética, incluindo aspectos astrológicos.
 */
const buildUserPrompt = (cards: Card[], personalInfo: PersonalInfo | null): string => {
  const [passado, presente, futuro] = cards;
  let userPrompt = `**LEITURA DE TARÔ ASTROLÓGICA PERSONALIZADA**

As três cartas do destino foram reveladas:
- **Passado (Influências Ancestrais):** ${passado.name}
- **Presente (Momento Atual):** ${presente.name}  
- **Futuro (Tendências Emergentes):** ${futuro.name}
`;

  if (personalInfo) {
    const birthTime = `${personalInfo.birthHour.toString().padStart(2, '0')}:${personalInfo.birthMinute.toString().padStart(2, '0')}`;
    const genderText = personalInfo.gender === 'masculine' ? 'Masculino' : 'Feminino';
    
    userPrompt += `

**MAPA ASTRAL DO CONSULENTE:**
- Nome: ${personalInfo.name}
- Gênero Energético: ${genderText}
- Data e Hora de Nascimento: ${personalInfo.birthDate?.toLocaleDateString('pt-BR')} às ${birthTime}
- Local: ${personalInfo.birthPlace} (Hemisfério Sul)
- Sol (Personalidade Central): ${personalInfo.zodiacSign}
- Lua (Emoções e Inconsciente): ${personalInfo.moonSign}
- Ascendente (Primeira Impressão/Máscara Social): ${personalInfo.ascendant}

**INSTRUÇÕES ESPECÍFICAS PARA A INTERPRETAÇÃO:**
1. Conecte as cartas do tarot com os elementos astrológicos do consulente
2. Considere a dinâmica entre Sol, Lua e Ascendente na sua análise
3. Examine como a posição do sol e lua influenciam a leitura de cada carta
4. Leve em conta o gênero energético e sua relação com as cartas
5. Integre o conhecimento sobre nascidos no Hemisfério Sul
6. Forneça insights específicos baseados no horário de nascimento (matutino/vespertino)

**TAREFA ORACULAR:**
Analise profundamente estas três cartas em relação ao mapa astral completo do consulente e forneça uma interpretação que seja ao mesmo tempo misticamentepoética e prácticamente orientadora, mostrando como as energias das cartas se manifestam especificamente para esta personalidade astral única.

Por favor, oficie como um verdadeiro oráculo astrológico e gere uma interpretação completa, profunda e personalizada.`;
  }

  return userPrompt;
};

/**
 * Gera a interpretação textual usando a API de Texto da Pollinations.
 * @param cards As 3 cartas sorteadas.
 * @param personalInfo As informações pessoais do usuário (opcional).
 * @returns A interpretação textual.
 */
export async function generateInterpretation(cards: Card[], personalInfo: PersonalInfo | null = null): Promise<string> {
  const systemContent = buildSystemPrompt();
  const userContent = buildUserPrompt(cards, personalInfo);

  const payload = {
    model: "bidara",
    messages: [
      { role: "system", content: systemContent },
      { role: "user", content: userContent },
    ],
    temperature: 0.8,
    max_tokens: 1200,
  };

  const response = await fetch(TEXT_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${POLLINATIONS_API_KEY}`, // Usando a chave de API
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("API Error Response:", response.status, errorData);
    throw new Error(`Falha ao obter interpretação da IA: ${response.status}`);
  }

  const data = await response.json();
  
  // Assumindo que a resposta segue a estrutura do OpenAI
  return data.choices?.[0]?.message?.content || "Não foi possível gerar a interpretação. Tente novamente.";
}

/**
 * Gera o áudio da interpretação usando a API Text-to-Speech da Pollinations.
 * Voz feminina e amigável para PT-BR.
 */
export async function generateSpeech(text: string): Promise<string> {
  const encodedText = encodeURIComponent(text);
  const voice = "nova";
  // Endpoint de áudio da Pollinations
  const url = `${AUDIO_API_BASE_URL}${encodedText}?model=openai-audio&voice=${voice}&speed=0.9`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Falha ao gerar áudio da interpretação.");
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}