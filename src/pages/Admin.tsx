import React from 'react';
import { Card } from '@/data/tarotDeck';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card as ShadCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Image as ImageIcon, Upload, RotateCcw } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { useTarotDeck } from '@/hooks/use-tarot-deck';
import { uploadImageToImgBB, POLLINATIONS_API_KEY, generateAndUploadCardBackImage } from '@/utils/api';
import GeneratedUrlsList from '@/components/GeneratedUrlsList';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { addTextToImage } from '@/utils/imageProcessor'; 
import AstrologyTestForm from '@/components/AstrologyTestForm'; // Importando o novo componente

// Define possible model types
type ImageModel = 'flux' | 'turbo' | 'gptimage' | 'nanobanana' | 'seedream' | 'kontext';

const AVAILABLE_MODELS: { value: ImageModel; label: string; restricted: boolean }[] = [
  { value: 'flux', label: 'Flux (Padrão)', restricted: false },
  { value: 'turbo', label: 'Turbo (Rápido)', restricted: false },
  { value: 'gptimage', label: 'GPT Image (Alta Qualidade)', restricted: false },
  { value: 'nanobanana', label: 'Nanobanana (Restrito)', restricted: true },
  { value: 'seedream', label: 'Seedream (Restrito)', restricted: true },
];

const IMAGE_API_BASE_URL = "https://image.pollinations.ai/prompt/";

// Estado local para simular o gerenciamento de cartas
interface CardManagementState {
  [id: string]: {
    prompt: string;
    imageUrl: string;
    isGenerating: boolean;
  };
}

// NOVO PROMPT: Focado em arte visionária contemporânea
const BASE_PROMPT = "An ultra-high-resolution (8K) tarot card illustration of [ENGLISH_CARD_NAME], created in a contemporary visionary art style that merges symbolism, psychology, and modern design. Every symbolic element and object traditionally associated with this card is beautifully reinterpreted — rendered with exquisite precision, poetic composition, and emotional depth. The scene feels timeless yet modern: a balance of realism and abstraction, light and shadow, mystery and clarity. Materials appear tactile — glass, silk, stone, metal — glowing softly under cinematic natural light. The color palette is harmonious and expressive, evoking the emotional essence of the archetype (not the cliché). Backgrounds are atmospheric and minimalist to emphasize the figure and symbolic objects. Art direction inspired by fine art photography, digital painting, and contemporary fashion editorials. Every pixel radiates meaning — a modern reinterpretation of the tarot that feels human, elegant, and alive — the most artistically profound tarot deck ever conceived. NO TEXT, NO LABELS, NO WRITING, NO NUMBERS, NO LETTERS.";

const CARD_BACK_PROMPT = "A mesmerizing 8K design for the back of a tarot card, created in a contemporary visionary art style that complements the entire deck. The design is symmetrical both vertically and horizontally, radiating balance and mystery. Subtle sacred geometry weaves through organic patterns — circles, spirals, constellations, and golden ratios — forming a timeless mandala that feels alive. The color palette blends deep indigo, ivory, soft gold, and subtle iridescent tones, evoking intuition and depth. No text or figures — only pure symbolic geometry and light. Textures appear tangible and refined, like brushed metal meeting watercolor, illuminated by a gentle glow. The result is elegant, mystical, and modern — a perfect, unforgettable tarot card back design, seamlessly matching the 78 visionary cards.";


const Admin: React.FC = () => {
  const { deck, updateCardImage, cardBackImage, updateCardBackImage } = useTarotDeck();

  // Usando nanobanana como padrão, mas o usuário pode mudar
  const [selectedModel, setSelectedModel] = React.useState<ImageModel>('nanobanana');
  
  const [cardStates, setCardStates] = React.useState<CardManagementState>(() => {
    const initialState: CardManagementState = {};
    deck.forEach(card => {
      // Substitui o placeholder [ENGLISH_CARD_NAME] pelo nome em inglês
      const initialCardPrompt = BASE_PROMPT.replace('[ENGLISH_CARD_NAME]', card.englishName);
      
      initialState[card.id] = {
        prompt: initialCardPrompt,
        imageUrl: card.image,
        isGenerating: false,
      };
    });
    return initialState;
  });

  const [globalPrompt, setGlobalPrompt] = React.useState(BASE_PROMPT);
  const [backPrompt, setBackPrompt] = React.useState(CARD_BACK_PROMPT);
  const [isBackGenerating, setIsBackGenerating] = React.useState(false);


  // Função para gerar imagem (Pollinations.AI) e fazer upload (ImgBB)
  const generateAndUploadImage = async (card: Card) => {
    setCardStates(prev => ({
      ...prev,
      [card.id]: { ...prev[card.id], isGenerating: true }
    }));

    const currentPrompt = cardStates[card.id].prompt;
    
    // 1. Geração da URL da Pollinations.AI
    const width = 300;
    const height = 450;
    const seed = Math.floor(Math.random() * 10000);
    const encodedPrompt = encodeURIComponent(currentPrompt);
    
    // Construindo a URL com o token de API
    const params = new URLSearchParams();
    params.append('width', width.toString());
    params.append('height', height.toString());
    params.append('seed', seed.toString());
    params.append('model', selectedModel);
    params.append('quality', '90');
    params.append('token', POLLINATIONS_API_KEY);
    params.append('nologo', 'true'); 

    const imageUrl = `${IMAGE_API_BASE_URL}${encodedPrompt}?${params.toString()}`;

    try {
      // 2. Buscar a imagem como Blob
      const imageResponse = await fetch(imageUrl);
      
      if (!imageResponse.ok) {
        const errorText = await imageResponse.text().catch(() => 'N/A');
        console.error(`Pollinations.AI returned status ${imageResponse.status}. Response body:`, errorText);
        throw new Error(`Falha ao buscar imagem da Pollinations.AI: Status ${imageResponse.status}. Tente um modelo diferente (Flux/Turbo) se o erro 403 persistir.`);
      }
      
      const imageBlob = await imageResponse.blob();
      
      // 3. PÓS-PROCESSAMENTO: Adicionar texto sobre a imagem
      showSuccess(`Imagem gerada. Adicionando texto da carta...`);
      const processedBlob = await addTextToImage(imageBlob, card.name, card.number);

      // 4. Converter o processedBlob para Base64 (necessário para ImgBB)
      const base64Image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          // Remove o prefixo 'data:image/jpeg;base64,'
          resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(processedBlob); // Usando processedBlob
      });

      // 5. Fazer upload para ImgBB
      const permanentUrl = await uploadImageToImgBB(base64Image, card.name);
      
      // 6. Atualizar o estado local e global
      setCardStates(prev => ({
        ...prev,
        [card.id]: { 
          ...prev[card.id], 
          imageUrl: permanentUrl, 
          isGenerating: false 
        }
      }));
      
      // 7. Atualizar o deck global
      updateCardImage(card.id, permanentUrl);

      showSuccess(`Imagem para ${card.name} gerada, processada e hospedada permanentemente!`);

    } catch (error) {
      console.error("Erro no fluxo de geração/upload:", error);
      showError(`Falha crítica ao gerar/hospedar imagem para ${card.name}. Verifique o console. Se o erro 403 persistir, mude para o modelo 'Flux' ou 'Turbo'.`);
      setCardStates(prev => ({
        ...prev,
        [card.id]: { ...prev[card.id], isGenerating: false }
      }));
    }
  };

  const handleGenerateCardBack = async () => {
    setIsBackGenerating(true);
    try {
      showSuccess("Gerando e hospedando o verso da carta...");
      const permanentUrl = await generateAndUploadCardBackImage(backPrompt, selectedModel);
      updateCardBackImage(permanentUrl);
      showSuccess("Verso da carta gerado e atualizado com sucesso!");
    } catch (error) {
      showError("Falha ao gerar o verso da carta. Verifique o console.");
    } finally {
      setIsBackGenerating(false);
    }
  };

  const handlePromptChange = (id: string, value: string) => {
    setCardStates(prev => ({
      ...prev,
      [id]: { ...prev[id], prompt: value }
    }));
  };

  const applyGlobalPrompt = () => {
    setCardStates(prev => {
      const newState = { ...prev };
      deck.forEach(card => {
        // Aplica o prompt global, substituindo o placeholder pelo nome em inglês
        const newPrompt = globalPrompt.replace('[ENGLISH_CARD_NAME]', card.englishName);
        newState[card.id] = { 
          ...newState[card.id], 
          prompt: newPrompt 
        };
      });
      return newState;
    });
    showSuccess("Prompt global aplicado a todas as cartas.");
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-primary">Administração do Oráculo de Tarô</h1>
      
      {/* NOVO: Formulário de Teste Astrológico */}
      <AstrologyTestForm />

      <div className="mb-8 p-4 border rounded-lg bg-secondary/50">
        <h2 className="text-xl font-semibold mb-3">Configuração Global de Imagem</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
                <Label htmlFor="image-model">Modelo de Geração de Imagem</Label>
                <Select 
                    value={selectedModel} 
                    onValueChange={(value) => setSelectedModel(value as ImageModel)}
                >
                    <SelectTrigger id="image-model">
                        <SelectValue placeholder="Selecione o modelo" />
                    </SelectTrigger>
                    <SelectContent>
                        {AVAILABLE_MODELS.map(model => (
                            <SelectItem key={model.value} value={model.value}>
                                {model.label} {model.restricted && "(Restrito)"}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                    Modelo atual: {selectedModel}. Modelos restritos (Nanobanana, Seedream) podem falhar com erro 403 devido à restrição de acesso direto.
                </p>
            </div>
        </div>

        <div className="flex space-x-2 mb-4">
          <Textarea
            placeholder="Prompt base para todas as cartas (use [ENGLISH_CARD_NAME])..."
            value={globalPrompt}
            onChange={(e) => setGlobalPrompt(e.target.value)}
            className="flex-grow min-h-[100px]"
          />
          <Button onClick={applyGlobalPrompt} variant="outline" className="self-start">
            Aplicar a Todos
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Use o placeholder <code>[ENGLISH_CARD_NAME]</code>. O prompt foi ajustado para **evitar texto e números** na imagem, pois eles serão adicionados perfeitamente após a geração.
        </p>
      </div>
      
      {/* Seção de Geração do Verso da Carta */}
      <ShadCard className="mb-8">
        <CardHeader>
          <CardTitle className="text-xl flex items-center">
            <RotateCcw className="w-5 h-5 mr-2" />
            Gerar Verso da Carta (Card Back)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <div className="relative w-full aspect-[2/3] bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden border-4 border-primary">
              {isBackGenerating ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <Loader2 className="w-8 h-8 animate-spin text-white" />
                </div>
              ) : (
                <img 
                  src={cardBackImage} 
                  alt="Verso da Carta Atual" 
                  className="w-full h-full object-cover" 
                  key={cardBackImage}
                />
              )}
            </div>
            <p className="text-xs text-center text-muted-foreground mt-2">Verso Atual</p>
          </div>
          <div className="md:col-span-2 space-y-4">
            <Textarea
              placeholder="Prompt para o verso da carta..."
              value={backPrompt}
              onChange={(e) => setBackPrompt(e.target.value)}
              rows={6}
              className="min-h-[150px]"
            />
            <Button 
              onClick={handleGenerateCardBack} 
              className="w-full"
              disabled={isBackGenerating}
            >
              {isBackGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Gerando Verso...
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Gerar e Hospedar Novo Verso
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </ShadCard>


      <h2 className="text-2xl font-bold mb-4 text-primary">Gerenciamento das 78 Cartas</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {deck.map((card) => {
          const state = cardStates[card.id];
          if (!state) return null;

          return (
            <ShadCard key={card.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">{card.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{card.arcana} - {card.suit || 'N/A'}</p>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                <div className="relative w-full aspect-[2/3] bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden">
                  {state.isGenerating ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <Loader2 className="w-8 h-8 animate-spin text-white" />
                    </div>
                  ) : (
                    <img 
                      src={state.imageUrl} 
                      alt={card.name} 
                      className="w-full h-full object-cover" 
                      // Adicionando key para forçar recarregamento se a URL mudar
                      key={state.imageUrl}
                    />
                  )}
                </div>
                
                <Textarea
                  value={state.prompt}
                  onChange={(e) => handlePromptChange(card.id, e.target.value)}
                  rows={3}
                  placeholder="Prompt de geração de imagem..."
                />
                
                <Button 
                  onClick={() => generateAndUploadImage(card)} 
                  className="w-full"
                  disabled={state.isGenerating}
                >
                  {state.isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Gerando e Pós-Processando...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Gerar, Processar e Hospedar
                    </>
                  )}
                </Button>
              </CardContent>
            </ShadCard>
          );
        })}
      </div>
      
      {/* Nova seção de URLs */}
      <GeneratedUrlsList />

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground mt-2">
          As URLs das imagens são salvas no baralho da aplicação imediatamente após o upload bem-sucedido para o ImgBB.
        </p>
      </div>
    </div>
  );
};

export default Admin;