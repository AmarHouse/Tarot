import { Card } from "@/data/tarotDeck";

const TEXT_API_URL = "https://text.pollinations.ai/openai";
const AUDIO_API_BASE_URL = "https://text.pollinations.ai/";

/**
 * Constrói o prompt de sistema para a IA.
 */
const buildSystemPrompt = () => {
  return "Você é um oráculo de Tarô experiente e místico. Sua tarefa é fornecer uma interpretação profunda e coesa para uma leitura de três cartas (Passado, Presente, Futuro). Seja inspirador, mas direto. A resposta deve ser em português e ter no máximo 3 parágrafos.";
};

/**
 * Constrói o prompt do usuário com as cartas sorteadas.
 * @param cards As 3 cartas sorteadas.
 */
const buildUserPrompt = (cards: Card[]): string => {
  const [passado, presente, futuro] = cards;
  return `As cartas sorteadas são: Passado: ${passado.name}, Presente: ${presente.name}, Futuro: ${futuro.name}. Por favor, gere uma interpretação completa para esta leitura de três cartas.`;
};

/**
 * Gera a interpretação textual usando a API de Texto da Pollinations.
 * @param cards As 3 cartas sorteadas.
 * @returns A interpretação textual.
 */
export async function generateInterpretation(cards: Card[]): Promise<string> {
  const systemContent = buildSystemPrompt();
  const userContent = buildUserPrompt(cards);

  const payload = {
    model: "openai",
    messages: [
      { role: "system", content: systemContent },
      { role: "user", content: userContent },
    ],
  };

  const response = await fetch(TEXT_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Falha ao obter interpretação da IA.");
  }

  const data = await response.json();
  
  // Assumindo que a resposta segue a estrutura do OpenAI
  return data.choices?.[0]?.message?.content || "Não foi possível gerar a interpretação. Tente novamente.";
}

/**
 * Gera o áudio da interpretação usando a API Text-to-Speech da Pollinations.
 * @param text O texto a ser convertido em fala.
 * @returns Uma URL de objeto (blob) para o arquivo de áudio.
 */
export async function generateSpeech(text: string): Promise<string> {
  const encodedText = encodeURIComponent(text);
  const voice = "nova"; // Voz escolhida no SDD
  const url = `${AUDIO_API_BASE_URL}${encodedText}?model=openai-audio&voice=${voice}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Falha ao gerar áudio da interpretação.");
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}