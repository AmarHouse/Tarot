import React from 'react';
import { Card } from '@/data/tarotDeck';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card as ShadCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Image as ImageIcon, Upload } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { useTarotDeck } from '@/hooks/use-tarot-deck'; // Importando o hook

const IMAGE_MODEL = 'nanobanana';
const IMAGE_API_BASE_URL = "https://image.pollinations.ai/prompt/";

// Estado local para simular o gerenciamento de cartas
interface CardManagementState {
  [id: string]: {
    prompt: string;
    imageUrl: string;
    isGenerating: boolean;
  };
}

const BASE_PROMPT = "A breathtaking 8K masterpiece tarot card illustration of [NOME DA CARTA], ultra-realistic, visionary art, intricate symbolism, elegant composition, glowing divine light, sacred geometry, cosmic atmosphere, detailed textures, ornate gold filigree, ethereal color palette blending deep blues, violets, and golds, mystical ambiance, inspired by art nouveau and renaissance painting styles, fine brushwork and luminous contrast, painterly realism, cinematic lighting, centered composition, subtle surrealism — artwork that feels alive and timeless — the most beautiful tarot card ever created.";

const Admin: React.FC = () => {
  const { deck, updateCardImage } = useTarotDeck(); // Usando o hook

  const [cardStates, setCardStates] = React.useState<CardManagementState>(() => {
    const initialState: CardManagementState = {};
    deck.forEach(card => {
      // Substitui o placeholder [NOME DA CARTA] pelo nome em português
      const initialCardPrompt = BASE_PROMPT.replace('[NOME DA CARTA]', card.name);
      
      initialState[card.id] = {
        prompt: initialCardPrompt,
        imageUrl: card.image,
        isGenerating: false,
      };
    });
    return initialState;
  });

  const [globalPrompt, setGlobalPrompt] = React.useState(BASE_PROMPT);

  // Função para gerar imagem (usando Pollinations.AI)
  const generateImage = async (card: Card) => {
    setCardStates(prev => ({
      ...prev,
      [card.id]: { ...prev[card.id], isGenerating: true }
    }));

    const currentPrompt = cardStates[card.id].prompt;
    
    // Parâmetros da API de Imagem da Pollinations
    const width = 300;
    const height = 450;
    const seed = Math.floor(Math.random() * 10000);

    // Construindo a URL com o endpoint real, modelo e parâmetros
    const encodedPrompt = encodeURIComponent(currentPrompt);
    const imageUrl = `${IMAGE_API_BASE_URL}${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&model=${IMAGE_MODEL}`;

    try {
      // Não há simulação de tempo, a URL é a imagem em si.
      
      // Verificação de status (opcional, mas bom para garantir que a URL é válida)
      // Como a Pollinations retorna a imagem diretamente, vamos apenas atualizar o estado.
      
      setCardStates(prev => ({
        ...prev,
        [card.id]: { 
          ...prev[card.id], 
          imageUrl: imageUrl, 
          isGenerating: false 
        }
      }));
      showSuccess(`URL de imagem para ${card.name} gerada com sucesso!`);
    } catch (error) {
      console.error("Erro ao gerar URL de imagem:", error);
      showError(`Falha ao gerar URL de imagem para ${card.name}.`);
      setCardStates(prev => ({
        ...prev,
        [card.id]: { ...prev[card.id], isGenerating: false }
      }));
    }
  };

  // Função para salvar todas as URLs no estado global do baralho
  const saveAllUrls = () => {
    let updatedCount = 0;
    deck.forEach(card => {
      const newUrl = cardStates[card.id]?.imageUrl;
      if (newUrl && newUrl !== card.image) {
        updateCardImage(card.id, newUrl);
        updatedCount++;
      }
    });
    
    if (updatedCount > 0) {
      showSuccess(`${updatedCount} URLs de cartas atualizadas no baralho da aplicação!`);
    } else {
      showSuccess("Nenhuma URL nova para salvar.");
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
        // Aplica o prompt global, substituindo o placeholder pelo nome da carta
        const newPrompt = globalPrompt.replace('[NOME DA CARTA]', card.name);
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
      
      <div className="mb-8 p-4 border rounded-lg bg-secondary/50">
        <h2 className="text-xl font-semibold mb-3">Configuração Global de Imagem</h2>
        <div className="flex space-x-2 mb-4">
          <Textarea
            placeholder="Prompt base para todas as cartas..."
            value={globalPrompt}
            onChange={(e) => setGlobalPrompt(e.target.value)}
            className="flex-grow min-h-[100px]"
          />
          <Button onClick={applyGlobalPrompt} variant="outline" className="self-start">
            Aplicar a Todos
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Use o placeholder <code>[NOME DA CARTA]</code> no prompt acima. Ele será substituído pelo nome da carta em português (ex: O Louco, A Justiça).
        </p>
      </div>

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
                  onClick={() => generateImage(card)} 
                  className="w-full"
                  disabled={state.isGenerating}
                >
                  {state.isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Gerar Imagem (Pollinations)
                    </>
                  )}
                </Button>
              </CardContent>
            </ShadCard>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <Button onClick={saveAllUrls} size="lg" className="bg-green-600 hover:bg-green-700">
          <Upload className="w-5 h-5 mr-2" />
          Salvar Todas as URLs (Simulação)
        </Button>
        <p className="text-sm text-muted-foreground mt-2">
          Na produção, este botão enviaria as novas URLs para o ImgBB e atualizaria o banco de dados.
        </p>
      </div>
    </div>
  );
};

export default Admin;