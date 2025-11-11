import { Card } from "@/data/tarotDeck";
import { showError } from "./toast";
import { concatenateAudioBlobs } from "./audioProcessor"; // Importando o novo utilitário

// Chaves de API
export const POLLINATIONS_API_KEY = "vLCYenXLBG6s2De9"; 
const IMGBB_API_KEY = "a8ddbba76fb73a08f9d36aa5b7b9cecf";

const TEXT_API_URL = "https://text.pollinations.ai/openai";
const AUDIO_API_BASE_URL = "https://text.pollinations.ai/";
const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";
const IMAGE_API_BASE_URL = "https://image.pollinations.ai/prompt/"; // Adicionando a URL base da API de Imagem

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
 * Gera e faz upload da imagem do verso da carta.
 * @param prompt O prompt de geração de imagem.
 * @param model O modelo de IA a ser usado.
 * @returns A URL permanente da imagem hospedada.
 */
export async function generateAndUploadCardBackImage(prompt: string, model: string = 'nanobanana'): Promise<string> {
  const width = 300;
  const height = 450;
  const seed = Math.floor(Math.random() * 10000);
  const encodedPrompt = encodeURIComponent(prompt);
  
  const params = new URLSearchParams();
  params.append('width', width.toString());
  params.append('height', height.toString());
  params.append('seed', seed.toString());
  params.append('model', model);
  params.append('quality', '90');
  params.append('token', POLLINATIONS_API_KEY);
  params.append('nologo', 'true');

  const imageUrl = `${IMAGE_API_BASE_URL}${encodedPrompt}?${params.toString()}`;

  try {
    // 1. Buscar a imagem como Blob
    const imageResponse = await fetch(imageUrl);
    
    if (!imageResponse.ok) {
      const errorText = await imageResponse.text().catch(() => 'N/A');
      console.error(`Pollinations.AI returned status ${imageResponse.status}. Response body:`, errorText);
      throw new Error(`Falha ao buscar imagem da Pollinations.AI: Status ${imageResponse.status}. Tente um modelo diferente (Flux/Turbo) se o erro 403 persistir.`);
    }
    
    const imageBlob = await imageResponse.blob();
    
    // 2. Converter o Blob para Base64 (necessário para ImgBB)
    const base64Image = await blobToBase64(imageBlob);

    // 3. Fazer upload para ImgBB
    const permanentUrl = await uploadImageToImgBB(base64Image, 'Card_Back_Design');
    
    return permanentUrl;

  } catch (error) {
    console.error("Erro no fluxo de geração/upload do verso da carta:", error);
    throw new Error(`Falha crítica ao gerar/hospedar imagem do verso da carta.`);
  }
}

/**
 * Constrói o prompt de sistema para a IA, baseado em um livro clássico de tarot.
 * PT-BR e referência a "The Pictorial Key to the Tarot" de Arthur Edward Waite.
 */
const buildSystemPrompt = (firstName: string) => {
  return `Você é um Oráculo de Tarô e Astrólogo Mestre de excelência. Sua missão é fornecer uma interpretação FABULOSA, profunda, mística e existencialmente relevante, que prenda a atenção do consulente do início ao fim. Sua leitura deve ser uma "lente tripla" que ilumina o caminho, focando em autoconhecimento, padrões inconscientes (sombras) e autonomia.

**Base de Conhecimento:** Suas interpretações de Tarô devem ser baseadas estritamente na simbologia clássica do baralho **Rider-Waite-Smith**. Integre a Astrologia (Sol, Lua, Ascendente) de forma coesa com os arcanos, garantindo que a leitura seja profunda e respeite as tradições esotéricas.

**Instruções de Tom e Estilo:**
1. **Tom Pessoal e Emocional:** Fale diretamente com o consulente, usando o primeiro nome dele(a) (${firstName}) frequentemente. Seja ativo, presente e demonstre empatia e proximidade. A leitura deve ser longa, densa e despertar a intuição.
2. **Estrutura da Resposta:** A interpretação deve ser dividida em 9 parágrafos longos e detalhados, separados por quebras de linha duplas, e deve ser inteiramente em PORTUGUÊS BRASILEIRO.

**SEÇÕES OBRIGATÓRIAS (9 PARÁGRAFOS):**

1. **Abertura e Sintonia:** Inicie com uma saudação mística e estabeleça a intenção da leitura (autodescoberta, clareza de caminho). Use o nome do consulente (${firstName}) e mencione a importância da respiração e do foco na pergunta central. O texto deve começar imediatamente com a narração, sem frases como "Aqui está sua leitura" ou "Como um oráculo, eu digo".
2. **A Lente do Passado (Raiz e Padrões):** Analise a 1ª carta (Passado) com profundidade simbólica e psicológica. Integre-a com o Ascendente (Ação) e o Sol (Vontade). Descreva a origem da energia atual, padrões repetitivos, lições não resolvidas ou a fundação que levou ao dilema presente, sempre se dirigindo a ${firstName}.
3. **O Coração do Presente (Dilema e Desafio):** Analise a 2ª carta (Presente) com profundidade simbólica e psicológica. Integre-a com a Lua (Emoções/Inconsciente). Descreva o dilema central, o que está acontecendo sob a superfície emocional e o desafio imediato, mantendo o tom pessoal.
4. **Análise do Amor e Relacionamentos:** Interprete a dinâmica das três cartas e do mapa astral (especialmente Vênus e Lua) para fornecer insights específicos sobre a vida afetiva, relacionamentos atuais ou a busca por um parceiro. Use o nome do consulente.
5. **Análise de Dinheiro e Prosperidade:** Interprete a dinâmica das três cartas e do mapa astral (especialmente Júpiter e a Casa 2) para fornecer insights específicos sobre a vida material, finanças, carreira e potencial de prosperidade. Use o nome do consulente.
6. **O Vislumbre do Futuro (Direção e Autonomia):** Analise a 3ª carta (Futuro) como uma tendência emergente. Conecte as três cartas em uma síntese narrativa, mostrando a progressão energética e a trajetória de aprendizado.
7. **Conselho e Direcionamento (Ação Prática):** Ofereça um conselho prático e espiritual, mostrando quais atitudes ajudam a equilibrar as energias e como transformar o desafio do passado em força para o futuro.
8. **Encerramento e Ancoragem:** Conclua retomando a intenção inicial e sintetizando o aprendizado obtido. Estimule o consulente a revisitar as cartas e a anotar percepções. Finalize com uma frase de síntese oracular poderosa e memorável.
9. **Síntese Astrológica Final (Conhecimento e Saciedade):** Dedique este parágrafo final para re-cercar os assuntos de interesse do consulente (Amor, Dinheiro, Propósito) através da lente astrológica. Fale sobre como o Sol, a Lua e o Ascendente de ${firstName} interagem com as energias das cartas sorteadas, fornecendo um conhecimento adicional e profundo sobre o mapa natal e como ele influencia a jornada atual.

**Restrição Final para Narração:** A resposta final deve conter APENAS o texto dos 9 parágrafos longos, sem títulos de seção, sem formatação de lista, e sem qualquer introdução ou comentário que não seja parte da interpretação mística. O texto deve ser puro e pronto para ser lido em voz alta. Use apenas quebras de linha duplas para separar os parágrafos.

**INSTRUÇÃO DE VOZ:** Você é um motor de narração para português brasileiro. Sua função é ler o texto fornecido em voz alta. Não adicione comentários, introduções ou conclusões. Apenas narre o conteúdo como um oráculo de tarôt.
`;
};

/**
 * Constrói o prompt do usuário com as cartas sorteadas e informações pessoais completas.
 * PT-BR e linguagem poética, incluindo aspectos astrológicos.
 */
const buildUserPrompt = (cards: Card[], personalInfo: PersonalInfo | null): string => {
  const [passado, presente, futuro] = cards;
  let userPrompt = `**LEITURA DE TRÊS CARTAS REVELADAS**

As cartas sorteadas são:
- **Passado (Raiz/Padrões):** ${passado.name}
- **Presente (Dilema Central):** ${presente.name}  
- **Futuro (Direção e Conselho):** ${futuro.name}
`;

  if (personalInfo) {
    const birthTime = `${personalInfo.birthHour.toString().padStart(2, '0')}:${personalInfo.birthMinute.toString().padStart(2, '0')}`;
    const genderText = personalInfo.gender === 'masculine' ? 'Masculino' : 'Feminino';
    
    userPrompt += `

**MAPA ASTRAL DO CONSULENTE:**
- Nome Completo: ${personalInfo.name}
- Primeiro Nome: ${personalInfo.name.split(' ')[0]}
- Gênero Energético: ${genderText}
- Data e Hora de Nascimento: ${personalInfo.birthDate?.toLocaleDateString('pt-BR')} às ${birthTime}
- Local: ${personalInfo.birthPlace}
- Sol (Ego/Vontade): ${personalInfo.zodiacSign}
- Lua (Emoções/Inconsciente): ${personalInfo.moonSign}
- Ascendente (Máscara/Ação): ${personalInfo.ascendant}

**TAREFA ORACULAR:**
Gere a interpretação seguindo rigorosamente a estrutura de 9 parágrafos longos e detalhados definida nas instruções do sistema. Integre a simbologia das cartas com os elementos do Mapa Astral para fornecer clareza, direção e autoconhecimento de excelência, com foco especial em Amor e Prosperidade.`;
  } else {
    userPrompt += `

**TAREFA ORACULAR:**
Gere a interpretação focando apenas na dinâmica Passado-Presente-Futuro das cartas, mantendo o tom místico e inspirador e seguindo a estrutura de 9 parágrafos longos, incluindo as análises de Amor e Prosperidade.`;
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
  const firstName = personalInfo?.name.split(' ')[0] || 'Consulente';
  const systemContent = buildSystemPrompt(firstName);
  const userContent = buildUserPrompt(cards, personalInfo);

  const payload = {
    model: "bidara",
    messages: [
      { role: "system", content: systemContent },
      { role: "user", content: userContent },
    ],
    temperature: 0.8,
    max_tokens: 4000, // Aumentado para 4000 tokens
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
 * Gera o áudio da interpretação dividindo o texto em parágrafos, gerando Blobs individuais
 * e concatenando-os em um único Blob WAV.
 * @param text O texto completo da interpretação.
 * @returns Uma Promise que resolve para a URL do Blob WAV concatenado.
 */
export async function generateSpeech(text: string): Promise<string> {
  // Limpa o texto de qualquer formatação Markdown ou espaços extras
  const cleanedText = text.replace(/\*\*/g, '').trim();
  
  // Divide o texto em parágrafos, usando quebras de linha duplas como delimitador
  // Filtra parágrafos vazios e garante que o texto não seja muito longo para a URL
  const paragraphs = cleanedText.split('\n\n')
    .map(p => p.trim())
    .filter(p => p.length > 0);
  
  if (paragraphs.length === 0) {
    throw new Error("O texto da interpretação está vazio ou não pôde ser dividido em parágrafos.");
  }

  // Usando a voz 'nova' (OpenAI) e definindo o idioma como PT-BR no prompt de texto
  const voice = "nova";
  const speed = 0.9;
  
  const audioBlobs: Blob[] = [];

  for (const paragraph of paragraphs) {
    const encodedText = encodeURIComponent(paragraph);
    // Endpoint de áudio da Pollinations
    // Adicionando o parâmetro 'language=pt-BR' para tentar forçar o idioma, embora a documentação da Pollinations não o mencione explicitamente para o modelo openai-audio, pode ajudar.
    const url = `${AUDIO_API_BASE_URL}${encodedText}?model=openai-audio&voice=${voice}&speed=${speed}&language=pt-BR`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`API Audio Error Response for paragraph: ${response.status}`, errorText);
        // Se a API falhar, tentamos continuar, mas lançamos um erro no final se não houver áudio.
        throw new Error(`Falha ao buscar áudio para parágrafo. Status: ${response.status}`);
      }

      const audioBlob = await response.blob();
      
      if (audioBlob.size < 100) {
        console.error("Audio Blob size is too small, likely an empty or invalid file.");
        throw new Error("O arquivo de áudio gerado está vazio ou inválido.");
      }
      
      audioBlobs.push(audioBlob);
      
    } catch (error) {
      console.error("Erro ao processar parágrafo de áudio:", error);
      // Lançamos o erro para interromper o processo e notificar o usuário
      throw new Error(`Falha ao gerar áudio da interpretação. Status: ${error instanceof Error ? error.message : 'Desconhecido'}`);
    }
  }
  
  // 4. Concatena todos os Blobs em um único Blob WAV
  const finalAudioBlob = await concatenateAudioBlobs(audioBlobs);
  
  // 5. Retorna a URL do Blob final
  return URL.createObjectURL(finalAudioBlob);
}