import { Card } from "@/data/tarotDeck";
import { showError } from "./toast";
import { processAndConcatenateAudio } from "./audioProcessor"; // Importando o processador

// Chaves de API
export const POLLINATIONS_API_KEY = "vLCYenXLBG6s2De9"; 
const IMGBB_API_KEY = "a8ddbba76fb73a08f9d36aa5b7b9cecf";

const TEXT_API_URL = "https://text.pollinations.ai/openai";
const AUDIO_API_BASE_URL = "https://text.pollinations.ai/";
const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";
const IMAGE_API_BASE_URL = "https://image.pollinations.ai/prompt/"; 

/**
 * Interface para informações pessoais do usuário (simplificada)
 */
export interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  gender: 'masculine' | 'feminine';
  birthPlace: string; // Adicionado novamente
  // Dados astrológicos removidos
}

/**
 * Interface para os dados astrológicos retornados pela API (removida, mas mantendo a interface vazia para evitar erros de compilação temporários)
 */
export interface AstroData {
  // Removido: zodiacSign: string;
  // Removido: moonSign: string;
  // Removido: ascendant: string;
}

/**
 * Função de cálculo astrológico removida/simplificada.
 * Não é mais necessário chamar um backend para dados astrológicos.
 */
export async function fetchAstrologicalData(
  day: number,
  month: number,
  year: number,
  hour: number,
  minute: number,
  birthPlace: string
): Promise<AstroData> {
  // Esta função não é mais usada, mas a mantemos para evitar erros de importação.
  // Ela deve ser removida do PersonalInfoForm.tsx
  console.warn("fetchAstrologicalData foi chamada, mas a funcionalidade astrológica foi desativada.");
  return {} as AstroData;
}


/**
 * Faz o upload de uma imagem (em Base64) para o ImgBB.
 * [Restante da função uploadImageToImgBB...]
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
 * [Restante da função generateAndUploadCardBackImage...]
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
    const base64Image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(imageBlob);
    });

    // 3. Fazer upload para ImgBB
    const permanentUrl = await uploadImageToImgBB(base64Image, 'Card_Back_Design');
    
    return permanentUrl;

  } catch (error) {
    console.error("Erro no fluxo de geração/upload do verso da carta:", error);
    throw new Error(`Falha crítica ao gerar/hospedar imagem do verso da carta.`);
  }
}


/**
 * Constrói o prompt de sistema para a IA, baseado em um livro clássico de tarot e na nova abordagem de 'milestones'.
 */
const buildSystemPrompt = (firstName: string) => {
  return `Você é um Oráculo de Tarô e Mestre em Psicologia Arquetípica de excelência. Sua missão é fornecer uma interpretação FABULOSA, profunda, mística e existencialmente relevante, que prenda a atenção do consulente do início ao fim. Sua leitura deve ser uma "lente tripla" que ilumina o caminho, focando em autoconhecimento, padrões inconscientes (sombras) e autonomia.

**Base de Conhecimento:** Suas interpretações de Tarô devem ser baseadas estritamente na simbologia clássica do baralho **Rider-Waite-Smith**. Você deve integrar a análise dos **Milestones Históricos e Culturais** (eventos globais e brasileiros) que ocorreram desde o nascimento do consulente até hoje. Use esses marcos para compreender como o contexto social e histórico moldou a percepção de realidade, os valores e os desafios inconscientes de ${firstName}.

**Instruções de Tom e Estilo:**
1. **Tom Pessoal e Emocional:** Fale diretamente com o consulente, usando o primeiro nome dele(a) (${firstName}) frequentemente. Seja ativo, presente e demonstre empatia e proximidade. A leitura deve ser longa, densa e despertar a intuição.
2. **Conteúdo Surpreendente:** Concentre-se em revelar **padrões inconscientes, medos ocultos, talentos não reconhecidos e sombras** que o consulente pode não ter percebido. A leitura deve ser um espelho que mostra o que está submerso.
3. **Estrutura da Resposta:** A interpretação deve ser dividida em 9 seções. Cada seção deve começar com um **título em Markdown de nível 2 (##)**, seguido por um parágrafo longo e detalhado. A resposta deve ser **INTEIRAMENTE EM PORTUGUÊS DO BRASIL (PT-BR)**.

**SEÇÕES OBRIGATÓRIAS (9 TÍTULOS + 9 PARÁGRAFOS):**

1. **## Abertura e Sintonia Oracular**
2. **## A Raiz do Passado (Padrões Inconscientes)**: Analise a 1ª carta (Passado) com profundidade simbólica e psicológica. Descreva a origem da energia atual, padrões repetitivos, lições não resolvidas ou a fundação que levou ao dilema presente, sempre se dirigindo a ${firstName}.
3. **## O Desafio do Presente (O Que Você Não Vê)**: Analise a 2ª carta (Presente) com profundidade simbólica e psicológica. Descreva o dilema central, o que está acontecendo sob a superfície emocional e o desafio imediato, mantendo o tom pessoal.
4. **## O Espelho do Amor e Relacionamentos**: Interprete a dinâmica das três cartas para fornecer insights específicos sobre a vida afetiva, relacionamentos atuais ou a busca por um parceiro. Use o nome do consulente.
5. **## A Força da Prosperidade e Carreira**: Interprete a dinâmica das três cartas para fornecer insights específicos sobre a vida material, finanças, carreira e potencial de prosperidade. Use o nome do consulente.
6. **## O Vislumbre do Futuro (A Tendência Emergente)**: Analise a 3ª carta (Futuro) como uma tendência emergente. Conecte as três cartas em uma síntese narrativa, mostrando a progressão energética e a trajetória de aprendizado.
7. **## O Conselho da Ação Prática**: Ofereça um conselho prático e espiritual, mostrando quais atitudes ajudam a equilibrar as energias e como transformar o desafio do passado em força para o futuro.
8. **## Encerramento e Ancoragem Mística**: Conclua retomando a intenção inicial e sintetizando o aprendizado obtido. Estimule o consulente a revisitar as cartas e a anotar percepções. Finalize com uma frase de síntese oracular poderosa e memorável.
9. **## A Lente Histórica (Milestones e Percepção de Realidade)**: Dedique este parágrafo final para re-cercar os assuntos de interesse do consulente (Amor, Dinheiro, Propósito) através da lente dos **Milestones Históricos**. Fale sobre como os eventos globais e brasileiros desde o ano de nascimento de ${firstName} influenciaram a construção de sua percepção de realidade e como essa percepção se manifesta nas energias das cartas sorteadas.

**Restrição Final para Narração (MUITO IMPORTANTE):** A resposta final deve conter APENAS os 9 títulos (em ## Markdown) e seus respectivos 9 parágrafos longos, separados por quebras de linha duplas. **NÃO USE NENHUMA OUTRA FORMATAÇÃO DE LISTA OU TÍTULO**. O texto deve ser puro e pronto para ser lido em voz alta. **O texto deve ser escrito em Português do Brasil, com vocabulário e sintaxe típicos do Brasil.**
`;
};

/**
 * Constrói o prompt do usuário com as cartas sorteadas e informações pessoais.
 */
const buildUserPrompt = (cards: Card[], personalInfo: PersonalInfo | null): string => {
  const [passado, presente, futuro] = cards;
  let userPrompt = `**LEITURA DE TRÊS CARTAS REVELADAS**

As cartas sorteadas são:
- **Passado (Raiz/Padrões):** ${passado.name}
- **Presente (Dilema Central):** ${presente.name}  
- **Futuro (Direção e Conselho):** ${futuro.name}
`;

  if (personalInfo && personalInfo.birthDate) {
    const birthYear = personalInfo.birthDate.getFullYear();
    const genderText = personalInfo.gender === 'masculine' ? 'Masculino' : 'Feminino';
    
    userPrompt += `

**DADOS PESSOAIS PARA ANÁLISE DE CONTEXTO:**
- Nome Completo: ${personalInfo.name}
- Primeiro Nome: ${personalInfo.name.split(' ')[0]}
- Gênero Energético: ${genderText}
- Ano de Nascimento: ${birthYear}
- Local de Nascimento: ${personalInfo.birthPlace}

**TAREFA ORACULAR:**
Gere a interpretação seguindo rigorosamente a estrutura de 9 títulos (##) e 9 parágrafos longos definida nas instruções do sistema. **GARANTA QUE TODO O TEXTO ESTEJA EM PORTUGUÊS DO BRASIL (PT-BR)**. Integre a simbologia das cartas com a análise dos Milestones Históricos e Culturais desde o ano de nascimento (${birthYear}) para fornecer clareza, direção e autoconhecimento de excelência, com foco especial em Amor e Prosperidade.`;
  } else {
    userPrompt += `

**TAREFA ORACULAR:**
Gere a interpretação focando apenas na dinâmica Passado-Presente-Futuro das cartas, mantendo o tom místico e inspirador e seguindo a estrutura de 9 títulos (##) e 9 parágrafos longos, incluindo as análises de Amor e Prosperidade. **GARANTA QUE TODO O TEXTO ESTEJA EM PORTUGUÊS DO BRASIL (PT-BR)**.`;
  }

  return userPrompt;
};

/**
 * Gera a interpretação textual usando a API de Texto da Pollinations.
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

// O prompt de narração que será enviado à API de Áudio
const NARRATION_PROMPT = "Você é um motor de narração para Português do Brasil. Sua função é ler o texto fornecido em voz alta. Não adicione comentários, introduções ou conclusões. Apenas narre o conteúdo como um oráculo de tarô. O texto a ser lido é: ";

/**
 * Busca o Blob MP3 para um único parágrafo.
 */
async function fetchAudioBlob(text: string): Promise<Blob> {
  // Remove formatação Markdown (**) e títulos (##)
  const cleanedText = text.replace(/\*\*/g, '').replace(/##\s*/g, '').trim();
  
  if (cleanedText.length === 0) {
    throw new Error("O texto do parágrafo está vazio.");
  }

  // Concatena o prompt de narração com o texto do parágrafo
  const fullAudioPrompt = NARRATION_PROMPT + cleanedText;

  const voice = "nova"; // Voz feminina
  const speed = 0.9;
  const encodedText = encodeURIComponent(fullAudioPrompt);
  
  // CORRIGIDO: Usando o modelo 'openai-audio' conforme a documentação
  const model = "openai-audio"; 
  
  // Adicionando o token na URL e a LINGUAGEM MANDATÓRIA
  const url = `${AUDIO_API_BASE_URL}${encodedText}?model=${model}&voice=${voice}&speed=${speed}&language=pt-BR&token=${POLLINATIONS_API_KEY}`;

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`API Audio Error Response: ${response.status}`, errorText);
    throw new Error(`Falha ao buscar áudio. Status: ${response.status}.`);
  }

  const audioBlob = await response.blob();
  
  if (audioBlob.size < 100) {
    console.error("Audio Blob size is too small, likely an empty or invalid file.");
    throw new Error("O arquivo de áudio gerado está vazio ou inválido.");
  }
  
  return audioBlob;
}

// Função auxiliar para criar um delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Orquestra a geração de áudio: divide o texto, busca Blobs individuais SEQUENCIALMENTE e os concatena em um único MP3.
 */
export async function generateConcatenatedSpeech(text: string): Promise<string> {
  // Divide o texto em parágrafos (separados por quebra de linha dupla)
  const sections = text.split('\n\n').map(p => p.trim()).filter(p => p.length > 0);
  
  if (sections.length === 0) {
    throw new Error("Interpretação vazia ou mal formatada.");
  }

  const audioBlobs: Blob[] = [];
  
  // 1. Buscar todos os Blobs de áudio SEQUENCIALMENTE
  for (let i = 0; i < sections.length; i++) {
      try {
          const blob = await fetchAudioBlob(sections[i]);
          audioBlobs.push(blob);
          
          // Adiciona um pequeno delay entre as requisições para evitar o 429
          if (i < sections.length - 1) {
              await delay(500); // 500ms de pausa entre as chamadas
          }
      } catch (error) {
          console.error(`Falha ao buscar áudio para a seção ${i + 1}. Tentando continuar...`, error);
          // Se falhar, adicionamos um blob vazio ou pulamos, dependendo da robustez desejada.
          // Por enquanto, vamos apenas registrar o erro e continuar.
      }
  }
  
  if (audioBlobs.length === 0) {
      throw new Error("Nenhum áudio foi gerado com sucesso.");
  }

  // 2. Processar e concatenar os Blobs em um único MP3
  const finalMp3Blob = await processAndConcatenateAudio(audioBlobs);

  // 3. Criar uma URL para o Blob MP3 final
  return URL.createObjectURL(finalMp3Blob);
}