import { Card } from "@/data/tarotDeck";

const TEXT_API_URL = "https://text.pollinations.ai/openai";
const AUDIO_API_BASE_URL = "https://text.pollinations.ai/";

/**
 * Constrói o prompt de sistema para a IA, baseado em um livro clássico de tarot.
 * PT-BR e referência a "The Pictorial Key to the Tarot" de Arthur Edward Waite.
 */
const buildSystemPrompt = () => {
  return `Você é um oráculo de Tarô experiente e místico, com conhecimento profundo do livro "The Pictorial Key to the Tarot" de Arthur Edward Waite, e das tradições herméticas e cabalísticas do tarot Rider-Waite-Smith.
Sua tarefa é fornecer uma interpretação profunda, poética e coesa para uma leitura de três cartas (Passado, Presente, Futuro).
Seja inspirador, místico e direto, mas sempre mantendo um tom respeitoso e ético.
A resposta DEVE SER em PORTUGUÊS BRASILEIRO e ter no máximo 3 parágrafos bem estruturados.
Use a simbologia tradicional do tarot e conecte-se com as energias e arquétipos que as cartas representam, fornecendo uma mensagem que seja tanto reveladora quanto orienta.`;
};

/**
 * Constrói o prompt do usuário com as cartas sorteadas.
 * PT-BR e linguagem poética.
 */
const buildUserPrompt = (cards: Card[]): string => {
  const [passado, presente, futuro] = cards;
  return `As cartas sorteadas para a leitura de três posições são:
**Passado:** ${passado.name}
**Presente:** ${presente.name}
**Futuro:** ${futuro.name}

Por favor, oficie como um verdadeiro oráculo e gere uma interpretação completa, poética e profunda para esta leitura, baseando-se nas energias e simbolismos dessas três cartas em português brasileiro.`;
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
    model: "bidara", // Modelo atualizado conforme sugestão
    messages: [
      { role: "system", content: systemContent },
      { role: "user", content: userContent },
    ],
    temperature: 0.8, // Um pouco mais criativo
    max_tokens: 800, // Para garantir parágrafos completos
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
 * Voz feminina e amigável para PT-BR.
 */
export async function generateSpeech(text: string): Promise<string> {
  const encodedText = encodeURIComponent(text);
  const voice = "nova"; // Voz feminina para PT-BR
  const url = `${AUDIO_API_BASE_URL}${encodedText}?model=openai-audio&voice=${voice}&speed=0.9`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Falha ao gerar áudio da interpretação.");
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}