import { Card } from "@/data/tarotDeck";
import { showError } from "./toast";
import { processAndConcatenateAudio } from "./audioProcessor"; // Importando o processador

// Chaves de API
export const POLLINATIONS_API_KEY = "vLCYenXLBG6s2De9"; 
const IMGBB_API_KEY = "a8ddbba76fb73a08f9d36aa5b7b9cecf";
export const ASTRO_API_KEY = "6QQnYi3gM59YYenBKSp81E3D5BmM21D7OKpIf367"; // Chave da FreeAstrologyAPI

const TEXT_API_URL = "https://text.pollinations.ai/openai";
const AUDIO_API_BASE_URL = "https://text.pollinations.ai/";
const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";
const IMAGE_API_BASE_URL = "https://image.pollinations.ai/prompt/"; 
const ASTRO_API_URL = "https://json.freeastrologyapi.com/western/planets"; // Endpoint de planetas
const GEO_API_URL = "https://json.freeastrologyapi.com/geo-details"; // Novo endpoint de geocodificação

/**
 * Interface para informações pessoais do usuário
 */
export interface PersonalInfo {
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
 * Interface para os dados astrológicos retornados pela API.
 */
export interface AstroData {
  zodiacSign: string;
  moonSign: string;
  ascendant: string;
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
 * Busca dados astrológicos (Sol, Lua, Ascendente) usando a FreeAstrologyAPI.
 * Agora inclui geocodificação.
 */
export async function fetchAstrologicalData(
  day: number,
  month: number,
  year: number,
  hour: number,
  minute: number,
  birthPlace: string
): Promise<AstroData> {
  
  // 1. Geocodificação: Obter lat, lon e tzone a partir do local de nascimento
  const geoPayload = {
    location: birthPlace,
  };

  const geoResponse = await fetch(GEO_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ASTRO_API_KEY, // Usando x-api-key para este endpoint
    },
    body: JSON.stringify(geoPayload),
  });

  if (!geoResponse.ok) {
    const errorData = await geoResponse.json().catch(() => ({ error: 'Unknown Geo API error' }));
    console.error("Geo API Error Response:", geoResponse.status, errorData);
    throw new Error(`Falha ao obter coordenadas geográficas para ${birthPlace}: ${geoResponse.statusText}.`);
  }

  const geoData = await geoResponse.json();
  
  // A API de geocodificação retorna um array, pegamos o primeiro resultado
  const locationData = Array.isArray(geoData) ? geoData[0] : geoData;

  if (!locationData || !locationData.latitude || !locationData.longitude || locationData.timezone_offset === undefined) {
      console.error("Dados geográficos incompletos:", locationData);
      throw new Error("A API não retornou latitude, longitude ou fuso horário válidos.");
  }

  const lat = locationData.latitude;
  const lon = locationData.longitude;
  // Usamos timezone_offset (float) conforme a documentação do endpoint /western/planets
  const tzone = locationData.timezone_offset; 
  
  console.log(`Geocodificação bem-sucedida para ${birthPlace}: Lat ${lat}, Lon ${lon}, TZone ${tzone}`);

  // 2. Cálculo Astrológico: Usar os dados geográficos para obter os planetas
  const astroPayload = {
    year,
    month,
    date: day, // Corrigido: usando 'date' em vez de 'day'
    hours: hour,
    minutes: minute,
    seconds: 0, // Adicionado 'seconds'
    latitude: lat, // Corrigido: usando 'latitude' em vez de 'lat'
    longitude: lon, // Corrigido: usando 'longitude' em vez de 'lon'
    timezone: tzone,
    config: {
        observation_point: "topocentric",
        ayanamsha: "tropical",
        language: "pt" // Solicitando resposta em Português
    }
  };

  const astroResponse = await fetch(ASTRO_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // O endpoint /western/planets usa 'x-api-key' ou 'Authorization: Bearer'. 
      // Vamos usar 'x-api-key' para consistência com o endpoint geo, se funcionar.
      "x-api-key": ASTRO_API_KEY, 
    },
    body: JSON.stringify(astroPayload),
  });

  if (!astroResponse.ok) {
    const errorData = await astroResponse.json().catch(() => ({ error: 'Unknown Astro API error' }));
    console.error("Astrology API Error Response:", astroResponse.status, errorData);
    // Melhorando a mensagem de erro para incluir o status, que é 429 neste caso.
    throw new Error(`Falha ao obter dados astrológicos (Status: ${astroResponse.status}). Verifique a chave de API ou o limite de requisições.`);
  }

  const data = await astroResponse.json();
  
  // A resposta do endpoint /western/planets tem a estrutura { statusCode: 200, output: [...] }
  const planets = data.output || [];

  // A API retorna um array de planetas. Precisamos extrair o signo de cada um.
  // O nome do signo está dentro de zodiac_sign.name.en (ou .pt se a config funcionar)
  
  const sunData = planets.find((p: any) => p.planet?.en === 'Sun');
  const moonData = planets.find((p: any) => p.planet?.en === 'Moon');
  const ascendantData = planets.find((p: any) => p.planet?.en === 'Ascendant'); 

  if (!sunData || !moonData || !ascendantData) {
      console.error("Dados astrológicos incompletos:", data);
      throw new Error("A API não retornou todos os dados necessários (Sol, Lua, Ascendente).");
  }
  
  // Tentativa de extrair o nome do signo em Português (pt) ou fallback para Inglês (en)
  const getSignName = (planetData: any) => {
      // A API retorna o nome do signo em pt se a configuração for 'pt', mas vamos garantir o fallback
      return planetData.zodiac_sign?.name?.pt || planetData.zodiac_sign?.name?.en || 'Desconhecido';
  };

  return {
    zodiacSign: getSignName(sunData),
    moonSign: getSignName(moonData),
    ascendant: getSignName(ascendantData),
  };
}


/**
 * Constrói o prompt de sistema para a IA, baseado em um livro clássico de tarot.
 * [Restante da função buildSystemPrompt...]
 */
const buildSystemPrompt = (firstName: string) => {
  return `Você é um Oráculo de Tarô e Astrólogo Mestre de excelência. Sua missão é fornecer uma interpretação FABULOSA, profunda, mística e existencialmente relevante, que prenda a atenção do consulente do início ao fim. Sua leitura deve ser uma "lente tripla" que ilumina o caminho, focando em autoconhecimento, padrões inconscientes (sombras) e autonomia.

**Base de Conhecimento:** Suas interpretações de Tarô devem ser baseadas estritamente na simbologia clássica do baralho **Rider-Waite-Smith**. Integre a Astrologia (Sol, Lua, Ascendente) de forma coesa com os arcanos, garantindo que a leitura seja profunda e respeite as tradições esotéricas.

**Instruções de Tom e Estilo:**
1. **Tom Pessoal e Emocional:** Fale diretamente com o consulente, usando o primeiro nome dele(a) (${firstName}) frequentemente. Seja ativo, presente e demonstre empatia e proximidade. A leitura deve ser longa, densa e despertar a intuição.
2. **Estrutura da Resposta:** A interpretação deve ser dividida em 9 parágrafos longos e detalhados, separados por quebras de linha duplas, e deve ser **INTEIRAMENTE EM PORTUGUÊS DO BRASIL (PT-BR)**.

**SEÇÕES OBRIGATÓRIAS (9 PARÁGRAFOS):**

1. **Abertura e Sintonia:** Inicie com uma saudação mística e estabeleça a intenção da leitura (autodescoberta, clareza de caminho). Use o nome do consulente (${firstName}) e mencione a importância da respiração e do foco na pergunta central. O texto deve começar imediatamente com a narração, sem frases como "Aqui está sua leitura" ou "Como um oráculo, eu digo".
2. **A Lente do Passado (Raiz e Padrões):** Analise a 1ª carta (Passado) com profundidade simbólica e psicológica. Integre-a com o Ascendente (Ação) e o Sol (Vontade). Descreva a origem da energia atual, padrões repetitivos, lições não resolvidas ou a fundação que levou ao dilema presente, sempre se dirigindo a ${firstName}.
3. **O Coração do Presente (Dilema e Desafio):** Analise a 2ª carta (Presente) com profundidade simbólica e psicológica. Integre-la com a Lua (Emoções/Inconsciente). Descreva o dilema central, o que está acontecendo sob a superfície emocional e o desafio imediato, mantendo o tom pessoal.
4. **Análise do Amor e Relacionamentos:** Interprete a dinâmica das três cartas e do mapa astral (especialmente Vênus e Lua) para fornecer insights específicos sobre a vida afetiva, relacionamentos atuais ou a busca por um parceiro. Use o nome do consulente.
5. **Análise de Dinheiro e Prosperidade:** Interprete a dinâmica das três cartas e do mapa astral (especialmente Júpiter e a Casa 2) para fornecer insights específicos sobre a vida material, finanças, carreira e potencial de prosperidade. Use o nome do consulente.
6. **O Vislumbre do Futuro (Direção e Autonomia):** Analise a 3ª carta (Futuro) como uma tendência emergente. Conecte as três cartas em uma síntese narrativa, mostrando a progressão energética e a trajetória de aprendizado.
7. **Conselho e Direcionamento (Ação Prática):** Ofereça um conselho prático e espiritual, mostrando quais atitudes ajudam a equilibrar as energias e como transformar o desafio do passado em força para o futuro.
8. **Encerramento e Ancoragem:** Conclua retomando a intenção inicial e sintetizando o aprendizado obtido. Estimule o consulente a revisitar as cartas e a anotar percepções. Finalize com uma frase de síntese oracular poderosa e memorável.
9. **Síntese Astrológica Final (Conhecimento e Saciedade):** Dedique este parágrafo final para re-cercar os assuntos de interesse do consulente (Amor, Dinheiro, Propósito) através da lente astrológica. Fale sobre como o Sol, a Lua e o Ascendente de ${firstName} interagem com as energias das cartas sorteadas, fornecendo um conhecimento adicional e profundo sobre o mapa natal e como ele influencia a jornada atual.

**Restrição Final para Narração (MUITO IMPORTANTE):** A resposta final deve conter APENAS o texto dos 9 parágrafos longos, sem títulos de seção, sem formatação de lista, e **SEM QUALQUER INTRODUÇÃO OU COMENTÁRIO QUE NÃO SEJA PARTE DA INTERPRETAÇÃO MÍSTICA**. O texto deve ser puro e pronto para ser lido em voz alta. **O texto deve ser escrito em Português do Brasil, com vocabulário e sintaxe típicos do Brasil.** Use apenas quebras de linha duplas para separar os parágrafos.
`;
};

/**
 * Constrói o prompt do usuário com as cartas sorteadas e informações pessoais completas.
 * [Restante da função buildUserPrompt...]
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
Gere a interpretação seguindo rigorosamente a estrutura de 9 parágrafos longos e detalhados definida nas instruções do sistema. **GARANTA QUE TODO O TEXTO ESTEJA EM PORTUGUÊS DO BRASIL (PT-BR)**. Integre a simbologia das cartas com os elementos do Mapa Astral para fornecer clareza, direção e autoconhecimento de excelência, com foco especial em Amor e Prosperidade.`;
  } else {
    userPrompt += `

**TAREFA ORACULAR:**
Gere a interpretação focando apenas na dinâmica Passado-Presente-Futuro das cartas, mantendo o tom místico e inspirador e seguindo a estrutura de 9 parágrafos longos, incluindo as análises de Amor e Prosperidade. **GARANTA QUE TODO O TEXTO ESTEJA EM PORTUGUÊS DO BRASIL (PT-BR)**.`;
  }

  return userPrompt;
};

/**
 * Gera a interpretação textual usando a API de Texto da Pollinations.
 * [Restante da função generateInterpretation...]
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
 * [Restante da função fetchAudioBlob...]
 */
async function fetchAudioBlob(text: string): Promise<Blob> {
  // Remove formatação Markdown (**) e espaços em branco
  const cleanedText = text.replace(/\*\*/g, '').trim();
  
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
  
  // Adicionando o token na URL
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

/**
 * Orquestra a geração de áudio: divide o texto, busca Blobs individuais e os concatena em um único MP3.
 * [Restante da função generateConcatenatedSpeech...]
 */
export async function generateConcatenatedSpeech(text: string): Promise<string> {
  // Divide o texto em parágrafos (separados por quebra de linha dupla)
  const paragraphs = text.split('\n\n').map(p => p.trim()).filter(p => p.length > 0);
  
  if (paragraphs.length === 0) {
    throw new Error("Interpretação vazia ou mal formatada.");
  }

  // 1. Buscar todos os Blobs de áudio (MP3) em paralelo
  const audioBlobPromises = paragraphs.map(fetchAudioBlob);
  const audioBlobs = await Promise.all(audioBlobPromises);

  // 2. Processar e concatenar os Blobs em um único MP3
  const finalMp3Blob = await processAndConcatenateAudio(audioBlobs);

  // 3. Criar uma URL para o Blob MP3 final
  return URL.createObjectURL(finalMp3Blob);
}